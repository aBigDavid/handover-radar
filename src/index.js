// Forge function handlers. Each backs one action module; the same actions
// are exposed to the Rovo agent AND as MCP tools (rovo:mcp).
import api, { route } from '@forge/api';
import ResolverModule from '@forge/resolver';
const Resolver = ResolverModule.default ?? ResolverModule;
import { scanHandover, draftBrief, findBackups } from './engine.js';

const FIELDS = ['summary', 'status', 'priority', 'assignee', 'duedate', 'updated',
  'watches', 'comment', 'description', 'issuelinks', 'labels'];

async function fetchIssues(jql, maxResults = 50) {
  const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ jql, fields: FIELDS, maxResults }),
  });
  if (!res.ok) throw new Error(`Jira search failed (${res.status}): ${await res.text()}`);
  const data = await res.json();
  return data.issues || [];
}

function jqlFor({ assignee, projectKey }) {
  const parts = ['statusCategory != Done'];
  if (assignee) parts.push(`assignee = "${String(assignee).replace(/"/g, '')}"`);
  if (projectKey) parts.push(`project = "${String(projectKey).replace(/"/g, '')}"`);
  return parts.join(' AND ') + ' ORDER BY priority DESC, duedate ASC';
}

export async function scanHandoverRisk(payload = {}) {
  const issues = await fetchIssues(jqlFor(payload));
  const scan = scanHandover(issues, { leaveStart: payload.leaveStart });
  return JSON.stringify({
    total: scan.total, overallRisk: scan.overallRisk, counts: scan.counts,
    topRisks: scan.scored.slice(0, 10),
  }, null, 2);
}

export async function draftHandoverBrief(payload = {}) {
  const issues = await fetchIssues(jqlFor(payload));
  const scan = scanHandover(issues, { leaveStart: payload.leaveStart });
  return draftBrief(scan, {
    person: payload.assignee || 'the assignee',
    leaveStart: payload.leaveStart, leaveEnd: payload.leaveEnd,
  });
}

export async function findBackupOwners(payload = {}) {
  const issues = await fetchIssues(jqlFor(payload));
  const backups = findBackups(issues, { exclude: payload.assignee || '' });
  return JSON.stringify({ candidates: backups.slice(0, 8) }, null, 2);
}

// Jira global page (UI Kit) resolver: same engine, current user's issues.
// Falls back to all open issues on small sites where nothing is assigned to
// the viewer yet, and says so in scopeNote.
const resolver = new Resolver();

resolver.define('getScan', async () => {
  let issues = await fetchIssues(
    'assignee = currentUser() AND statusCategory != Done ORDER BY priority DESC, duedate ASC',
  );
  let scopeNote = `Scanning ${issues.length} open issue(s) assigned to you.`;
  if (issues.length === 0) {
    issues = await fetchIssues(jqlFor({}));
    scopeNote = `Nothing is assigned to you, so this scan covers all ${issues.length} open issue(s) on the site.`;
  }
  const scan = scanHandover(issues, {});
  const person = scan.scored[0]?.assignee || 'the assignee';
  return {
    scopeNote,
    total: scan.total,
    overallRisk: scan.overallRisk,
    counts: scan.counts,
    scored: scan.scored.slice(0, 10),
    backups: findBackups(issues, { exclude: person }).slice(0, 5),
    brief: draftBrief(scan, { person }),
  };
});

export const handler = resolver.getDefinitions();

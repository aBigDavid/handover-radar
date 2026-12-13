// Forge function handlers. Each backs one action module; the same actions
// are exposed to the Rovo agent AND as MCP tools (rovo:mcp).
import api, { route } from '@forge/api';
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

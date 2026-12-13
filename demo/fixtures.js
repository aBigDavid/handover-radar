// Demo fixtures in exact Jira REST shapes. Dates are generated relative to
// "now" so the demo always shows a realistic risk spread.
const d = (offset) => {
  const t = new Date(Date.now() + offset * 86400000);
  return t.toISOString().slice(0, 10);
};
const ts = (offset) => new Date(Date.now() + offset * 86400000).toISOString();
const comment = (name, text) => ({ author: { displayName: name }, body: text });

export const PERSON = 'Maya Chen';
export const LEAVE = { start: d(4), end: d(11) };

export const ISSUES = [
  { key: 'ENG-482', fields: {
    summary: 'Payments webhook retries double-charge on timeout',
    status: { name: 'In Progress' }, priority: { name: 'Highest' },
    assignee: { displayName: PERSON }, duedate: d(6), updated: ts(-9),
    watches: { watchCount: 1 }, labels: ['customer', 'prod'],
    description: 'Fix retry idempotency.',
    comment: { comments: [comment(PERSON, 'Root cause is in the retry queue.')] },
    issuelinks: [{ type: { name: 'Blocks' } }],
  }},
  { key: 'ENG-517', fields: {
    summary: 'Migrate search index to new cluster',
    status: { name: 'Blocked' }, priority: { name: 'High' },
    assignee: { displayName: PERSON }, duedate: d(9), updated: ts(-16),
    watches: { watchCount: 2 }, labels: [],
    description: 'Blue/green migration of the product search index; cutover runbook is drafted and linked, rollback is a DNS flip.',
    comment: { comments: [comment('Tom Alvarez', 'Infra ticket for the new nodes is still open.'), comment(PERSON, 'Waiting on nodes.')] },
    issuelinks: [{ type: { name: 'Blocked by' } }],
  }},
  { key: 'ENG-529', fields: {
    summary: 'Add audit log export for enterprise admins',
    status: { name: 'In Review' }, priority: { name: 'Medium' },
    assignee: { displayName: PERSON }, duedate: d(12), updated: ts(-1),
    watches: { watchCount: 5 }, labels: [],
    description: 'CSV export of admin audit events with date-range filter; PR is up, two approvals, one nit about timezone handling.',
    comment: { comments: [comment('Priya Nair', 'LGTM after the TZ fix.'), comment('Tom Alvarez', 'Tested on staging, works.')] },
    issuelinks: [],
  }},
  { key: 'ENG-540', fields: {
    summary: 'Investigate flaky checkout e2e test',
    status: { name: 'To Do' }, priority: { name: 'Low' },
    assignee: { displayName: PERSON }, duedate: null, updated: ts(-20),
    watches: { watchCount: 1 }, labels: [],
    description: '',
    comment: { comments: [] },
    issuelinks: [],
  }},
  { key: 'ENG-455', fields: {
    summary: 'Rotate leaked staging API keys',
    status: { name: 'In Progress' }, priority: { name: 'High' },
    assignee: { displayName: PERSON }, duedate: d(-2), updated: ts(-4),
    watches: { watchCount: 3 }, labels: ['security'],
    description: 'Keys were in a screenshot in a public channel. Rotate, revoke old, audit usage logs for the exposure window.',
    comment: { comments: [comment('Priya Nair', 'Audit log pull is done, no misuse found.')] },
    issuelinks: [],
  }},
  { key: 'ENG-551', fields: {
    summary: 'Update onboarding docs screenshots',
    status: { name: 'To Do' }, priority: { name: 'Lowest' },
    assignee: { displayName: PERSON }, duedate: d(25), updated: ts(-2),
    watches: { watchCount: 4 }, labels: [],
    description: 'Refresh the six screenshots in the new-hire setup guide after the UI rebrand; source files are in the shared drive.',
    comment: { comments: [comment('Sam Okafor', 'I can take this one.')] },
    issuelinks: [],
  }},
];

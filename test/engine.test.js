import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreIssue, scanHandover, draftBrief, findBackups } from '../src/engine.js';
import { ISSUES, PERSON, LEAVE } from '../demo/fixtures.js';

test('critical issue scores highest with explained reasons', () => {
  const scan = scanHandover(ISSUES, { leaveStart: LEAVE.start });
  assert.equal(scan.total, 6);
  assert.equal(scan.scored[0].key, 'ENG-482');
  assert.equal(scan.scored[0].band, 'CRITICAL');
  assert.ok(scan.scored[0].reasons.length >= 5);
  assert.ok(scan.scored[0].reasons.every(r => r.points > 0 && r.why.length > 3));
});

test('well-covered issue is low risk and names its backup', () => {
  const scan = scanHandover(ISSUES, { leaveStart: LEAVE.start });
  const docs = scan.scored.find(s => s.key === 'ENG-551');
  assert.equal(docs.band, 'LOW');
  assert.equal(docs.suggestedBackup, 'Sam Okafor');
});

test('overdue security issue is flagged with overdue reason', () => {
  const s = scoreIssue(ISSUES.find(i => i.key === 'ENG-455'), { leaveStart: LEAVE.start });
  assert.ok(s.reasons.some(r => /overdue/.test(r.why)));
  assert.ok(s.score >= 45);
});

test('brief covers every issue and warns on uncovered criticals', () => {
  const scan = scanHandover(ISSUES, { leaveStart: LEAVE.start });
  const brief = draftBrief(scan, { person: PERSON, leaveStart: LEAVE.start, leaveEnd: LEAVE.end });
  for (const i of ISSUES) assert.ok(brief.includes(i.key), i.key);
  assert.ok(brief.includes('none identified'));
  assert.ok(brief.includes('Handover brief'));
});

test('backup ranking uses real comment context, excludes the person', () => {
  const backups = findBackups(ISSUES, { exclude: PERSON });
  assert.ok(backups.length >= 3);
  assert.ok(!backups.some(b => b.name === PERSON));
  assert.equal(backups[0].issuesTouched, 2); // Tom Alvarez / Priya Nair tie at 2
});

test('scores are capped at 100 and deterministic', () => {
  const a = scanHandover(ISSUES, { leaveStart: LEAVE.start });
  const b = scanHandover(ISSUES, { leaveStart: LEAVE.start });
  assert.deepEqual(a.scored.map(s => s.score), b.scored.map(s => s.score));
  assert.ok(a.scored.every(s => s.score <= 100));
});

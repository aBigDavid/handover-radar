import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Heading, Text, Stack, Inline, Lozenge, SectionMessage, Spinner, CodeBlock,
} from '@forge/react';
import { invoke } from '@forge/bridge';

const BAND_APPEARANCE = {
  CRITICAL: 'removed',
  HIGH: 'moved',
  MEDIUM: 'inprogress',
  LOW: 'success',
};

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    invoke('getScan')
      .then(setData)
      .catch((e) => setError(String(e && e.message ? e.message : e)));
  }, []);

  if (error) {
    return (
      <Stack space="space.200">
        <Heading as="h1">Handover Radar</Heading>
        <SectionMessage appearance="error" title="Scan failed">
          <Text>{error}</Text>
        </SectionMessage>
      </Stack>
    );
  }
  if (!data) {
    return (
      <Stack space="space.200">
        <Heading as="h1">Handover Radar</Heading>
        <Inline space="space.100" alignBlock="center">
          <Spinner />
          <Text>Scanning your open Jira issues for handover risk…</Text>
        </Inline>
      </Stack>
    );
  }

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Heading as="h1">Handover Radar</Heading>
        <Text>
          {`Leave and on-call handovers, scored before they blow up. ${data.scopeNote}`}
        </Text>
        <Inline space="space.100">
          <Lozenge appearance="removed">{`${data.counts.CRITICAL} critical`}</Lozenge>
          <Lozenge appearance="moved">{`${data.counts.HIGH} high`}</Lozenge>
          <Lozenge appearance="inprogress">{`${data.counts.MEDIUM} medium`}</Lozenge>
          <Lozenge appearance="success">{`${data.counts.LOW} low`}</Lozenge>
          <Lozenge>{`overall risk ${data.overallRisk}/100`}</Lozenge>
        </Inline>
      </Stack>

      <Stack space="space.200">
        <Heading as="h2">What could blow up while you are away</Heading>
        {data.scored.length === 0 && (
          <SectionMessage appearance="success" title="Nothing open">
            <Text>No open issues found — a clean handover.</Text>
          </SectionMessage>
        )}
        {data.scored.map((s) => (
          <Stack key={s.key} space="space.050">
            <Inline space="space.100" alignBlock="center">
              <Lozenge appearance={BAND_APPEARANCE[s.band]}>{`${s.band} ${s.score}`}</Lozenge>
              <Text>
                <strong>{`${s.key} — ${s.summary}`}</strong>
              </Text>
            </Inline>
            <Text>
              {`${s.status} · ${s.priority} priority${s.duedate ? ` · due ${s.duedate}` : ''} · assignee ${s.assignee}`}
            </Text>
            <Text>{`Why: ${s.reasons.slice(0, 4).map((r) => `${r.why} (+${r.points})`).join('; ')}`}</Text>
            <Text>
              {`Suggested backup: ${s.suggestedBackup || 'none identified — assign one before leave'}`}
            </Text>
          </Stack>
        ))}
      </Stack>

      {data.backups.length > 0 && (
        <Stack space="space.100">
          <Heading as="h2">Who could cover</Heading>
          {data.backups.map((b) => (
            <Text key={b.name}>
              {`${b.name} — context on ${b.issuesTouched} of these issues (${b.comments} comments)`}
            </Text>
          ))}
        </Stack>
      )}

      <Stack space="space.100">
        <Heading as="h2">Handover brief (ready to paste)</Heading>
        <CodeBlock language="markdown" text={data.brief} />
      </Stack>

      <Text>
        Scores are deterministic and every point is explained — no black box.
        Read-only: Handover Radar never modifies your issues.
      </Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

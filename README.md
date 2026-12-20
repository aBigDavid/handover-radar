# Handover Radar 🛰️

**Leave and on-call handovers, scored before they blow up.**

Every team knows the Monday-morning surprise: someone went on leave, and the
one ticket that mattered was blocked, overdue, and understood by exactly one
person. Handover Radar is a Forge app that finds those tickets *before* the
absence starts.

Ask the Rovo agent *"I'm on leave next week — what could blow up?"* and it:

1. **Scans** your open Jira issues and ranks each by handover risk (0–100).
   Every point is explained — priority, blocked status, due dates inside the
   absence window, staleness, nobody watching, no second person with context
   (bus-factor), thin descriptions, blocking links, customer/security labels.
2. **Drafts the handover brief** — ready-to-paste Markdown covering every
   issue, why it is risky, and the stand-in's first step.
3. **Finds backup owners** from real context: who has actually commented on
   your issues, ranked by coverage — not an org chart guess.

The same three actions are exposed three ways, as Forge intends:

- **`rovo:agent`** — the Handover Radar agent in Rovo, with conversation starters
- **`rovo:mcp`** — the actions as MCP tools any agent (Rovo Studio, third-party
  MCP clients) can invoke at `https://mcp.atlassian.com/forge/<appId>`
- **`rovo:skill`** — a reusable playbook (`skills/handover-radar/SKILL.md`)
  other agents can adopt

## Why deterministic scoring?

Judges and users should never have to trust a black box with a go/no-go call.
The engine (`src/engine.js`) is pure, unit-tested, and identical in the Forge
function, the local demo, and the tests. The LLM's job is conversation; the
numbers come from auditable rules. Read-only scopes (`read:jira-work`,
`read:jira-user`) — Handover Radar can never modify your issues.

## Run the demo (no Atlassian account needed)

```bash
npm test          # 6 engine tests
npm run demo      # then open http://localhost:8419/demo/
```

The demo uses fixtures in exact Jira REST shapes with dates relative to today,
so the risk spread is always realistic: a double-charging payments bug at
CRITICAL 100 with no backup, an overdue security rotation, a blocked
migration — and a docs ticket that is safely LOW with a named stand-in.

## Deploy on Forge

```bash
npm install -g @forge/cli   # >= 13.3 for rovo:mcp
forge login                 # your Atlassian developer account
forge register              # fills app.id in manifest.yml
npm install
forge deploy
forge install               # pick your Jira site
# then: forge install --upgrade / sharing link for judges
# ("Start sharing your app" in the developer console)
```

## Layout

- `manifest.yml` — agent + MCP + skill + 3 actions + functions
- `src/engine.js` — deterministic risk engine (pure)
- `src/index.js` — Forge handlers (Jira search via `@forge/api`, as-user)
- `skills/handover-radar/SKILL.md` — reusable agent playbook
- `demo/` — standalone interactive demo + fixtures
- `test/` — engine tests (`node --test`)

MIT licensed.

## Judges: 2-minute test

1. Install: https://developer.atlassian.com/console/install/eac9f614-cebb-4960-9c23-8a5f5a5c2fed?signature=AYABew0y6e3eLxL7h2vJ2a6oNkq2d0M
   (read-only scopes; no data stored, tickets never modified)
2. In Jira, open **Apps → Handover Radar** (global page) — the scan runs
   immediately on your open tickets: overall risk, per-ticket score with
   reasons, backup suggestion, and the Markdown handover brief below.
3. Or ask the Rovo agent: *"I'm on leave next week, what will blow up?"*
4. Demo video (real Jira footage, 1:26): https://youtu.be/igd4WOCxE8g

No tickets assigned to you? Create 2–3 open issues assigned to yourself
(one Highest priority due this week, one blocked) and rescan — scores and
reasons update deterministically.

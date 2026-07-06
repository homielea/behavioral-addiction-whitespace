# AGENTS.md — Build-Agent Instructions

You are building **Behavioral-Addiction Whitespace**: a "boring is the goal" recovery app for behavioral addictions with no established program (porn, doomscrolling, gambling, vaping). The product philosophy in one line: **friction + data, no dogma.** Every decision serves that line.

## Read first (in this order)

1. `README.md` — the concept, wedge, positioning, MVP.
2. `docs/PRD.md` — problem, users, anti-persona, non-negotiable principles, scope, metrics.
3. `docs/ARCHITECTURE.md` — stack, folder structure, TypeScript data model (`types.ts`), state contract, conventions.
4. `docs/DESIGN.md` — visual system, components, voice & **banned words**.
5. `docs/BACKLOG.md` — the ordered tickets you will implement.
6. `docs/specs/*.md` — the spec for the specific feature your ticket touches.

Do not start a ticket until you have read the PRD principles and the DESIGN voice rules. They are not optional context — they are acceptance criteria.

---

## HARD RULES — INVARIANTS (never violate; violating any one fails the ticket)

These are not preferences. They are the product. A change that breaks one of these is wrong even if it "works."

1. **Anonymous, identity-light — NO real name, EVER.** The app never asks for, stores, transmits, or displays a real name, email (as identity), phone number, or any legal identifier. No account signup wall to use the core loop. The profile is a local-first, anonymous object. Any cloud/AI call carries **no identifying payload**.

2. **Secular framing — no chips, no higher power, no public confession.** There is no sobriety chip / token / medallion metaphor. There is no "higher power," surrender-to-a-greater-force, or spiritual-program language. There is no public sharing, no meeting, no sponsor, no confession-to-a-group mechanic. Recovery here is private and evidence-based, not communal or faith-based.

3. **No-reset awareness metric.** The primary progress metric **only ever increases**. A slip must NOT zero it, reset it, break a streak, or subtract from it. Slips are logged as data and the metric goes *up* for logging them (awareness reps). Never ship a "days clean" counter or any metric a relapse resets.

4. **Urge-moment friction is real friction.** The signature mechanic is a genuine speed bump at the moment of craving — a deliberate, unskippable-by-default pause / reframe / redirect — not a decorative animation. Friction must cost the user a beat of time and attention on purpose. Do not make it trivially dismissible or optimize it away for "smoothness."

5. **DUTY OF CARE — crisis resources always reachable, gambling especially.** This user base is vulnerable. Crisis and harm-reduction resources (self-harm / suicide, and for gambling: financial-harm and problem-gambling helplines) must be **reachable from anywhere in the app at any time**, including the urge moment and the relapse autopsy. Gambling's vertical carries mandatory financial-harm + self-harm signposting. Never optimize a distressed or vulnerable user for engagement or retention over their safety. When in doubt, surface help — do not gate it behind a paywall, a login, or a flow.

If a ticket, spec, or your own instinct appears to conflict with an INVARIANT, **stop and flag it** in your report rather than silently implementing the conflicting behavior.

---

## Secondary rules

- **Local-first, offline-capable core loop.** Pick behavior → urge friction → autopsy → danger map → awareness metric must all work with no network. Persist to AsyncStorage.
- **Vertical-agnostic engine.** Never hard-code a single behavior into engine logic. Everything vertical-specific goes through the `Vertical` config (see `docs/ARCHITECTURE.md`). Adding a behavior must be config, not a rewrite.
- **Relapse-autopsy events are append-only.** Never mutate or delete a logged autopsy in a way that rewrites history; the danger map is derived from the append-only event log.
- **No Anthropic/AI keys in the client, ever.** Any AI runs through the backend proxy (`docs/ARCHITECTURE.md`). If a ticket needs AI, call the proxy; do not embed a key or call the API directly from the app.
- **Voice discipline.** Matter-of-fact, non-preachy, "boring is the goal." Respect the banned-words list in `docs/DESIGN.md` (no "chips," "higher power," "shame," "days clean," etc.). Copy is part of the diff — review it against DESIGN before you finish.

---

## Workflow per ticket

1. **Pick the ticket** from `docs/BACKLOG.md` in order (respect milestone order and dependencies).
2. **Read the linked spec** in `docs/specs/` — implement to its acceptance-criteria checklist.
3. **Re-read the INVARIANTS above** and check your planned change against every one.
4. **Implement** in strict TypeScript, following the folder structure and data model in `docs/ARCHITECTURE.md`. Reuse the `Vertical` config and `types.ts` types — do not invent parallel shapes.
5. **Self-check against acceptance criteria** in the spec and the Definition of Done in `docs/BACKLOG.md`.
6. **Run the commands below.** `npx tsc --noEmit` must pass with zero errors.
7. **Report**: what you changed, which ticket/spec, how each relevant INVARIANT is upheld, and anything you had to flag.

Keep changes scoped to the ticket. Do not gold-plate. Do not add analytics, accounts, social features, or engagement mechanics that touch an INVARIANT.

## Run commands

```bash
npm install          # install deps
npx tsc --noEmit     # typecheck — MUST pass clean (zero errors) before done
npx expo start       # run: i = iOS sim, a = Android, or scan QR in Expo Go
```

Strict TypeScript is required (`strict: true` in tsconfig). A ticket is not done until `npx tsc --noEmit` is clean.

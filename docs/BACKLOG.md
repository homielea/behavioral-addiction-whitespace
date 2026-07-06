# BACKLOG — Behavioral-Addiction Whitespace

Ordered tickets, grouped into milestones. Implement in order; respect dependencies. Every ticket inherits the INVARIANTS in `AGENTS.md` and the voice/banned-words rules in `DESIGN.md`. Each ticket ties to a spec in `docs/specs/`.

Global north star for every ticket: **friction + data, no dogma.**

---

## Milestone 0 — Foundation

### T-001 — Project scaffold (Expo SDK 56 + RN + TS strict + expo-router + Zustand + AsyncStorage)
Set up the app per `ARCHITECTURE.md` folder structure. `strict: true` tsconfig. Empty typed Zustand stores, AsyncStorage wrapper, expo-router layout.
- **AC:** `npx tsc --noEmit` clean; `npx expo start` boots to a blank index; folder structure matches ARCHITECTURE; no auth/name fields anywhere.
- **Spec:** — (foundation)

### T-002 — Data model (`src/types.ts`)
Implement the full data model from `ARCHITECTURE.md` verbatim: `Vertical`, `VerticalConfig`, `AnonProfile`, `UrgeEvent`, `FrictionStep`/`InterruptionFlow`, `RelapseAutopsyEvent`, `BehaviorEvent`, `DangerMap`, `AwarenessMetric`, `CrisisResource`.
- **AC:** types compile; no `name`/`email`/`handle` identity fields on `AnonProfile`; `BehaviorEvent` is the append-only union; `AwarenessMetric.reps` documented monotonic.
- **Spec:** all (shared foundation)

### T-003 — Vertical config registry + engine skeleton
`engine/verticalConfig.ts`: a `Record<Vertical, VerticalConfig>` registry with at least the launch vertical fully populated (label, triggerOptions, feelingOptions, frictionPrompt, crisisResources, `requiresFinancialHarmSignposting`). Engine modules are vertical-agnostic and read only from config.
- **AC:** no hard-coded behavior branches in engine; adding a vertical is adding a config entry; gambling config (even if inactive) has `requiresFinancialHarmSignposting: true` and financial-harm resources.
- **Spec:** `specs/pick-your-behavior.md`

### T-004 — Append-only events store + AwarenessMetric derivation
`eventsStore` with `appendUrge`/`appendAutopsy` only (no history-rewriting update/delete). `engine/awareness.ts` derives `AwarenessMetric` as a pure reduce over the log. Persist log to AsyncStorage.
- **AC:** store exposes no destructive mutation; `reps` is a pure function of the log and provably only increases as events append; hydrates from AsyncStorage.
- **Spec:** `specs/no-reset-awareness-metric.md`

### T-005 — Duty-of-care surface (`CrisisResourceSheet` + `help.tsx`) reachable everywhere
Global **Get help** affordance present on every screen and embeddable in flows. Resources come from active `VerticalConfig.crisisResources`; gambling surfaces financial-harm resources. Never gated.
- **AC:** crisis surface reachable from index, urge, autopsy, map, progress; direct `tel:`/`sms:`/`https:` actions; not behind any paywall/login; gambling config shows financial-harm + self-harm resources.
- **Spec:** all specs reference it; duty-of-care INVARIANT

---

## Milestone 1 — Core loop (single vertical, end-to-end)

### T-101 — Anonymous profile + first-run init
`profileStore.initAnon()` generates an opaque `anonId`, sets `createdAt`, no name prompt. Persist to AsyncStorage.
- **AC:** no real-name/email/handle collected anywhere; app usable with zero identity input; anonId never sent as identity.
- **Spec:** `specs/anonymous-identity-light-progress.md`

### T-102 — Pick your behavior (single vertical)
`onboarding/pick-behavior.tsx` + `VerticalPicker`. Choose one `Vertical`; set `activeVertical`. Multi-vertical-ready selection path.
- **AC:** neutral labels (no banned words); selection persists; engine configures from chosen `VerticalConfig`; adding a future vertical needs no picker rewrite.
- **Spec:** `specs/pick-your-behavior.md`

### T-103 — Urge-moment friction / interruption flow
`urge.tsx` + `UrgeInterstitial` + `engine/friction.ts` building an `InterruptionFlow` from config. Real friction: non-skippable pause honoring `minDurationMs`, reframe, redirect. `InterruptionService` abstraction with in-app default adapter. Crisis entry point present in-flow. On completion, `appendUrge` with outcome + reps.
- **AC:** pause cannot be dismissed before `minDurationMs`; crisis affordance visible throughout; appends an `UrgeEvent` (reps ≥ 0, never negative); works offline; no OS-specific dependency (uses abstraction).
- **Spec:** `specs/urge-moment-friction.md`

### T-104 — Relapse autopsy: low-friction log + 3-step debrief
`autopsy/log.tsx` (`SlipLogButton`, no shame, no red) → `autopsy/steps.tsx` (trigger / feeling / optional note from config). On finish, `appendAutopsy` (append-only) awarding reps. Crisis entry point present.
- **AC:** logging a slip is low-friction and neutral (no banned words, no red-as-failure); autopsy appends immutably; slip awards awareness reps (never subtracts); crisis surface reachable in-flow.
- **Spec:** `specs/relapse-autopsy-danger-map.md`

### T-105 — Danger map derivation + view
`engine/dangerMap.ts` derives `DangerMap` (top triggers, risky time-of-day buckets, `isMeaningful` threshold) from the append-only log. `map.tsx` + `DangerMapView` renders calmly, with a "not enough data yet" state below threshold.
- **AC:** map is pure-derived (deleting the derived object never touches the log); shows honest below-threshold state; informational tone (no scoreboard).
- **Spec:** `specs/relapse-autopsy-danger-map.md`

### T-106 — Awareness metric surface (`AwarenessMeter`) + progress screen
`progress.tsx` shows reps + urges/autopsies logged. Only-goes-up presentation. No days-clean/streak/reset visuals.
- **AC:** no reset/streak/days-clean UI or copy anywhere; number only increases across a slip; slip visibly *raises* awareness; matches DESIGN voice.
- **Spec:** `specs/no-reset-awareness-metric.md`, `specs/anonymous-identity-light-progress.md`

### T-107 — Progress/home ties together anonymously
`index.tsx` resumes into the active vertical; `progress.tsx` shows anonymous progress (reps + danger-map insight) with no identity.
- **AC:** no identity shown; core loop navigable end-to-end offline; help reachable from home.
- **Spec:** `specs/anonymous-identity-light-progress.md`

---

## Milestone 2 — Hardening & fast-follow readiness

### T-201 — Second vertical proves the engine expands (config-only)
Activate a second `Vertical` purely by config (no engine edits). Verify pick → friction → autopsy → map → metric all work for it.
- **AC:** zero engine-logic changes required; only a `VerticalConfig` entry added/enabled; full loop works for the second vertical; gambling (if chosen) surfaces financial-harm signposting.
- **Spec:** `specs/pick-your-behavior.md`

### T-202 — AI proxy client stub (no key in client)
`services/ai/proxyClient.ts` posts to the backend proxy (env-configured URL) with **no identifying payload**; used only for an optional autopsy reflection. Local loop unaffected if proxy is unreachable.
- **AC:** no Anthropic key in client; no identifying data in the request; core loop works with proxy down.
- **Spec:** `specs/relapse-autopsy-danger-map.md` (notes-for-later)

### T-203 — Duty-of-care audit pass
Verify crisis resources reachable on 100% of core screens and in urge + autopsy flows; gambling financial-harm signposting present; nothing gated.
- **AC:** presence check passes on every core screen and flow; gambling financial-harm + self-harm both present; not behind paywall/login.
- **Spec:** duty-of-care INVARIANT (all specs)

---

## Definition of Done (every ticket)

A ticket is done only when **all** of the following hold:

1. **Acceptance criteria met** for the ticket and its linked spec's checklist.
2. **`npx tsc --noEmit` passes clean** (zero errors, strict mode).
3. **All five HARD-RULE INVARIANTS upheld** (anonymous/no-real-name; secular framing; no-reset metric; real urge friction; duty of care) — verified against the change, not assumed.
4. **No banned words** (DESIGN) in any shipped copy or UI; voice is matter-of-fact / non-preachy.
5. **Engine stays vertical-agnostic** — no hard-coded behavior in `src/engine/`; vertical specifics via `VerticalConfig`.
6. **Append-only discipline** preserved for `BehaviorEvent[]`; derived data (danger map, awareness) never becomes a mutable source of truth.
7. **No keys in client**; any AI via the proxy with no identifying payload.
8. **Core loop still works offline.**
9. **Crisis resources reachable** from every screen the change touches.
10. **Report** filed: what changed, ticket/spec, and how each relevant INVARIANT is upheld (or any conflict flagged).

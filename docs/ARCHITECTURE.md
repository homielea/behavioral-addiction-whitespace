# ARCHITECTURE — Behavioral-Addiction Whitespace

Local-first, anonymous, single-vertical MVP built on a **vertical-agnostic engine** that expands to multiple behaviors by configuration. No accounts, no real names, no keys in the client.

## Stack

| Layer | Choice | Notes |
|-------|--------|-------|
| Runtime / framework | **Expo SDK 56 + React Native** | Default. Managed workflow; eject only if a blocking API forces it. |
| Language | **TypeScript (strict)** | `strict: true`. `npx tsc --noEmit` must pass clean. |
| Navigation | **expo-router** | File-based routes under `app/`. |
| State | **Zustand** | Small, typed stores. No Redux. |
| Persistence | **AsyncStorage** | Local-first. The full core loop works offline. Append-only event log persisted here. |
| Identity | **Anonymous, local-first** | No auth provider, no real name. A locally-generated anonymous id only (see `AnonProfile`). Never leaves the device as identity. |
| Blocking / interruption | **Platform abstraction** (`services/interruption/`) | See "Blocking / interruption layer" below. Engine never depends on a concrete OS mechanism. |
| AI / backend (optional) | **Anthropic Claude via backend proxy** | Model `claude-opus-4-8` server-side. **No API key in the client.** Client calls the proxy; proxy holds the key and sends **no identifying payload**. MVP is local-first; AI is additive. |

### Blocking / interruption layer notes (per platform)

Real OS-level blocking is inconsistent and restrictive, so it lives behind an interface (`InterruptionService`) with a no-op / in-app default. Concrete adapters are fast-follow.

- **iOS:** Screen Time / Family Controls-style APIs (`FamilyControls`, `ManagedSettings`, `DeviceActivity`) and Shortcuts/Focus automations. Requires entitlements; in-app friction is the MVP fallback.
- **Android:** UsageStats + AccessibilityService for app-usage signals, plus a system overlay (`SYSTEM_ALERT_WINDOW`) to render the friction interstitial over a target app. Sensitive permissions; MVP fallback is in-app friction.
- **Both:** the MVP ships the in-app urge-moment interstitial (works everywhere, no special permissions). The abstraction means adding real blocking later is a new adapter, not an engine change.

### AI / backend proxy (if used)

- The client **never** holds an Anthropic key. It POSTs to a backend proxy which calls Claude (`claude-opus-4-8`) and returns the result.
- Requests carry **no identifying data** — no real name (there is none), no device identifier, no linkable id. Only the minimal, anonymized content needed (e.g., an autopsy's free-text note, if the user opted in) is sent.
- AI is optional and additive. The core loop must never require it.

## Folder structure

```
behavioral-addiction-whitespace/
  app/                         # expo-router routes
    _layout.tsx
    index.tsx                  # entry / resume into active vertical
    onboarding/
      pick-behavior.tsx        # spec: pick-your-behavior
    urge.tsx                   # spec: urge-moment friction interstitial
    autopsy/
      log.tsx                  # "I slipped — log it"
      steps.tsx                # 3-step autopsy
    map.tsx                    # danger map
    progress.tsx               # awareness metric + progress
    help.tsx                   # crisis / duty-of-care resources (reachable everywhere)
  src/
    engine/                    # VERTICAL-AGNOSTIC core — no hard-coded behavior
      verticalConfig.ts        # Vertical enum -> VerticalConfig registry
      awareness.ts             # no-reset awareness metric logic
      dangerMap.ts             # derive DangerMap from append-only events
      friction.ts              # urge-moment friction orchestration
    services/
      storage.ts               # AsyncStorage read/write, append-only log helpers
      interruption/            # InterruptionService abstraction + platform adapters
        index.ts
        inApp.ts               # default in-app interstitial adapter
      ai/
        proxyClient.ts         # calls backend proxy (NO key in client)
    state/                     # Zustand stores
      profileStore.ts
      sessionStore.ts
      eventsStore.ts
    components/                # shared UI (see DESIGN.md)
    theme/                     # tokens (see DESIGN.md)
    types.ts                   # SINGLE source of truth for data model (below)
  docs/
  AGENTS.md
  CLAUDE.md
  README.md
```

Rule: engine code (`src/engine/`) must be vertical-agnostic. Vertical-specific values come only from `VerticalConfig`. UI copy respects `DESIGN.md`.

## TypeScript data model — `src/types.ts`

This is the single source of truth. Do not fork these shapes elsewhere.

```ts
// ---------- Verticals (the expandable engine's backbone) ----------

/** The behaviors the engine can be configured for. MVP ships ONE active;
 *  the enum and config are multi-vertical from day one. */
export enum Vertical {
  Porn = "porn",
  Doomscrolling = "doomscrolling",
  Gambling = "gambling",
  Vaping = "vaping",
}

/** Per-vertical configuration. Adding a behavior = adding one of these,
 *  NOT changing engine logic. */
export interface VerticalConfig {
  id: Vertical;
  /** Neutral, non-preachy display label (see DESIGN banned words). */
  label: string;
  /** Vertical-specific trigger vocabulary offered in the autopsy. */
  triggerOptions: string[];
  /** Vertical-specific "underlying feeling" prompts (shared base + extras). */
  feelingOptions: string[];
  /** Copy for the urge-moment friction interstitial, per vertical. */
  frictionPrompt: string;
  /** Duty-of-care resources surfaced for this vertical. Gambling MUST
   *  include financial-harm resources in addition to the shared self-harm set. */
  crisisResources: CrisisResource[];
  /** Whether this vertical carries mandatory financial-harm signposting. */
  requiresFinancialHarmSignposting: boolean;
}

// ---------- Anonymous, identity-light profile ----------

/** NO real name, ever. Purely local, purely anonymous. */
export interface AnonProfile {
  /** Locally-generated opaque id. Never sent as identity, never linked. */
  anonId: string;
  /** The single active vertical in MVP; array-ready for multi-vertical. */
  activeVertical: Vertical;
  /** ISO timestamp of first use (local only). */
  createdAt: string;
  /** User-chosen, non-identifying display handle is NOT collected.
   *  Intentionally absent — do not add name/email/handle fields. */
}

// ---------- Urge events & friction ----------

export type UrgeOutcome = "redirected" | "slipped" | "unknown";

/** Logged when the user hits the urge-moment friction. Append-only. */
export interface UrgeEvent {
  id: string;
  type: "urge";
  vertical: Vertical;
  at: string;                 // ISO timestamp
  /** Which friction step(s) the user completed. */
  frictionCompleted: FrictionStepId[];
  outcome: UrgeOutcome;
  /** Awareness reps this event contributed (always >= 0; never negative). */
  repsAwarded: number;
}

export type FrictionStepId = "pause" | "reframe" | "redirect";

export interface FrictionStep {
  id: FrictionStepId;
  /** Minimum time (ms) the step must occupy — real friction, not decoration. */
  minDurationMs: number;
  /** Copy shown; non-preachy. */
  prompt: string;
  /** Whether the step can be skipped. Default false for the pause. */
  skippable: boolean;
}

/** A configured interruption/friction flow for the active vertical. */
export interface InterruptionFlow {
  vertical: Vertical;
  steps: FrictionStep[];
  /** Crisis entry point is ALWAYS available within the flow. */
  crisisResources: CrisisResource[];
}

// ---------- Relapse autopsy (append-only) ----------

/** A shame-free debrief after a slip. APPEND-ONLY: never mutated/deleted
 *  in a way that rewrites history; the danger map derives from these. */
export interface RelapseAutopsyEvent {
  id: string;
  type: "autopsy";
  vertical: Vertical;
  at: string;                 // ISO timestamp of the slip/log
  trigger: string;            // from VerticalConfig.triggerOptions or free text
  underlyingFeeling: string;  // what they were actually feeling
  note?: string;              // optional, single free-text line
  /** Slips count as data: they AWARD awareness reps, never subtract. */
  repsAwarded: number;
}

/** Union of everything in the append-only event log. */
export type BehaviorEvent = UrgeEvent | RelapseAutopsyEvent;

// ---------- Danger map (derived, never a source of truth) ----------

export interface TriggerRank {
  trigger: string;
  count: number;
}

export interface RiskyTimeBucket {
  /** 0-23 hour-of-day bucket. */
  hour: number;
  count: number;
}

/** Derived from the append-only BehaviorEvent[]. Recomputed, never stored
 *  as canonical truth. */
export interface DangerMap {
  vertical: Vertical;
  topTriggers: TriggerRank[];
  riskyTimes: RiskyTimeBucket[];
  /** Whether enough events exist to show the map as meaningful. */
  isMeaningful: boolean;
  eventsAnalyzed: number;
}

// ---------- No-reset awareness metric ----------

/** The primary progress metric. MONOTONIC: only ever increases.
 *  A slip NEVER resets it. There is no days-clean counter anywhere. */
export interface AwarenessMetric {
  vertical: Vertical;
  /** Total awareness reps. Invariant: reps(t2) >= reps(t1) for t2 > t1. */
  reps: number;
  /** Count of urge-moments engaged. */
  urgesLogged: number;
  /** Count of autopsies completed (slips are data, not failures). */
  autopsiesLogged: number;
}

// ---------- Duty of care ----------

export type CrisisCategory = "self_harm" | "financial_harm" | "problem_behavior";

export interface CrisisResource {
  category: CrisisCategory;
  label: string;
  /** tel:, sms:, or https: — how to reach help immediately. */
  contact: string;
  region?: string;            // for localization
}
```

## State contract (Zustand stores)

- **`profileStore`** — holds `AnonProfile`. Actions: `initAnon()` (generate `anonId`, set `createdAt`), `setActiveVertical(v)`. Never exposes or accepts a real name.
- **`eventsStore`** — holds the **append-only** `BehaviorEvent[]`. Actions: `appendUrge(e)`, `appendAutopsy(e)`. **No `update`/`delete` that rewrites history.** Selectors derive `DangerMap` (via `engine/dangerMap.ts`) and `AwarenessMetric` (via `engine/awareness.ts`) — both are computed from the log, never stored as canonical truth.
- **`sessionStore`** — transient in-flight state for an urge-friction session or an in-progress autopsy (current step, timers). Cleared on completion; the durable record is the appended event.

Persistence: `profileStore` and `eventsStore` are hydrated from / written to AsyncStorage via `services/storage.ts`. `awareness` is a pure function of the event log — recompute, don't persist a separate mutable counter that could drift or be reset.

Invariants enforced in code:
- Appending an event only ever *adds* reps; `AwarenessMetric.reps` is a `reduce` over the log and is provably monotonic.
- `DangerMap` is a pure derivation; deleting the derived object never touches the log.
- Every screen mounts with a route to `help.tsx` (crisis resources) available.

## Agent conventions

- **Strict TypeScript.** `tsconfig` has `strict: true`. `npx tsc --noEmit` must be clean before a ticket is done. No `any` to dodge a type — model it in `types.ts`.
- **Single source of truth for shapes:** `src/types.ts`. Reuse, don't fork.
- **Engine stays vertical-agnostic.** No `if (vertical === Vertical.Porn)` branches in engine logic — read from `VerticalConfig`.
- **Append-only discipline** for `BehaviorEvent[]`. No history-rewriting mutations.
- **No keys in client.** AI only via `services/ai/proxyClient.ts` → backend proxy.
- **Copy respects `DESIGN.md`** banned words and voice. Copy is part of the diff.
- **Duty of care is structural:** the crisis route/component is available from every screen, including urge and autopsy flows.

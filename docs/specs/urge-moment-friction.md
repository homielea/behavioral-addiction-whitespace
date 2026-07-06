# Spec — Urge-Moment Friction / Interruption

**Ties to:** T-103 (friction flow), depends on T-003/T-004/T-005.
**INVARIANTS touched:** real urge-moment friction; duty of care; no-reset metric (urges award reps); vertical-agnostic engine.

## User story

As someone in the grip of a craving, I want a deliberate speed bump the moment the urge hits — a pause and a nudge to do something else — so the automatic behavior gets interrupted before it runs, without shame and without me having to expose myself to anyone.

## Why it matters

This is the **signature mechanic**: *real-time friction at the urge moment.* Combined with the autopsy data loop, it's what separates this from a commoditized blocker. The friction must be genuine — a decorative animation the user swipes past is not the product.

## Flow

1. User triggers the urge moment (from home, a redirect from a blocked context, or a shortcut) → `urge.tsx`.
2. `engine/friction.ts` builds an `InterruptionFlow` from the active `VerticalConfig` — an ordered list of `FrictionStep`s (pause → reframe → redirect).
3. **Pause** (non-skippable): a steady timer runs for at least `minDurationMs`; the forward affordance is disabled until it elapses. Calm, single-focus screen.
4. **Reframe:** a short, non-preachy prompt from config invites the user to notice what's happening.
5. **Redirect:** offer a concrete alternative action / exit.
6. A **Get help** (crisis) entry point is visible throughout the flow.
7. On completion, `appendUrge` logs an `UrgeEvent` with `frictionCompleted`, an `outcome` (`redirected` / `slipped` / `unknown`), and `repsAwarded` (≥ 0). Awareness reps go **up** for engaging the moment.
8. Everything works offline; blocking uses the `InterruptionService` abstraction (in-app adapter by default, no OS-specific dependency).

## Acceptance-criteria checklist

- [ ] The pause step is **non-skippable** and the forward affordance stays disabled until `minDurationMs` elapses — friction is real, not decorative.
- [ ] Flow steps and copy come from `VerticalConfig` (vertical-agnostic engine).
- [ ] **Get help** / crisis resources are reachable at every step of the flow.
- [ ] Completing the flow appends an `UrgeEvent`; `repsAwarded` is ≥ 0 and never negative.
- [ ] Engaging the urge moment **raises** the no-reset awareness metric; it can never lower it.
- [ ] Works fully offline; uses `InterruptionService` abstraction, not a hard OS call.
- [ ] Copy is matter-of-fact, no banned words, no shame/hype.
- [ ] `npx tsc --noEmit` clean.

## Notes for later

- Real OS blocking adapters (iOS Family Controls/Shortcuts overlay; Android usage + system overlay) implemented behind `InterruptionService` as fast-follow.
- Per-vertical friction calibration and adaptive friction (more friction at known risky times, from the danger map).
- Optional: capture whether the redirect was taken to improve `outcome` accuracy (still non-identifying).

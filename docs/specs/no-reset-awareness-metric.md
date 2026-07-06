# Spec — No-Reset Awareness Metric

**Ties to:** T-004 (derivation), T-106 (surface). Referenced by urge and autopsy flows (both award reps).
**INVARIANTS touched:** no-reset awareness metric (the metric only ever increases); no-shame; vertical-agnostic engine.

## User story

As someone who has been burned by "days clean" counters that reset to zero the moment I slip — and made me quit the app in defeat — I want a progress number that only ever goes up, where logging an urge or a slip *earns* progress, so a bad moment keeps me engaged instead of erasing my work.

## Why it matters

The reset-to-zero streak is the single most common reason quit apps lose users at the exact moment of relapse. This app inverts it: the primary metric is **awareness reps**, and it is **monotonic** — it never resets, never subtracts, never breaks a streak. Slips *raise* it because a logged slip is intelligence. This is a HARD-RULE INVARIANT, not a UX preference.

## Flow

1. `engine/awareness.ts` computes `AwarenessMetric` as a **pure reduce over the append-only event log** — `reps` = sum of `repsAwarded` across all `UrgeEvent` and `RelapseAutopsyEvent`, plus counts of urges and autopsies logged.
2. Every event contributes `repsAwarded ≥ 0`. There is no code path that subtracts reps, zeroes the metric, or resets on a slip.
3. `AwarenessMeter` (`progress.tsx`) renders reps + urges/autopsies logged as a quiet, only-goes-up number. **No** days-clean counter, streak flame, "back to day 1," or reset visual anywhere.
4. Logging an urge (urge-friction flow) and logging a slip (autopsy) both visibly *increase* the metric.

## Acceptance-criteria checklist

- [ ] `AwarenessMetric.reps` is a **pure function of the append-only log** and is provably **monotonic** — it can only increase as events append.
- [ ] **No code path** resets, zeroes, or subtracts from the metric — including on a slip.
- [ ] Logging a slip **increases** the metric (slips are data, awarded reps).
- [ ] The UI shows **no** "days clean" / "days sober" / streak / reset / "day 1" visuals or copy (banned words enforced).
- [ ] The metric is not stored as a separate mutable counter that could drift or be reset — it's derived (per ARCHITECTURE state contract).
- [ ] Presentation is calm/quiet, not a scoreboard or gamified streak.
- [ ] `npx tsc --noEmit` clean.

## Notes for later

- Define precisely what earns a "rep" and keep it meaningful (PRD open question) — avoid a hollow number that inflates without signal.
- Possible richer awareness views (reps by trigger, reps over time) once the danger map is mature — still no reset semantics.
- Per-vertical awareness once multi-vertical; the monotonic invariant holds per vertical and in aggregate.

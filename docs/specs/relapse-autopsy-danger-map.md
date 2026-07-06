# Spec — Relapse Autopsy → Danger Map

**Ties to:** T-104 (autopsy log + debrief), T-105 (danger map), T-202 (optional AI reflection).
**INVARIANTS touched:** no-shame / slips-are-data; append-only events; no-reset metric (slips award reps); duty of care; vertical-agnostic engine.

## User story

As someone who just slipped, I want to log it in seconds without shame and answer a couple of quick questions about what set it off — so instead of deleting the app in embarrassment, I turn the slip into intel that helps me see my triggers and risky times.

## Why it matters

This is the **data loop** half of "friction + data." It's also the retention thesis: the moment other quit apps lose the user (the slip) is the moment this one deepens the relationship. Treating the slip as the single most valuable data event — not the shameful one — is why the user stays. The danger map is what makes the data *do something*, so the loop isn't just journaling.

## Flow

1. **Log it (low friction):** `SlipLogButton` — one tap, no confirmation gauntlet, no red, no frown. Copy is neutral and safe (“Log what happened”).
2. **3-step autopsy** (`autopsy/steps.tsx`):
   - **Trigger** — chip options from `VerticalConfig.triggerOptions` + free text.
   - **Underlying feeling** — what they were actually feeling underneath, from `feelingOptions`.
   - **Optional note** — one free-text line, skippable.
3. On finish, `appendAutopsy` writes a `RelapseAutopsyEvent` to the **append-only** log, awarding awareness reps (slips are data → reps go up).
4. **Danger map** (`engine/dangerMap.ts`) derives from the append-only log: ranked `topTriggers`, `riskyTimes` (hour-of-day buckets), and `isMeaningful` once enough events exist. `map.tsx` renders it calmly; below threshold it shows an honest "not enough data yet" state (no fake map).
5. Prevention (fast-follow) reads the danger map to nudge at risky times.
6. **Get help** / crisis resources reachable throughout the autopsy flow.

## Acceptance-criteria checklist

- [ ] Logging a slip is **low-friction and neutral** — no shame, no red-as-failure, no banned words ("failure," "relapser," "days clean," etc.).
- [ ] The autopsy is 3 steps (trigger / feeling / optional note); trigger & feeling options come from `VerticalConfig`.
- [ ] The autopsy writes an **append-only** `RelapseAutopsyEvent`; history is never rewritten or deleted-to-rewrite.
- [ ] Logging a slip **awards awareness reps** — the metric goes up, never down; no streak reset anywhere.
- [ ] `DangerMap` is **purely derived** from the event log; deleting the derived object never touches the log.
- [ ] Below the meaningful-events threshold, the map shows an honest "not enough data yet" state, not a fabricated map.
- [ ] Crisis resources reachable within the autopsy flow.
- [ ] Tone is calm/informational; slip = intel, not verdict.
- [ ] `npx tsc --noEmit` clean.

## Notes for later

- **Optional AI reflection** via the Claude proxy (`claude-opus-4-8`) on the autopsy note — **no key in client, no identifying payload**, and the local loop must work with the proxy down (T-202).
- Prevention nudges derived from `riskyTimes` / `topTriggers` (fast-follow); consider adaptive urge-friction at known risky hours.
- Tune the `isMeaningful` event threshold (PRD open question).
- Trigger/feeling vocabularies are a localization + per-vertical tuning surface.

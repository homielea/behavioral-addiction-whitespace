# Spec — Pick Your Behavior (single vertical, expandable engine)

**Ties to:** T-003 (config registry), T-102 (picker), T-201 (second vertical proves expansion).
**INVARIANTS touched:** secular framing (neutral labels, no dogma); vertical-agnostic engine.

## User story

As a private person who wants to quit a specific behavior with no program built for it, I want to pick that behavior and have the app configure itself around it — so the whole experience is about *my* compulsion, without accounts, judgment, or a one-size-fits-all program.

## Why it matters

This is the seam where the **expandable engine** shows up. In the MVP the user picks one behavior and the app runs single-vertical — but the picker, the `Vertical` enum, and the `VerticalConfig` registry are the mechanism by which a second and third behavior later become *configuration, not a rewrite*. Getting this right is what makes the cross-vertical moat possible.

## Flow

1. First run (after anonymous init): the user lands on **Pick your behavior**.
2. `VerticalPicker` lists available verticals using neutral labels from each `VerticalConfig.label`.
3. User taps one → `profileStore.setActiveVertical(v)` → persisted to AsyncStorage.
4. Engine reads the chosen `VerticalConfig` for all downstream flows (friction prompts, trigger/feeling options, crisis resources).
5. User proceeds into the core loop for that vertical.
6. (Fast-follow) The same path supports selecting/adding a further vertical without code changes to the engine.

## Acceptance-criteria checklist

- [ ] Picker offers verticals from the `Vertical` enum via `VerticalConfig`, using **neutral, non-preachy labels** (no banned words; no moralizing descriptions).
- [ ] Selecting a vertical sets `AnonProfile.activeVertical` and persists it.
- [ ] All downstream flows read vertical specifics **only** from `VerticalConfig` — no `if (vertical === ...)` in engine logic.
- [ ] Adding a new behavior requires **only** a new `VerticalConfig` entry — no picker or engine rewrite (validated by T-201).
- [ ] Gambling's config carries `requiresFinancialHarmSignposting: true` and includes financial-harm crisis resources, even while inactive.
- [ ] No identity requested at or before this step.
- [ ] `npx tsc --noEmit` clean.

## Notes for later

- Multi-vertical MVP evolution: `activeVertical` is a single value now; the model is ready to move to multiple concurrent verticals (per-vertical event logs / danger maps).
- Consider per-vertical friction calibration (how much friction each behavior warrants — see PRD open question).
- Vertical labels and trigger/feeling vocabularies are the main localization surface later.

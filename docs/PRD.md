# PRD — Behavioral-Addiction Whitespace

## 1. Problem & insight

**Problem.** The behavioral (process) addictions exploding right now — porn, doomscrolling, gambling, vaping — have almost no serious recovery tooling. Substance addiction has a century of infrastructure; these behaviors have blockers and willpower apps on one end and clinical programs on the other, with nothing in between built for the actual user.

**Insight (the wedge).** The incumbent recovery model — public meetings, sobriety chips, a "higher power," confession-in-a-circle — is precisely what repels the person who needs help. That person is **young, private, secular, and embarrassed.** They will not stand up in a room. Demand is loud and verified (gambling-help search ~180k/mo; porn-help ~30.7k/mo); serious supply is thin.

**The opening.** Not "a better blocker" — blockers are commoditized. The opening is the **modern recovery primitive**: recovery with the religiosity and public confession stripped out, rebuilt on the two things that move the needle — **real-time friction at the urge moment** and a **relapse-autopsy data loop** that converts every slip into intelligence instead of shame.

**North star:** *friction + data, no dogma.*

## 2. Target user

Compulsive porn / scrolling / gambling / vaping users who are:

- **Embarrassed** — the behavior is too shameful or too new to discuss openly.
- **Program-less** — no established, well-known program fits their behavior.
- **Private / secular / younger** — allergic to meetings, chips, sponsors, and "higher power" framing.
- **Self-directed** — they want to change quietly, on their own terms, without joining anything or telling anyone.

### Anti-persona (explicitly not for)

Someone who **wants** community, a sponsor, public accountability, or a faith-based program. Existing 12-step infrastructure serves them well. Building for them would drag us back toward the exact aesthetic that repels our real user. We do not chase this user.

## 3. Non-negotiable principles

These map 1:1 to the INVARIANTS in `AGENTS.md`. Product and design must hold them as tightly as engineering.

1. **Anonymous, identity-light — no real name, ever.** No signup wall for the core loop; no legal identifier collected, stored, transmitted, or shown; anonymous local-first profile; no identifying payload leaves the device.
2. **Secular framing.** No chips/tokens/medallions; no higher power or surrender language; no public confession, meeting, sponsor, or group-sharing mechanic.
3. **No-reset awareness metric.** The primary progress number only goes up. A slip never resets it, never breaks a streak. Logging a slip *increases* awareness reps.
4. **Urge-moment friction is real.** A deliberate, non-trivial speed bump at the craving moment — not decoration.
5. **Duty of care.** Crisis + harm-reduction resources reachable from anywhere, always, free. Gambling carries mandatory financial-harm + self-harm signposting. Never optimize a vulnerable user for engagement over safety.
6. **Boring is the goal.** Matter-of-fact, non-preachy tone. No hype, no gamified dopamine, no shame. Calm, clinical-but-warm, evidence-forward.

## 4. MVP scope

Ship **one vertical end-to-end** on a **vertical-agnostic engine**. Recommended launch vertical: porn or doomscrolling (highest volume + most acute "nothing exists" pain). Gambling and vaping are fast-follow verticals unlocked via config.

| # | Feature | What ships in MVP | INVARIANT anchors | Spec |
|---|---------|-------------------|-------------------|------|
| 1 | **Pick your behavior (single vertical)** | Choose one behavior from the `Vertical` enum; engine configures around it. Single active vertical at launch, but the selection and config path are multi-vertical-ready. | Secular framing; vertical-agnostic engine | `specs/pick-your-behavior.md` |
| 2 | **Urge-moment friction / interruption** | A deliberate speed bump at the craving moment: timed pause + reframe + redirect, with a crisis-resource entry point. Platform blocking/interruption hooks stubbed behind an abstraction. | Real friction; duty of care | `specs/urge-moment-friction.md` |
| 3 | **Relapse autopsy → danger map** | Low-friction "I slipped — log it" (no shame) → 3-step autopsy (trigger / underlying feeling / optional note) → append-only event log → derived danger map of top triggers + risky times. | No-shame; append-only data; duty of care | `specs/relapse-autopsy-danger-map.md` |
| 4 | **Anonymous identity-light progress** | Local-first anonymous profile; no real name; progress view that shows awareness reps + danger-map insight. | Anonymous / identity-light | `specs/anonymous-identity-light-progress.md` |
| 5 | **No-reset awareness metric** | A "reps / awareness" score that only increases — logging urges and slips both raise it. No days-clean counter anywhere. | No-reset metric | `specs/no-reset-awareness-metric.md` |

## 5. Fast-follow (next, not MVP)

- **Second & third verticals** via config (gambling, vaping) — proves the engine expands.
- **Prevention nudges** derived from the danger map (e.g., a heads-up at a known risky time-of-day).
- **Optional AI-assisted autopsy reflection** via the Claude proxy (no identifying data), additive to the local loop.
- **Real platform blocking integration** (iOS Screen Time / Family Controls-style, Android usage/overlay) behind the existing abstraction.
- **Subscription paywall + entitlement** gating full danger map, prevention, and extra verticals.

## 6. Out of scope (MVP and likely forever)

- Accounts / real-name identity / social graph / public profiles.
- Meetings, sponsors, group chat, community feed, public accountability.
- Chips, streaks-that-reset, "days clean," leaderboards, or any shame/loss mechanic.
- Clinical diagnosis or treatment claims. This is a self-directed tool, not a medical device.
- Any feature that ships an Anthropic/AI key to the client.

## 7. Success metrics

Chosen to reward the anti-shame, retention-through-the-slip thesis — never raw engagement at a vulnerable user's expense.

- **Retention through a slip:** % of users who log a relapse autopsy and are still active 7 / 30 days later. This is the core thesis — the moment other apps lose the user is the moment this one deepens.
- **Urge-friction engagement:** urge-moment friction sessions started, and the share that end in a redirect rather than the behavior (self-reported / inferred).
- **Danger-map formation:** % of users who accumulate enough autopsies for a meaningful danger map (≥ N events).
- **Awareness reps growth:** the no-reset metric trending up per active user (proof the metric feels rewarding rather than punishing).
- **Multi-vertical adoption (post-fast-follow):** users who activate a second vertical from one engine.
- **Duty-of-care reach (guardrail metric, not a KPI to grow):** crisis-resource entry points are present and reachable on 100% of core screens. Measured for presence, never optimized for clicks.

## 8. Risks → mitigations

| Risk | Severity | Mitigation |
|------|----------|-----------|
| **Low moat / commoditized — especially porn** (blockers are everywhere) | High | Compete on **emotional + data depth** (autopsy → danger map) and the **cross-vertical engine**, never on blocking. The blocker is table stakes; the data loop and the engine are the defensible product. |
| **Vulnerable-user duty of care — especially gambling** (financial ruin, self-harm) | High | Duty of care is a HARD RULE: always-reachable crisis + financial-harm resources, gambling-specific signposting, never optimize the vulnerable for engagement. |
| **Old-model aesthetic creep** (a chip sneaks in, a "higher power" reframe, a shame nudge, a days-clean counter) | High | Enforced as INVARIANTS + a banned-words list (`DESIGN.md`). Copy is reviewed as part of every diff. |
| **Anonymity vs. useful longitudinal data** | Medium | Identity-light by design: local-first, no real name; danger map derived on-device; any proxy call carries no identifying payload. |
| **Churn at the slip** (the classic failure of quit apps) | Medium | The no-reset metric + no-shame autopsy are explicitly built so a slip *keeps* the user rather than triggering delete. |
| **Platform blocking APIs are restrictive / inconsistent** | Medium | Blocking/interruption lives behind an abstraction; MVP ships friction that works without deep OS integration, with real integration as fast-follow. |

## 9. Open questions

- **Launch vertical:** porn vs. doomscrolling as the wedge — which has the better free-community distribution and the cleaner "nothing exists" story?
- **Urge-friction depth vs. dismissibility:** how much friction is enough to matter without users disabling it? Where's the calibration line, and is it per-vertical?
- **Danger-map threshold:** minimum number of autopsy events before the map is shown as "real" rather than premature?
- **Gambling duty-of-care specifics:** which financial-harm and problem-gambling resources per region, and how do we localize them responsibly?
- **AI in the loop:** does proxy-based AI reflection add enough over the local autopsy to justify any network dependency — and can it stay strictly non-identifying?
- **Awareness-metric design:** what exactly counts as a "rep," and how do we keep it feeling meaningful (not a hollow number that only goes up)?
- **Monetization line:** what stays free forever (friction + basic autopsy + crisis resources) vs. behind subscription (full danger map, prevention, extra verticals)?

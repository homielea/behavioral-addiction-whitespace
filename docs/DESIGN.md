# DESIGN — Behavioral-Addiction Whitespace

**Design thesis: boring is the goal.** This is a tool, not a movement. It should feel like a calm, competent instrument — closer to a well-made utility or a health-record app than to a wellness brand. No hype, no gamified dopamine, no motivational-poster energy, no shame. The user is embarrassed and private; the design's job is to be matter-of-fact, unembarrassing, and trustworthy, so using it costs them no ego.

## Visual system

### Principles

- **Matter-of-fact, non-preachy.** State facts, offer actions. Never lecture, cheerlead, or moralize.
- **Boring on purpose.** Restraint is the aesthetic. Nothing celebratory around slips; nothing punitive either. Neutral.
- **Calm under pressure.** The urge-moment and autopsy screens are the highest-stress moments — those must be the calmest, least busy screens in the app.
- **Data, quietly.** The danger map and awareness metric are informational, not scoreboard-y. Present insight, not a game.
- **Private by feel.** Nothing that looks like a social feed, a profile card, or something you'd be caught with. No confetti, no badges, no medals.

### Tokens (indicative — implement in `src/theme/`)

- **Color:** a muted, low-saturation neutral palette (soft off-white / warm gray surfaces, ink-gray text). One restrained accent for primary actions. **No red-as-failure** on slip screens — slips are data, so keep them neutral. Reserve any warning color strictly for genuine duty-of-care / crisis affordances so they read as "help," not "you failed."
- **Type:** a plain, legible system-adjacent sans. Comfortable body size; generous line-height. No decorative display faces, no italic flourishes.
- **Space:** generous whitespace, especially on urge + autopsy screens. One clear action per screen where possible.
- **Motion:** minimal and functional. The urge-moment *pause* uses a slow, steady timer (real friction), not a playful animation. No celebratory motion anywhere.
- **Dark mode:** supported; same calm, low-contrast-stress feel.

## Components

- **UrgeInterstitial** — the friction screen. Full-attention, single-focus: the current `FrictionStep` prompt, a steady pause timer for the pause step, one forward affordance (disabled until the step's `minDurationMs` elapses for non-skippable steps), and an always-present, unobtrusive **Get help** entry point.
- **AutopsyStep** — one of the 3 debrief steps (trigger / feeling / note). Big touch targets, chip-style options from `VerticalConfig`, optional free text. Neutral tone; no evaluation of the answer.
- **SlipLogButton** — the "I slipped — log it" entry. Low-friction, no confirmation gauntlet, no red, no frown. It should feel *safe* to tap.
- **AwarenessMeter** — shows the no-reset reps and counts. A quiet number/label that only goes up. No streak flames, no reset visuals, no "days" framing.
- **DangerMapView** — ranked triggers + risky-time buckets as calm lists/simple bars. Informational. Shows a gentle "not enough data yet" state below the meaningful threshold rather than a fake map.
- **CrisisResourceSheet** — the duty-of-care surface. Reachable from every screen (persistent **Get help** affordance) and specifically embedded in the urge and autopsy flows. Direct `tel:` / `sms:` / `https:` actions. For gambling, includes financial-harm resources. Always free, never gated.
- **VerticalPicker** — pick-your-behavior. Neutral labels from `VerticalConfig`. No judgment in how behaviors are described.

## Voice & copy rules

- **Matter-of-fact.** "Log what happened." not "Be brave and confess your slip."
- **Non-judgmental about slips.** A slip is *intel*, not *failure*. Copy around logging a slip is neutral-to-supportive, never disappointed.
- **No cheerleading.** Don't celebrate the user or hype progress. State it plainly. Awareness reps went up: say so, quietly.
- **No moralizing / no dogma.** No "should," no willpower sermons, no spiritual framing. Give the user a fact and a next action.
- **Plain and short.** Prefer the shortest clear sentence. Boring is the goal in words, too.
- **Crisis copy is direct and calm.** In duty-of-care surfaces, be clear, unhurried, and non-alarmist while making help one tap away.

### BANNED words & concepts (never ship in copy or UI)

Do not use any of these, or synonyms/metaphors that smuggle the same concept:

- **"chip" / "token" / "medallion" / "coin"** — no sobriety-chip metaphor.
- **"higher power" / "surrender" / "powerless" / "prayer" / "spiritual awakening"** — no faith-based / 12-step framing.
- **"shame" / "shameful" / "guilty" / "disappointed" / "failure" / "failed" / "relapser"** as labels aimed at the user — slips are data, not moral verdicts.
- **"days clean" / "days sober" / "streak" / "clean streak" / "back to day 1" / "reset"** — there is no reset; never imply one.
- **"confess" / "confession" / "meeting" / "sponsor" / "fellowship" / "share with the group"** — no public-confession / community mechanic.
- **Hype/gamification words aimed at the behavior:** "crush it," "win," "champion," "badge earned," "level up," "streak saved."

Preferred replacements: use **"log"** (not confess), **"awareness reps" / "reps"** (not streak/chips), **"slip" / "what happened"** (not failure/relapse-as-verdict), **"trigger" / "risky time" / "danger map"** (data language), **"get help"** (duty of care). Describe progress as accumulating **awareness**, never as a streak preserved or a chip earned.

Copy is reviewed as part of every diff. A banned word in shipped copy fails the ticket (see `AGENTS.md`).

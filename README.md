# Behavioral-Addiction Whitespace

**A "boring is the goal" recovery app for the behavioral addictions nobody treats — porn, doomscrolling, gambling, vaping. Anonymous, secular, no chips and no higher power: just friction at the urge moment plus a relapse-autopsy data loop.**

---

## Insight / the wedge

Alcohol and drugs have a century of treatment infrastructure — meetings, sponsors, a shared vocabulary. The **behavioral** addictions exploding right now — porn, scrolling, gambling, vaping — have almost none. Demand is loud and supply is thin (verified: gambling-help search ~180k/mo, porn-help ~30.7k/mo).

And the incumbent recovery model actively **repels** the people who need it most. Public meetings, sobriety chips, a "higher power," and confession-in-a-circle are built for a generation and a worldview that this user does not share. The target user is **young, private, secular, and embarrassed**. Ask them to stand up in a room and they delete the app.

The opening is not "a better blocker." Blockers are commoditized. The opening is the **modern recovery primitive** for behavioral addiction: recovery stripped of religiosity and public confession, rebuilt around two things that actually move the needle — **real-time friction at the urge moment** and a **relapse-autopsy data loop** that turns every slip into intelligence instead of shame.

**The through-line for every decision in this app: friction + data, no dogma.**

## Positioning

- **Not** a willpower app with no depth. **Not** a clinical 12-step program that doesn't fit a secular user. **Not** a social/accountability network that demands you expose yourself.
- It is the **default modern primitive** for a behavioral addiction with no established program — the thing a private, secular person reaches for when they want to quit and there is nothing built for them.
- Closest mental model: a **flight recorder + a circuit breaker** for a compulsion. The circuit breaker (friction) buys you the moment; the flight recorder (autopsy → danger map) tells you why the moment happened and where the next one is coming from.

## Target user

People hooked on a behavior they're **too embarrassed to discuss** and that has **no established program**: compulsive porn / scrolling / gambling / vaping users. Mostly younger, privacy-obsessed, secular, and allergic to the meeting-and-chips aesthetic. They want to change quietly, on their own terms, without telling anyone or joining anything.

**Anti-persona:** someone who wants a community, a sponsor, public accountability, or a faith-based program. That user is well-served by existing 12-step infrastructure — this app is deliberately not for them.

## MVP (single-vertical, expandable engine)

Ship **one vertical end-to-end** (recommended launch vertical: **porn** or **doomscrolling** — highest volume, most acute "no good tool exists" pain), built on a **vertical-agnostic engine** so a second and third behavior are configuration, not a rewrite.

1. **Pick your behavior** — single vertical at launch, chosen from a `Vertical` enum the engine is built around.
2. **Urge-moment friction / interruption** — the signature mechanic: a deliberate speed bump the moment a craving hits (a timed pause, a reframe, a redirect), plus platform-appropriate blocking/interruption hooks.
3. **Relapse autopsy → danger map** — after a slip, a fast, shame-free debrief (trigger / underlying feeling / optional note) that aggregates into a personal map of top triggers and risky times, which then feeds prevention.
4. **Anonymous, identity-light progress** — no real name, ever. A local-first, anonymous profile.
5. **No-reset awareness metric** — a "reps / awareness" score that **only goes up**. Slips count as data, not as a streak you shattered — so the user stays instead of churning at the exact moment they need the app most.

## Monetization

- **Subscription** (primary): the recovery loop, the full danger map, and prevention nudges behind a subscription.
- **Multi-vertical expansion**: one engine, many behaviors. A user who quits vaping and later fights scrolling is a second vertical unlock, not a second app. Cross-vertical is the long-term LTV and moat story.

## Go-to-market

- **Wedge vertical:** launch on the single highest-pain, highest-volume behavior and own the "there was finally a tool for this" moment.
- **Channels:** privacy-first, no-login-required framing in the exact communities that already discuss these behaviors anonymously (relevant subreddits, quit-forums, secular-recovery spaces). The pitch is "anonymous, no meetings, no higher power, just data."
- **Loop:** free to feel the urge-moment friction and log one autopsy → subscription for the full danger map, prevention nudges, and additional verticals.

## Risks (top)

| Risk | Mitigation |
|---|---|
| Low moat / commoditized, especially porn (blockers are everywhere) | Differentiate on **emotional + data depth** (autopsy → danger map) and the **cross-vertical engine**, never on blocking alone. The blocker is table stakes; the data loop is the product. |
| Vulnerable-user duty of care — **especially gambling** (financial ruin, self-harm risk) | **Duty of care is a HARD RULE.** Always-reachable crisis resources; gambling-specific financial-harm and self-harm signposting; never optimize a vulnerable user for engagement. See `AGENTS.md`. |
| The old-model aesthetic creeps back in (a chip, a "higher power" reframe, a shame nudge) | Secular, anonymous, no-shame framing enforced as **INVARIANTS** with a banned-words list (see `AGENTS.md`, `docs/DESIGN.md`). |
| Anonymity vs. useful data | Identity-light by design — local-first, no real name; any cloud/AI runs through a proxy with no identifying payload. |

## Tech stack

- **Client:** Expo SDK 56, React Native, TypeScript, expo-router, Zustand, AsyncStorage. **Local-first and anonymous** by default.
- **Blocking / interruption layer:** platform-appropriate hooks (iOS Screen Time / Family Controls-style APIs and Shortcuts; Android accessibility/usage + overlay patterns). Documented per platform in `docs/ARCHITECTURE.md` — treated as an abstraction so the engine doesn't depend on any one OS mechanism.
- **Engine:** a single-vertical MVP built on an **expandable multi-vertical engine** — the `Vertical` enum and vertical-config types are first-class from day one (see `docs/ARCHITECTURE.md` data model).
- **AI / backend (if any):** **Anthropic Claude via a backend proxy — API keys never live in the client**, and no identifying user data is sent. The MVP is local-first; AI is optional and additive.

## Run instructions

```bash
# install
npm install

# typecheck (must pass clean — see AGENTS.md)
npx tsc --noEmit

# run
npx expo start
# press i (iOS simulator), a (Android), or scan the QR with Expo Go
```

The core loop (pick behavior → urge friction → autopsy → danger map → awareness metric) is **local-first and works with no network**. Any AI-assisted feature requires the backend proxy to be running and reachable (proxy URL via env; the client holds **no** Anthropic key). See `docs/ARCHITECTURE.md`.

## Documentation map

- `AGENTS.md` — build-agent instructions and HARD RULES / INVARIANTS (read first).
- `docs/PRD.md` — problem, users, non-negotiable principles, scope, metrics, risks.
- `docs/ARCHITECTURE.md` — stack, folder structure, TypeScript data model, state contract, agent conventions.
- `docs/DESIGN.md` — visual system, components, voice & banned words.
- `docs/BACKLOG.md` — ordered tickets and definition-of-done.
- `docs/specs/*.md` — one spec per MVP feature.

## End-to-end verification

The browser journey that verified this app during development is committed,
not ephemeral. With the app running on web:

```bash
npx expo start --web --port 8099   # terminal 1
npm run e2e                          # terminal 2
```

`e2e/verify.mjs` drives the full first-run journey in a real browser and
asserts the product's promises, not just that screens render. `PORT`
overrides the port; `PW_CHROMIUM` points at a chromium binary when
playwright's own download isn't available.

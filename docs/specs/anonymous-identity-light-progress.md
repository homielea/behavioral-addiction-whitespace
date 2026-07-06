# Spec — Anonymous, Identity-Light Progress

**Ties to:** T-101 (anon profile), T-106/T-107 (progress surfaces).
**INVARIANTS touched:** anonymous / identity-light — no real name, ever; duty of care; no-reset metric.

## User story

As an embarrassed, privacy-obsessed user, I want to use the whole app without giving a name, email, or account — and see my own progress privately — so nothing I do here can be linked to me or seen by anyone.

## Why it matters

Anonymity is the price of entry for this user. The incumbent model asks them to expose themselves; this app must ask for nothing. Identity-light is not a setting — it's structural: there is no real-name field to collect, anywhere, ever, and nothing identifying leaves the device.

## Flow

1. **First run:** `profileStore.initAnon()` generates an opaque local `anonId` and sets `createdAt`. **No name/email/handle prompt** — the user goes straight to picking a behavior.
2. The `anonId` is used only for local persistence; it is never displayed as an identity and never sent as identity to any backend.
3. **Progress** (`progress.tsx`): shows the user's own `AwarenessMetric` (reps + urges/autopsies logged) and danger-map insight — private, on-device, no identity attached.
4. **Home** (`index.tsx`): resumes into the active vertical; no profile card, no name, no social surface.
5. Any optional AI call (fast-follow) goes through the proxy with **no identifying payload**.
6. **Get help** reachable from progress and home.

## Acceptance-criteria checklist

- [ ] The app is fully usable with **zero identity input** — no name, email, phone, or handle collected at any point.
- [ ] `AnonProfile` has **no** real-name / email / handle fields (only `anonId`, `activeVertical`, `createdAt`).
- [ ] `anonId` is opaque, generated locally, and never transmitted as identity.
- [ ] Progress is private and on-device; no social/feed/profile-card surface; no identity shown.
- [ ] Any network/AI call carries no identifying payload; core loop works offline with no account.
- [ ] Crisis resources reachable from home and progress.
- [ ] Copy matter-of-fact, no banned words.
- [ ] `npx tsc --noEmit` clean.

## Notes for later

- If cross-device sync is ever added, it must preserve anonymity (e.g., a user-held passphrase / local key export), never a real-name account.
- Export/delete-my-data affordance (all local) for user trust.
- Multi-vertical progress view once `activeVertical` becomes multiple.

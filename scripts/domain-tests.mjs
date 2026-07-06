// npm test — compiles the pure engine with tsc and runs node assertions.

import { execSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const out = mkdtempSync(join(tmpdir(), 'quiet-engine-'));
execSync(
  `npx tsc src/engine/*.ts src/types.ts --ignoreConfig --outDir ${out} --module commonjs --target es2020 --moduleResolution bundler --skipLibCheck`,
  { stdio: 'inherit' }
);

const { awarenessMetric } = await import(join(out, 'engine/awareness.js'));
const { deriveDangerMap } = await import(join(out, 'engine/dangerMap.js'));
const { buildInterruptionFlow, urgeReps, PAUSE_MS } = await import(join(out, 'engine/friction.js'));
const { VERTICALS } = await import(join(out, 'engine/verticals.js'));
const { Vertical } = await import(join(out, 'types.js'));

const urge = (vertical, at, outcome = 'redirected', steps = ['pause', 'reframe', 'redirect']) => ({
  id: at,
  type: 'urge',
  vertical,
  at,
  frictionCompleted: steps,
  outcome,
  repsAwarded: urgeReps(steps, outcome),
});
const autopsy = (vertical, at, trigger) => ({
  id: `a-${at}`,
  type: 'autopsy',
  vertical,
  at,
  trigger,
  feeling: 'restless',
  repsAwarded: 2,
});

// MONOTONICITY: appending anything — including a slip — only raises reps.
const log = [];
let prev = 0;
const appendAndCheck = (e) => {
  log.push(e);
  const m = awarenessMetric(log, Vertical.Doomscrolling);
  assert.ok(m.reps >= prev, `reps went down: ${prev} -> ${m.reps}`);
  prev = m.reps;
};
appendAndCheck(urge(Vertical.Doomscrolling, '2026-07-01T23:10:00Z'));
appendAndCheck(autopsy(Vertical.Doomscrolling, '2026-07-02T23:30:00Z', 'in bed')); // slip RAISES it
appendAndCheck(urge(Vertical.Doomscrolling, '2026-07-03T08:00:00Z', 'slipped', ['pause']));
const m = awarenessMetric(log, Vertical.Doomscrolling);
assert.equal(m.urgesLogged, 2);
assert.equal(m.autopsiesLogged, 1);
assert.ok(m.reps > 0);

// urgeReps is never negative, even with nothing completed and a slip
assert.ok(urgeReps([], 'slipped') >= 1);

// Danger map: derived, ranked, threshold-gated
const few = deriveDangerMap(log.slice(0, 2), Vertical.Doomscrolling);
assert.equal(few.isMeaningful, false);
log.push(autopsy(Vertical.Doomscrolling, '2026-07-04T23:40:00Z', 'in bed'));
log.push(autopsy(Vertical.Doomscrolling, '2026-07-05T23:20:00Z', 'woke up'));
const map = deriveDangerMap(log, Vertical.Doomscrolling);
assert.equal(map.isMeaningful, true);
assert.equal(map.topTriggers[0].trigger, 'in bed');
assert.equal(map.topTriggers[0].count, 2);
assert.equal(map.riskyTimes[0].hour, 23);

// Engine is vertical-agnostic: flows come from config for EVERY vertical
for (const v of Object.values(Vertical)) {
  const flow = buildInterruptionFlow(v);
  assert.equal(flow.steps[0].id, 'pause');
  assert.equal(flow.steps[0].skippable, false, 'pause is non-skippable');
  assert.ok(flow.steps[0].minDurationMs >= PAUSE_MS);
  assert.equal(flow.steps[0].prompt, VERTICALS[v].frictionPrompt, 'copy comes from config');
}

// Duty of care: gambling carries financial-harm resources; all carry self-harm
assert.ok(
  VERTICALS[Vertical.Gambling].crisisResources.some((r) => r.category === 'financial_harm'),
  'gambling has financial-harm signposting'
);
assert.equal(VERTICALS[Vertical.Gambling].requiresFinancialHarmSignposting, true);
for (const v of Object.values(Vertical)) {
  assert.ok(
    VERTICALS[v].crisisResources.some((r) => r.category === 'self_harm'),
    `${v} has self-harm resources`
  );
}

// Anonymity is structural: the profile type carries no name/email/handle
const typesSrc = (await import('node:fs')).readFileSync('src/types.ts', 'utf8');
const profileBlock = typesSrc.slice(typesSrc.indexOf('interface AnonProfile'), typesSrc.indexOf('// ---------- Urge'));
for (const banned of ['name:', 'email:', 'handle:', 'phone:']) {
  assert.ok(!profileBlock.includes(banned), `AnonProfile must not carry ${banned}`);
}

console.log('DOMAIN TESTS OK');

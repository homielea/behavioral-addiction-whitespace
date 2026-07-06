import { FrictionStep, InterruptionFlow, Vertical } from '../types';
import { verticalConfig } from './verticals';

// Builds the InterruptionFlow for a vertical. The pause is real friction:
// non-skippable, with a minimum duration the UI must enforce. Engine code is
// vertical-agnostic — all copy comes from config.

export const PAUSE_MS = 8000;

export function buildInterruptionFlow(vertical: Vertical): InterruptionFlow {
  const config = verticalConfig(vertical);
  const steps: FrictionStep[] = [
    {
      id: 'pause',
      minDurationMs: PAUSE_MS,
      prompt: config.frictionPrompt,
      skippable: false,
    },
    {
      id: 'reframe',
      minDurationMs: 0,
      prompt: 'Name what is actually happening: an urge arrived. You noticed it. That noticing is the rep.',
      skippable: true,
    },
    {
      id: 'redirect',
      minDurationMs: 0,
      prompt: 'Pick one concrete thing for the next ten minutes: water, a walk to the window, one small task. Boring works — boring is the goal.',
      skippable: true,
    },
  ];
  return { vertical, steps };
}

/** Reps for engaging the urge moment. Never negative, whatever the outcome —
 *  showing up to the moment is the work. */
export function urgeReps(frictionCompleted: string[], outcome: string): number {
  const base = 1; // arriving at the moment counts
  const steps = frictionCompleted.length; // each completed step adds one
  const redirected = outcome === 'redirected' ? 1 : 0;
  return base + steps + redirected;
}

export const AUTOPSY_REPS = 2; // a logged slip is high-value data

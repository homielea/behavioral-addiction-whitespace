import { AwarenessMetric, BehaviorEvent, Vertical } from '../types';

// The no-reset awareness metric: a pure reduce over the append-only event
// log. Because every event's repsAwarded is clamped >= 0 and the log is
// append-only, reps is provably monotonic — nothing in this codebase can
// make it go down.

export function awarenessMetric(events: BehaviorEvent[], vertical: Vertical): AwarenessMetric {
  let reps = 0;
  let urgesLogged = 0;
  let autopsiesLogged = 0;
  for (const e of events) {
    if (e.vertical !== vertical) continue;
    reps += Math.max(0, e.repsAwarded);
    if (e.type === 'urge') urgesLogged += 1;
    else autopsiesLogged += 1;
  }
  return { vertical, reps, urgesLogged, autopsiesLogged };
}

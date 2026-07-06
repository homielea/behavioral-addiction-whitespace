import { BehaviorEvent, DangerMap, Vertical } from '../types';

// Derived, never a source of truth. Recomputed from the append-only log.

const MEANINGFUL_THRESHOLD = 3;

export function deriveDangerMap(events: BehaviorEvent[], vertical: Vertical): DangerMap {
  const relevant = events.filter((e) => e.vertical === vertical);

  const triggerCounts = new Map<string, number>();
  for (const e of relevant) {
    if (e.type !== 'autopsy') continue;
    triggerCounts.set(e.trigger, (triggerCounts.get(e.trigger) ?? 0) + 1);
  }

  const hourCounts = new Map<number, number>();
  for (const e of relevant) {
    const hour = new Date(e.at).getHours();
    hourCounts.set(hour, (hourCounts.get(hour) ?? 0) + 1);
  }

  return {
    vertical,
    topTriggers: [...triggerCounts.entries()]
      .map(([trigger, count]) => ({ trigger, count }))
      .sort((a, b) => b.count - a.count),
    riskyTimes: [...hourCounts.entries()]
      .map(([hour, count]) => ({ hour, count }))
      .sort((a, b) => b.count - a.count),
    isMeaningful: relevant.length >= MEANINGFUL_THRESHOLD,
    eventsAnalyzed: relevant.length,
  };
}

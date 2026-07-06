import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  AnonProfile,
  BehaviorEvent,
  FrictionStepId,
  RelapseAutopsyEvent,
  UrgeEvent,
  UrgeOutcome,
  Vertical,
} from '../types';
import { AUTOPSY_REPS, urgeReps } from '../engine/friction';

// profileStore: the anonymous, identity-light profile. There is no field
// for a name, email, or handle — anonymity is structural, not a setting.
// eventsStore: the append-only BehaviorEvent[]. No update/delete exists.

function anonId(): string {
  return `anon-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface ProfileState {
  profile: AnonProfile | null;
  hydrated: boolean;
  initAnon: (vertical: Vertical) => void;
  setActiveVertical: (vertical: Vertical) => void;
  setHydrated: () => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      hydrated: false,
      initAnon: (vertical) =>
        set({
          profile: {
            anonId: anonId(),
            activeVertical: vertical,
            createdAt: new Date().toISOString(),
          },
        }),
      setActiveVertical: (vertical) =>
        set((s) => (s.profile ? { profile: { ...s.profile, activeVertical: vertical } } : s)),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'quiet-engine-profile-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ profile }) => ({ profile }),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    }
  )
);

interface EventsState {
  events: BehaviorEvent[];
  appendUrge: (input: {
    vertical: Vertical;
    frictionCompleted: FrictionStepId[];
    outcome: UrgeOutcome;
  }) => UrgeEvent;
  appendAutopsy: (input: {
    vertical: Vertical;
    trigger: string;
    feeling: string;
    note?: string;
  }) => RelapseAutopsyEvent;
}

export const useEventsStore = create<EventsState>()(
  persist(
    (set) => ({
      events: [],

      appendUrge: (input) => {
        const event: UrgeEvent = {
          id: newId(),
          type: 'urge',
          vertical: input.vertical,
          at: new Date().toISOString(),
          frictionCompleted: input.frictionCompleted,
          outcome: input.outcome,
          repsAwarded: urgeReps(input.frictionCompleted, input.outcome),
        };
        set((s) => ({ events: [...s.events, event] }));
        return event;
      },

      appendAutopsy: (input) => {
        const event: RelapseAutopsyEvent = {
          id: newId(),
          type: 'autopsy',
          vertical: input.vertical,
          at: new Date().toISOString(),
          trigger: input.trigger,
          feeling: input.feeling,
          note: input.note?.trim() || undefined,
          repsAwarded: AUTOPSY_REPS,
        };
        set((s) => ({ events: [...s.events, event] }));
        return event;
      },
    }),
    {
      name: 'quiet-engine-events-v1',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

// Web-only hook for end-to-end tests (seeding through the store API only).
if (typeof window !== 'undefined') {
  (globalThis as unknown as Record<string, unknown>).__quietEngineStores = {
    useProfileStore,
    useEventsStore,
  };
}

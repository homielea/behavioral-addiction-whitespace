// src/types.ts — SINGLE source of truth for the data model, per
// docs/ARCHITECTURE.md. Reuse, don't fork.

// ---------- Verticals (the expandable engine's backbone) ----------

/** The behaviors the engine can be configured for. MVP ships ONE active;
 *  the enum and config are multi-vertical from day one. */
export enum Vertical {
  Porn = 'porn',
  Doomscrolling = 'doomscrolling',
  Gambling = 'gambling',
  Vaping = 'vaping',
}

/** Per-vertical configuration. Adding a behavior = adding one of these,
 *  NOT changing engine logic. */
export interface VerticalConfig {
  id: Vertical;
  /** Neutral, non-preachy display label (see DESIGN banned words). */
  label: string;
  /** Vertical-specific trigger vocabulary offered in the autopsy. */
  triggerOptions: string[];
  /** Vertical-specific "underlying feeling" prompts (shared base + extras). */
  feelingOptions: string[];
  /** Copy for the urge-moment friction interstitial, per vertical. */
  frictionPrompt: string;
  /** Duty-of-care resources surfaced for this vertical. Gambling MUST
   *  include financial-harm resources in addition to the shared self-harm set. */
  crisisResources: CrisisResource[];
  /** Whether this vertical carries mandatory financial-harm signposting. */
  requiresFinancialHarmSignposting: boolean;
}

// ---------- Anonymous, identity-light profile ----------

/** NO real name, ever. Purely local, purely anonymous. */
export interface AnonProfile {
  /** Locally-generated opaque id. Never sent as identity, never linked. */
  anonId: string;
  /** The single active vertical in MVP; array-ready for multi-vertical. */
  activeVertical: Vertical;
  /** ISO timestamp of first use (local only). */
  createdAt: string;
  /** User-chosen, non-identifying display handle is NOT collected.
   *  Intentionally absent — do not add name/email/handle fields. */
}

// ---------- Urge events & friction ----------

export type UrgeOutcome = 'redirected' | 'slipped' | 'unknown';

/** Logged when the user hits the urge-moment friction. Append-only. */
export interface UrgeEvent {
  id: string;
  type: 'urge';
  vertical: Vertical;
  at: string; // ISO timestamp
  /** Which friction step(s) the user completed. */
  frictionCompleted: FrictionStepId[];
  outcome: UrgeOutcome;
  /** Awareness reps this event contributed (always >= 0; never negative). */
  repsAwarded: number;
}

export type FrictionStepId = 'pause' | 'reframe' | 'redirect';

export interface FrictionStep {
  id: FrictionStepId;
  /** Minimum time (ms) the step must occupy — real friction, not decoration. */
  minDurationMs: number;
  /** Copy shown; non-preachy. */
  prompt: string;
  /** Whether the step can be skipped. Default false for the pause. */
  skippable: boolean;
}

/** A configured interruption/friction flow for the active vertical. */
export interface InterruptionFlow {
  vertical: Vertical;
  steps: FrictionStep[];
}

// ---------- Relapse autopsy ----------

/** Logged after a slip: trigger, feeling, optional note. Append-only. */
export interface RelapseAutopsyEvent {
  id: string;
  type: 'autopsy';
  vertical: Vertical;
  at: string; // ISO timestamp
  trigger: string;
  feeling: string;
  note?: string;
  /** Awareness reps this event contributed (always >= 0; never negative). */
  repsAwarded: number;
}

export type BehaviorEvent = UrgeEvent | RelapseAutopsyEvent;

// ---------- Danger map (derived, never a source of truth) ----------

export interface TriggerRank {
  trigger: string;
  count: number;
}

export interface RiskyTimeBucket {
  /** 0-23 hour-of-day bucket. */
  hour: number;
  count: number;
}

/** Derived from the append-only BehaviorEvent[]. Recomputed, never stored
 *  as canonical truth. */
export interface DangerMap {
  vertical: Vertical;
  topTriggers: TriggerRank[];
  riskyTimes: RiskyTimeBucket[];
  /** Whether enough events exist to show the map as meaningful. */
  isMeaningful: boolean;
  eventsAnalyzed: number;
}

// ---------- No-reset awareness metric ----------

/** The primary progress metric. MONOTONIC: only ever increases.
 *  A slip NEVER resets it. There is no days-clean counter anywhere. */
export interface AwarenessMetric {
  vertical: Vertical;
  /** Total awareness reps. Invariant: reps(t2) >= reps(t1) for t2 > t1. */
  reps: number;
  /** Count of urge-moments engaged. */
  urgesLogged: number;
  /** Count of autopsies completed (slips are data, not failures). */
  autopsiesLogged: number;
}

// ---------- Duty of care ----------

export type CrisisCategory = 'self_harm' | 'financial_harm' | 'problem_behavior';

export interface CrisisResource {
  category: CrisisCategory;
  label: string;
  /** tel:, sms:, or https: — how to reach help immediately. */
  contact: string;
  region?: string; // for localization
}

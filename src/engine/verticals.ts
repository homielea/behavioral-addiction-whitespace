import { CrisisResource, Vertical, VerticalConfig } from '../types';

// The vertical registry. Adding a behavior is adding a config object here —
// engine logic never branches on a specific vertical.

const SHARED_SELF_HARM: CrisisResource[] = [
  {
    category: 'self_harm',
    label: '988 Suicide & Crisis Lifeline (US) — call or text 988',
    contact: 'tel:988',
    region: 'US',
  },
  {
    category: 'self_harm',
    label: 'Crisis Text Line — text HOME to 741741 (US)',
    contact: 'sms:741741',
    region: 'US',
  },
  {
    category: 'self_harm',
    label: 'Outside the US: findahelpline.com',
    contact: 'https://findahelpline.com',
  },
];

const BASE_FEELINGS = ['restless', 'numb', 'lonely', 'stressed', 'bored', 'tired', 'anxious'];

export const VERTICALS: Record<Vertical, VerticalConfig> = {
  [Vertical.Doomscrolling]: {
    id: Vertical.Doomscrolling,
    label: 'Doomscrolling',
    triggerOptions: ['in bed', 'woke up', 'waiting somewhere', 'after bad news', 'work avoidance', 'reflex — no reason'],
    feelingOptions: [...BASE_FEELINGS, 'dread', 'FOMO'],
    frictionPrompt: 'The feed will be identical in ten minutes. This pause is the only new thing on offer.',
    crisisResources: SHARED_SELF_HARM,
    requiresFinancialHarmSignposting: false,
  },
  [Vertical.Porn]: {
    id: Vertical.Porn,
    label: 'Porn',
    triggerOptions: ['home alone', 'late night', 'stress spike', 'insomnia', 'saw a cue', 'boredom'],
    feelingOptions: [...BASE_FEELINGS, 'ashamed of nothing in particular', 'wound up'],
    frictionPrompt: 'The urge is a wave — it peaks and it passes whether or not you act on it. Time it once and see.',
    crisisResources: SHARED_SELF_HARM,
    requiresFinancialHarmSignposting: false,
  },
  [Vertical.Gambling]: {
    id: Vertical.Gambling,
    label: 'Gambling',
    triggerOptions: ['payday', 'chasing a loss', 'promo / free bet offer', 'game on TV', 'alone with the phone', 'money stress'],
    feelingOptions: [...BASE_FEELINGS, 'the itch to win it back', 'invincible'],
    frictionPrompt: 'The book has already priced this moment in. Ten slow breaths cost nothing — that is the best line available right now.',
    crisisResources: [
      {
        category: 'problem_behavior',
        label: 'National Problem Gambling Helpline (US) — call or text 1-800-GAMBLER',
        contact: 'tel:18004262537',
        region: 'US',
      },
      {
        category: 'financial_harm',
        label: 'NFCC financial counseling (US) — nfcc.org',
        contact: 'https://www.nfcc.org',
        region: 'US',
      },
      {
        category: 'financial_harm',
        label: 'Self-exclusion & blocking tools — gamblingtherapy.org',
        contact: 'https://www.gamblingtherapy.org',
      },
      ...SHARED_SELF_HARM,
    ],
    requiresFinancialHarmSignposting: true,
  },
  [Vertical.Vaping]: {
    id: Vertical.Vaping,
    label: 'Vaping',
    triggerOptions: ['after coffee', 'break time', 'drinking', 'stress spike', 'seeing someone vape', 'hand wants something'],
    feelingOptions: [...BASE_FEELINGS, 'edgy', 'craving in the chest'],
    frictionPrompt: 'The craving crests in about three minutes with or without nicotine. This screen can outlast it.',
    crisisResources: SHARED_SELF_HARM,
    requiresFinancialHarmSignposting: false,
  },
};

export function verticalConfig(v: Vertical): VerticalConfig {
  return VERTICALS[v];
}

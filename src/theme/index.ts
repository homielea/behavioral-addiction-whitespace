// "Boring is the goal" — the anti-dopamine interface. Steady graphite, one
// desaturated steel accent, plain numbers. Nothing here sparkles, pulses,
// or celebrates; the calm IS the design.

import { TextStyle } from 'react-native';

export const colors = {
  bg: '#191B1E', // graphite
  panel: '#212428',
  border: '#33373D',
  text: '#E2E4E6',
  soft: '#8F959C',
  steel: '#6E8CA0', // the single, deliberately unexciting accent
  steelDeep: '#455B6B',
  help: '#9AA88F', // duty-of-care affordance — visible, calm
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { md: 10, lg: 14, pill: 999 } as const;

export const type: Record<'display' | 'title' | 'body' | 'caption' | 'odometer', TextStyle> = {
  display: { fontSize: 25, fontWeight: '700', lineHeight: 33 },
  title: { fontSize: 16, fontWeight: '600', lineHeight: 23 },
  body: { fontSize: 15, fontWeight: '400', lineHeight: 24 },
  caption: { fontSize: 12.5, fontWeight: '400', lineHeight: 18, letterSpacing: 0.2 },
  // the awareness odometer: big, flat, tabular — a utility meter, not a trophy
  odometer: { fontSize: 56, fontWeight: '300', fontVariant: ['tabular-nums'], letterSpacing: 2 },
};

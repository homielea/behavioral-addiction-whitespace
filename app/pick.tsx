import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Body, Caption, Screen } from '../src/components/ui';
import { VERTICALS } from '../src/engine/verticals';
import { useProfileStore } from '../src/state/stores';
import { colors, radius, spacing, type } from '../src/theme';
import { Vertical } from '../src/types';

// T-102 — pick your behavior. No account, no name, no email: choosing a
// behavior IS the entire setup. Anonymity is structural.

export default function Pick() {
  const profile = useProfileStore((s) => s.profile);
  const initAnon = useProfileStore((s) => s.initAnon);
  const setActiveVertical = useProfileStore((s) => s.setActiveVertical);

  const choose = (v: Vertical) => {
    if (profile) setActiveVertical(v);
    else initAnon(v);
    router.replace('/');
  };

  return (
    <Screen>
      <Text style={styles.eyebrow}>quiet engine</Text>
      <Text style={[type.display, styles.title]}>
        Pick the habit. Skip the confession.
      </Text>
      <Body soft style={styles.lead}>
        No account, no name, no group. Everything stays on this phone. You get two
        tools — a speed bump for the urge moment, and a log that turns slips into a
        map — and one number that only counts up.
      </Body>

      {Object.values(VERTICALS).map((v) => (
        <Pressable
          key={v.id}
          onPress={() => choose(v.id)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        >
          <Text style={[type.title, { color: colors.text }]}>{v.label}</Text>
          <Caption>
            {v.requiresFinancialHarmSignposting
              ? 'Includes money-harm support lines, always one tap away.'
              : 'Support lines stay one tap away throughout.'}
          </Caption>
        </Pressable>
      ))}
      <Caption style={styles.foot}>
        You can switch later. Nothing you log is tied to who you are.
      </Caption>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...type.caption,
    color: colors.steel,
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  title: { color: colors.text, marginBottom: spacing.sm },
  lead: { marginBottom: spacing.lg },
  card: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  pressed: { opacity: 0.85 },
  foot: { textAlign: 'center', marginTop: spacing.sm },
});

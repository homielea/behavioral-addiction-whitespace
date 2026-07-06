import * as Linking from 'expo-linking';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { Body, Button, Caption, Panel, Screen } from '../src/components/ui';
import { verticalConfig } from '../src/engine/verticals';
import { useProfileStore } from '../src/state/stores';
import { colors, spacing, type } from '../src/theme';
import { CrisisCategory, Vertical } from '../src/types';

// T-005 — duty of care. Reachable from every screen at any time, never
// gated. Gambling always carries financial-harm lines alongside the shared
// self-harm set.

const CATEGORY_LABELS: Record<CrisisCategory, string> = {
  self_harm: 'if it gets heavier than a habit',
  financial_harm: 'money harm — practical help now',
  problem_behavior: 'talk to someone who knows this exact thing',
};

export default function Help() {
  const profile = useProfileStore((s) => s.profile);
  const config = verticalConfig(profile?.activeVertical ?? Vertical.Doomscrolling);

  const grouped = new Map<CrisisCategory, typeof config.crisisResources>();
  for (const r of config.crisisResources) {
    const list = grouped.get(r.category);
    if (list) list.push(r);
    else grouped.set(r.category, [r]);
  }

  return (
    <Screen hideHelp>
      <Text style={[type.display, styles.h]}>Real people, right now.</Text>
      <Body soft style={styles.lead}>
        No login, no log entry, no questions from this app. These lines exist for
        exactly this moment, whatever this moment is.
      </Body>
      {[...grouped.entries()].map(([category, resources]) => (
        <React.Fragment key={category}>
          <Caption style={styles.section}>{CATEGORY_LABELS[category]}</Caption>
          {resources.map((r) => (
            <Panel key={r.label} style={styles.card}>
              <Body style={styles.label}>{r.label}</Body>
              <Button
                label="Open"
                kind="quiet"
                onPress={() => {
                  void Linking.openURL(r.contact).catch(() => undefined);
                }}
              />
            </Panel>
          ))}
        </React.Fragment>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { color: colors.text, marginBottom: spacing.sm },
  lead: { marginBottom: spacing.md },
  section: {
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    marginTop: spacing.sm,
  },
  card: { marginBottom: spacing.sm },
  label: { marginBottom: spacing.sm },
});

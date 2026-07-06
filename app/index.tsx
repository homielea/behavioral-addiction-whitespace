import { Redirect, router } from 'expo-router';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AwarenessMeter,
  Body,
  Button,
  Caption,
  Screen,
} from '../src/components/ui';
import { awarenessMetric } from '../src/engine/awareness';
import { verticalConfig } from '../src/engine/verticals';
import { useEventsStore, useProfileStore } from '../src/state/stores';
import { colors, spacing, type } from '../src/theme';

export default function Home() {
  const hydrated = useProfileStore((s) => s.hydrated);
  const profile = useProfileStore((s) => s.profile);
  const events = useEventsStore((s) => s.events);

  const metric = useMemo(
    () => (profile ? awarenessMetric(events, profile.activeVertical) : null),
    [events, profile]
  );

  if (!hydrated) return <Screen>{null}</Screen>;
  if (!profile) return <Redirect href="/pick" />;

  const config = verticalConfig(profile.activeVertical);

  return (
    <Screen>
      <Text style={styles.eyebrow}>{config.label.toLowerCase()} · anonymous · on this phone only</Text>
      <Text style={[type.display, styles.title]}>Boring is the goal.</Text>

      {metric && <AwarenessMeter metric={metric} />}

      <Button label="Urge — slow me down" onPress={() => router.push('/urge')} />
      <Caption style={styles.urgeNote}>
        Tap it the moment the pull starts. The speed bump is the tool.
      </Caption>

      <View style={styles.row}>
        <View style={styles.col}>
          <Button kind="quiet" label="I slipped — log it" onPress={() => router.push('/autopsy')} />
        </View>
        <View style={styles.col}>
          <Button kind="quiet" label="Danger map" onPress={() => router.push('/map')} />
        </View>
      </View>
      <Button kind="quiet" label="Switch behavior" onPress={() => router.push('/pick')} />
      <Body soft style={styles.foot}>
        A slip logged is data gained — the number above went up the last time you
        logged one, and it will again.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...type.caption,
    color: colors.soft,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  title: { color: colors.text, marginBottom: spacing.md },
  urgeNote: { textAlign: 'center', marginBottom: spacing.md },
  row: { flexDirection: 'row', gap: spacing.sm },
  col: { flex: 1 },
  foot: { textAlign: 'center', marginTop: spacing.md },
});

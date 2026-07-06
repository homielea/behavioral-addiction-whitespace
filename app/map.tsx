import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Body, Caption, Panel, Screen } from '../src/components/ui';
import { deriveDangerMap } from '../src/engine/dangerMap';
import { useEventsStore, useProfileStore } from '../src/state/stores';
import { colors, radius, spacing, type } from '../src/theme';

// T-105 — the danger map: derived from the append-only log, recomputed on
// every view. Data language only.

function hourLabel(h: number): string {
  const period = h < 12 ? 'am' : 'pm';
  const display = h % 12 === 0 ? 12 : h % 12;
  return `${display}${period}`;
}

export default function Map() {
  const profile = useProfileStore((s) => s.profile);
  const events = useEventsStore((s) => s.events);
  const map = useMemo(
    () => (profile ? deriveDangerMap(events, profile.activeVertical) : null),
    [events, profile]
  );

  if (!profile || !map) return <Screen>{null}</Screen>;

  if (!map.isMeaningful) {
    return (
      <Screen>
        <Text style={[type.display, styles.h]}>Not enough data yet — good.</Text>
        <Body soft>
          The map draws itself from urge moments and logged slips. A few more
          entries and your riskiest triggers and hours will rank themselves here.
          {map.eventsAnalyzed > 0
            ? ` ${map.eventsAnalyzed} logged so far.`
            : ''}
        </Body>
      </Screen>
    );
  }

  const maxTrigger = Math.max(1, ...map.topTriggers.map((t) => t.count));
  const maxHour = Math.max(1, ...map.riskyTimes.map((t) => t.count));

  return (
    <Screen>
      <Caption style={styles.count}>{map.eventsAnalyzed} events analyzed · derived fresh each time</Caption>

      {map.topTriggers.length > 0 && (
        <>
          <Caption style={styles.section}>top triggers</Caption>
          <Panel>
            {map.topTriggers.map((t) => (
              <View key={t.trigger} style={styles.row}>
                <Text style={[type.body, styles.rowLabel]}>{t.trigger}</Text>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(t.count / maxTrigger) * 100}%` }]} />
                </View>
                <Text style={[type.caption, styles.rowCount]}>{t.count}×</Text>
              </View>
            ))}
          </Panel>
        </>
      )}

      <Caption style={styles.section}>risky hours</Caption>
      <Panel>
        {map.riskyTimes.slice(0, 5).map((t) => (
          <View key={t.hour} style={styles.row}>
            <Text style={[type.body, styles.rowLabel]}>{hourLabel(t.hour)}</Text>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${(t.count / maxHour) * 100}%` }]} />
            </View>
            <Text style={[type.caption, styles.rowCount]}>{t.count}×</Text>
          </View>
        ))}
      </Panel>
      <Body soft style={styles.foot}>
        Knowing the terrain beats willpower. Put friction where the map says, not
        where the mood does.
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  h: { color: colors.text, marginBottom: spacing.sm },
  count: { marginBottom: spacing.md },
  section: {
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 5,
  },
  rowLabel: { color: colors.text, width: 130 },
  track: {
    flex: 1,
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.steelDeep },
  rowCount: { color: colors.soft, width: 32, textAlign: 'right' },
  foot: { marginTop: spacing.sm },
});

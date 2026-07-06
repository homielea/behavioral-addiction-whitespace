import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput } from 'react-native';
import { Body, Button, Caption, Panel, Screen } from '../src/components/ui';
import { verticalConfig } from '../src/engine/verticals';
import { useEventsStore, useProfileStore } from '../src/state/stores';
import { colors, radius, spacing, type } from '../src/theme';

// T-104 — the relapse autopsy: low-friction, matter-of-fact, three steps.
// A slip is high-value data; logging it raises the metric. Vocabulary comes
// from the vertical config.

export default function Autopsy() {
  const profile = useProfileStore((s) => s.profile);
  const appendAutopsy = useEventsStore((s) => s.appendAutopsy);

  const [trigger, setTrigger] = useState<string | null>(null);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);

  if (!profile) {
    return (
      <Screen>
        <Body soft>Pick a behavior first.</Body>
        <Button kind="quiet" label="Pick one" onPress={() => router.replace('/pick')} />
      </Screen>
    );
  }

  const config = verticalConfig(profile.activeVertical);

  if (saved) {
    return (
      <Screen>
        <Text style={[type.display, styles.h]}>Logged. Reps went up.</Text>
        <Body soft>
          That entry just made your danger map sharper. Nothing was lost — the
          record only accumulates.
        </Body>
        <Button label="See the danger map" onPress={() => router.replace('/map')} />
        <Button kind="quiet" label="Done" onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Body soft style={styles.lead}>
        Sixty seconds, three questions, zero sermons. This is data collection, not a
        verdict.
      </Body>

      <Caption style={styles.q}>what set it off?</Caption>
      <Panel style={styles.chipPanel}>
        {config.triggerOptions.map((t) => (
          <OptionTag key={t} label={t} selected={trigger === t} onPress={() => setTrigger(t)} />
        ))}
      </Panel>

      <Caption style={styles.q}>what was underneath it?</Caption>
      <Panel style={styles.chipPanel}>
        {config.feelingOptions.map((f) => (
          <OptionTag key={f} label={f} selected={feeling === f} onPress={() => setFeeling(f)} />
        ))}
      </Panel>

      <Caption style={styles.q}>anything worth remembering? (optional)</Caption>
      <TextInput
        style={styles.input}
        placeholder="One line is plenty."
        placeholderTextColor={colors.soft}
        value={note}
        onChangeText={setNote}
      />

      <Button
        label="Log it"
        disabled={!trigger || !feeling}
        onPress={() => {
          if (!trigger || !feeling) return;
          appendAutopsy({ vertical: profile.activeVertical, trigger, feeling, note });
          setSaved(true);
        }}
      />
    </Screen>
  );
}

function OptionTag({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[type.caption, { color: selected ? colors.bg : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  h: { color: colors.text, marginBottom: spacing.sm },
  lead: { marginBottom: spacing.md },
  q: {
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
  },
  chipPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingVertical: 8,
    paddingHorizontal: 13,
    backgroundColor: colors.bg,
  },
  chipSelected: { backgroundColor: colors.steel, borderColor: colors.steel },
  input: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.text,
    padding: spacing.md,
    fontSize: 15,
    marginBottom: spacing.md,
  },
});

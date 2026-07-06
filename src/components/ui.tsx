import { router } from 'expo-router';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, type } from '../theme';
import { AwarenessMetric } from '../types';

/** Duty-of-care affordance — on every screen, reachable at any moment. */
export function GetHelpButton() {
  return (
    <Pressable
      onPress={() => router.push('/help')}
      accessibilityRole="button"
      accessibilityLabel="Get help"
      style={({ pressed }) => [styles.help, pressed && styles.pressed]}
    >
      <Text style={[type.caption, styles.helpText]}>Get help</Text>
    </Pressable>
  );
}

export function Screen({ children, hideHelp }: { children: React.ReactNode; hideHelp?: boolean }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {!hideHelp && (
        <View style={styles.helpRow}>
          <GetHelpButton />
        </View>
      )}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Display({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[type.display, styles.display, style]}>{children}</Text>;
}

export function Body({ children, soft, style }: { children: React.ReactNode; soft?: boolean; style?: TextStyle }) {
  return (
    <Text style={[type.body, { color: soft ? colors.soft : colors.text }, style]}>{children}</Text>
  );
}

export function Caption({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[type.caption, { color: colors.soft }, style]}>{children}</Text>;
}

export function Panel({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled,
}: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'quiet';
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        kind === 'primary' ? styles.buttonPrimary : styles.buttonQuiet,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <Text style={[type.title, { color: kind === 'primary' ? colors.bg : colors.text }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** The awareness odometer: a plain utility meter that only counts up. */
export function AwarenessMeter({ metric }: { metric: AwarenessMetric }) {
  return (
    <Panel style={styles.meter}>
      <Text style={[type.odometer, styles.meterNumber]}>{metric.reps}</Text>
      <Caption style={styles.meterLabel}>
        awareness reps — this number does not go down
      </Caption>
      <Caption>
        {metric.urgesLogged} urge {metric.urgesLogged === 1 ? 'moment' : 'moments'} engaged ·{' '}
        {metric.autopsiesLogged} {metric.autopsiesLogged === 1 ? 'slip' : 'slips'} logged as data
      </Caption>
    </Panel>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  helpRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
  },
  scroll: { flex: 1 },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xl * 2,
    maxWidth: 560,
    width: '100%',
    alignSelf: 'center',
  },
  display: { color: colors.text, marginBottom: spacing.sm },
  panel: {
    backgroundColor: colors.panel,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  help: {
    borderWidth: 1,
    borderColor: colors.help,
    borderRadius: radius.pill,
    paddingVertical: 7,
    paddingHorizontal: 14,
  },
  helpText: { color: colors.help, fontWeight: '600' },
  button: {
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  buttonPrimary: { backgroundColor: colors.steel },
  buttonQuiet: { borderWidth: 1, borderColor: colors.border, backgroundColor: colors.panel },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  meter: { alignItems: 'center', paddingVertical: spacing.lg },
  meterNumber: { color: colors.text },
  meterLabel: { marginTop: spacing.xs, marginBottom: spacing.xs },
});

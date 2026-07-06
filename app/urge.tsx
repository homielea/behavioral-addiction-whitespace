import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Body, Button, Caption, GetHelpButton, Screen } from '../src/components/ui';
import { buildInterruptionFlow } from '../src/engine/friction';
import { useEventsStore, useProfileStore } from '../src/state/stores';
import { colors, spacing, type } from '../src/theme';
import { FrictionStepId, UrgeOutcome } from '../src/types';

// T-103 — the signature mechanic. The pause is REAL friction: the forward
// affordance stays disabled until the minimum duration elapses. Get help is
// visible at every step. Works fully offline.

export default function Urge() {
  const profile = useProfileStore((s) => s.profile);
  const appendUrge = useEventsStore((s) => s.appendUrge);

  const flow = useMemo(
    () => (profile ? buildInterruptionFlow(profile.activeVertical) : null),
    [profile]
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [remainingMs, setRemainingMs] = useState(flow?.steps[0]?.minDurationMs ?? 0);
  const completed = useRef<FrictionStepId[]>([]);

  const step = flow?.steps[stepIndex] ?? null;

  useEffect(() => {
    if (!step || step.minDurationMs <= 0) {
      setRemainingMs(0);
      return;
    }
    setRemainingMs(step.minDurationMs);
    const startedAt = Date.now();
    const interval = setInterval(() => {
      const left = step.minDurationMs - (Date.now() - startedAt);
      setRemainingMs(Math.max(0, left));
      if (left <= 0) clearInterval(interval);
    }, 250);
    return () => clearInterval(interval);
  }, [step]);

  if (!profile || !flow || !step) {
    return (
      <Screen>
        <Body soft>Pick a behavior first — the speed bump is built for it.</Body>
        <Button kind="quiet" label="Pick one" onPress={() => router.replace('/pick')} />
      </Screen>
    );
  }

  const advance = () => {
    completed.current = [...completed.current, step.id];
    if (stepIndex < flow.steps.length - 1) {
      setStepIndex(stepIndex + 1);
    }
  };

  const finish = (outcome: UrgeOutcome) => {
    appendUrge({
      vertical: profile.activeVertical,
      // choosing any exit completes the step the user is standing on
      frictionCompleted: [...completed.current, step.id],
      outcome,
    });
    router.replace('/');
  };

  const isLast = stepIndex === flow.steps.length - 1;
  const waiting = remainingMs > 0;

  return (
    <Screen hideHelp>
      <View style={styles.helpRow}>
        <Caption style={styles.stepLabel}>
          {step.id} · {stepIndex + 1} of {flow.steps.length}
        </Caption>
        <GetHelpButton />
      </View>

      <View style={styles.center}>
        <Text style={[type.display, styles.prompt]}>{step.prompt}</Text>
        {step.id === 'pause' && (
          <Text style={[type.odometer, styles.timer]}>
            {waiting ? Math.ceil(remainingMs / 1000) : '·'}
          </Text>
        )}
      </View>

      {!isLast ? (
        <Button
          label={waiting ? 'The pause is the point' : 'Continue'}
          disabled={waiting}
          onPress={advance}
        />
      ) : (
        <>
          <Button label="I'm going to do something else" onPress={() => finish('redirected')} />
          <Button kind="quiet" label="It's happening anyway — log it honestly" onPress={() => finish('slipped')} />
          <Button kind="quiet" label="Not sure yet" onPress={() => finish('unknown')} />
        </>
      )}
      <Caption style={styles.foot}>
        Every path off this screen adds reps — engaging the moment is the work.
      </Caption>
    </Screen>
  );
}

const styles = StyleSheet.create({
  helpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  stepLabel: { letterSpacing: 2, textTransform: 'uppercase' },
  center: { alignItems: 'center', paddingVertical: spacing.xl },
  prompt: { color: colors.text, textAlign: 'center', marginBottom: spacing.lg },
  timer: { color: colors.steel },
  foot: { textAlign: 'center', marginTop: spacing.sm },
});

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { colors } from '../src/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '600' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="pick" options={{ headerShown: false }} />
        <Stack.Screen name="urge" options={{ headerShown: false }} />
        <Stack.Screen name="autopsy" options={{ title: 'What happened' }} />
        <Stack.Screen name="map" options={{ title: 'Danger map' }} />
        <Stack.Screen name="help" options={{ title: 'Get help' }} />
      </Stack>
    </>
  );
}

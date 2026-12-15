import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../components/theme';
import { StoreProvider } from '../lib/store';

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text },
          contentStyle: { backgroundColor: colors.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="add" options={{ title: 'Add Food' }} />
        <Stack.Screen name="barcode" options={{ title: 'Scan Barcode', presentation: 'fullScreenModal' }} />
        <Stack.Screen name="label" options={{ title: 'Scan Label' }} />
        <Stack.Screen name="confirm" options={{ title: 'Review' }} />
        <Stack.Screen name="tdee" options={{ title: 'TDEE Calculator' }} />
      </Stack>
    </StoreProvider>
  );
}

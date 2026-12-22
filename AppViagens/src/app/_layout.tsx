import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="minhas-viagens" options={{ headerShown: false }} />
        <Stack.Screen name="nova-viagem" options={{ presentation: 'modal', headerShown: false, animation: 'slide_from_bottom' }} />
        <Stack.Screen
          name="visualizar-documento"
          options={{ presentation: 'modal', headerShown: false }}
        />
        <Stack.Screen name="viagem/[id]" options={{ headerShown: false }} />
      </Stack>
    </ThemeProvider>
  );
}

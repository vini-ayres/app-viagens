import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { Appearance, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { AnimatedSplashOverlay } from "@/components/animated-icon";

SplashScreen.preventAutoHideAsync();

// The visual identity is designed for the dark theme: never follow a light system setting.
// react-native-web (used for the server render when exporting the web build) has no setColorScheme.
if (typeof Appearance.setColorScheme === "function") {
  Appearance.setColorScheme("dark");
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <AnimatedSplashOverlay />
        <Stack>
          <Stack.Screen name="index" options={{ headerShown: false }} />
          <Stack.Screen
            name="minhas-viagens"
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="nova-viagem"
            options={{
              presentation: "modal",
              headerShown: false,
              animation: "slide_from_bottom",
            }}
          />
          <Stack.Screen
            name="visualizar-documento"
            options={{ presentation: "modal", headerShown: false }}
          />
          <Stack.Screen name="viagem/[id]" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

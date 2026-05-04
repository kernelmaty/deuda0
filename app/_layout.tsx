import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { PlanCeroProvider } from "../src/hooks/usePlanCero";
import { colors } from "../src/ui/theme";

export default function RootLayout() {
  return (
    <PlanCeroProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { color: colors.text, fontWeight: "800" },
          contentStyle: { backgroundColor: colors.background }
        }}
      >
        <Stack.Screen name="index" options={{ headerTitle: "Plan Cero" }} />
        <Stack.Screen name="onboarding" options={{ headerTitle: "Tu plan" }} />
        <Stack.Screen name="simulator" options={{ headerTitle: "Simulador" }} />
      </Stack>
    </PlanCeroProvider>
  );
}

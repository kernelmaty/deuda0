import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { PrimaryText } from "../components/PrimaryText";
import { ProgressBar } from "../components/ProgressBar";
import { SecondaryText } from "../components/SecondaryText";
import { generateDailyAction } from "../domain/financeEngine";
import { usePlanCero } from "../hooks/usePlanCero";
import { colors, spacing } from "../ui/theme";

export function HomeScreen() {
  const router = useRouter();
  const { debts, error, loading, offlineMode, planOutput } = usePlanCero();

  if (loading) {
    return (
      <View style={styles.center}>
        <SecondaryText>Preparando tu plan...</SecondaryText>
      </View>
    );
  }

  if (debts.length === 0) {
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        <View style={styles.header}>
          <Text style={styles.kicker}>PLAN CERO</Text>
          <PrimaryText>No tenes deudas activas</PrimaryText>
          <SecondaryText>Carga tus datos para recibir una accion concreta para hoy.</SecondaryText>
        </View>
        <PrimaryButton title="Crear mi plan" icon="arrow-forward" onPress={() => router.push("/onboarding")} />
      </ScrollView>
    );
  }

  if (!planOutput) {
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        <PrimaryText>Necesitamos generar tu plan</PrimaryText>
        <PrimaryButton title="Generar plan" icon="sparkles" onPress={() => router.push("/onboarding")} />
      </ScrollView>
    );
  }

  const actionText = planOutput.crisisMode
    ? "Modo crisis: hoy enfocate en cubrir lo minimo."
    : generateDailyAction(planOutput, debts);
  const warning = planOutput.warnings[0];

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Today you should</Text>
        <PrimaryText>{actionText}</PrimaryText>
      </View>

      <Card highlight>
        <View style={styles.row}>
          <Ionicons name="wallet-outline" size={24} color={colors.primary} />
          <View style={styles.fill}>
            <SecondaryText>Daily limit</SecondaryText>
            <Text style={styles.value}>You can spend {money(planOutput.dailyLimit)} today</Text>
          </View>
        </View>
      </Card>

      <Card>
        <SecondaryText>Progress</SecondaryText>
        <Text style={styles.progress}>Estas {planOutput.progress}% libre de deudas</Text>
        <ProgressBar progress={planOutput.progress} />
      </Card>

      {warning ? (
        <View style={styles.warning}>
          <Ionicons name="warning-outline" size={20} color={colors.warning} />
          <Text style={styles.warningText}>{warning}</Text>
        </View>
      ) : null}

      {offlineMode || error ? <SecondaryText tone="warning">{error ?? "Modo local activo."}</SecondaryText> : null}

      <View style={styles.actions}>
        <PrimaryButton title="Actualizar datos" icon="create-outline" onPress={() => router.push("/onboarding")} />
        <PrimaryButton title="Simular cambio" icon="options-outline" onPress={() => router.push("/simulator")} />
      </View>
    </ScrollView>
  );
}

function money(value: number): string {
  return `$${Math.round(value).toLocaleString("es-419")}`;
}

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.lg
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: spacing.lg
  },
  header: {
    gap: spacing.sm
  },
  kicker: {
    color: colors.primary,
    fontWeight: "900",
    letterSpacing: 0
  },
  row: {
    flexDirection: "row",
    gap: spacing.md,
    alignItems: "center"
  },
  fill: {
    flex: 1
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: "900",
    lineHeight: 29
  },
  progress: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900"
  },
  warning: {
    minHeight: 54,
    borderRadius: 8,
    backgroundColor: colors.cardSoft,
    flexDirection: "row",
    gap: spacing.sm,
    alignItems: "center",
    padding: spacing.md
  },
  warningText: {
    flex: 1,
    color: colors.warning,
    fontWeight: "900",
    lineHeight: 21
  },
  actions: {
    gap: spacing.md
  }
});

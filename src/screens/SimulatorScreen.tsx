import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { PrimaryText } from "../components/PrimaryText";
import { SecondaryText } from "../components/SecondaryText";
import { TextField } from "../components/TextField";
import { usePlanCero } from "../hooks/usePlanCero";
import { colors, spacing } from "../ui/theme";

export function SimulatorScreen() {
  const { planOutput, simulateChanges } = usePlanCero();
  const [extraPayment, setExtraPayment] = useState("20000");
  const [reducedExpenses, setReducedExpenses] = useState("15000");
  const simulated = simulateChanges(Number(extraPayment) || 0, Number(reducedExpenses) || 0);

  if (!planOutput || !simulated) {
    return (
      <ScrollView contentContainerStyle={styles.screen}>
        <PrimaryText>Create your plan first</PrimaryText>
      </ScrollView>
    );
  }

  const monthsSaved = Math.max(
    0,
    monthsBetween(new Date(), new Date(planOutput.plan.projectedDebtFreeDate)) -
      monthsBetween(new Date(), new Date(simulated.plan.projectedDebtFreeDate))
  );

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Simulator</Text>
        <PrimaryText>One change can move the date</PrimaryText>
      </View>

      <Card>
        <TextField label="Extra payment" keyboardType="numeric" value={extraPayment} onChangeText={setExtraPayment} />
        <TextField
          label="Reduce expenses"
          keyboardType="numeric"
          value={reducedExpenses}
          onChangeText={setReducedExpenses}
        />
      </Card>

      <Card highlight>
        <Text style={styles.result}>{monthsSaved} months faster</Text>
        <SecondaryText>New daily limit: {money(simulated.dailyLimit)}</SecondaryText>
        <SecondaryText>New debt-free date: {simulated.plan.projectedDebtFreeDate}</SecondaryText>
      </Card>
    </ScrollView>
  );
}

function monthsBetween(start: Date, end: Date): number {
  return Math.max(0, (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth());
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
  header: {
    gap: spacing.sm
  },
  kicker: {
    color: colors.primary,
    fontWeight: "900"
  },
  result: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "900"
  }
});

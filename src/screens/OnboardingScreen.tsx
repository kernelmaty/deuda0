import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../components/Card";
import { PrimaryButton } from "../components/PrimaryButton";
import { PrimaryText } from "../components/PrimaryText";
import { TextField } from "../components/TextField";
import { Debt, User } from "../domain/financeEngine";
import { usePlanCero } from "../hooks/usePlanCero";
import { colors, spacing } from "../ui/theme";

interface DebtForm {
  name: string;
  balance: string;
  interestRate: string;
  minimumPayment: string;
  dueDay: string;
}

const defaultDebtForm: DebtForm = {
  name: "Tarjeta Visa",
  balance: "125000",
  interestRate: "95",
  minimumPayment: "25000",
  dueDay: "10"
};

export function OnboardingScreen() {
  const router = useRouter();
  const { actions, debts, isSaving, user } = usePlanCero();
  const [monthlyIncome, setMonthlyIncome] = useState(String(user?.monthlyIncome || 580000));
  const [variableIncomeMin, setVariableIncomeMin] = useState(String(user?.variableIncomeMin || 470000));
  const [variableIncomeMax, setVariableIncomeMax] = useState(String(user?.variableIncomeMax || 680000));
  const [fixedExpenses, setFixedExpenses] = useState(String(user?.fixedExpenses || 340000));
  const [debtForms, setDebtForms] = useState<DebtForm[]>(
    debts.length > 0
      ? debts.map((debt) => ({
          name: debt.name,
          balance: String(debt.balance),
          interestRate: String(debt.interestRate),
          minimumPayment: String(debt.minimumPayment),
          dueDay: String(debt.dueDay)
        }))
      : [defaultDebtForm]
  );

  async function handleSave() {
    if (!user) return;

    const parsedDebts = debtForms.map(parseDebt).filter((debt): debt is Debt => Boolean(debt));
    const nextUser: User = {
      id: user.id,
      monthlyIncome: Number(monthlyIncome) || 0,
      variableIncomeMin: Number(variableIncomeMin) || 0,
      variableIncomeMax: Number(variableIncomeMax) || 0,
      fixedExpenses: Number(fixedExpenses) || 0
    };

    if (nextUser.monthlyIncome <= 0 || parsedDebts.length === 0) {
      Alert.alert("Faltan datos", "Carga ingreso mensual y al menos una deuda.");
      return;
    }

    await actions.updateUser(nextUser);
    for (const debt of parsedDebts) {
      await actions.addDebt(debt);
    }
    await actions.generatePlan();
    router.replace("/");
  }

  function updateDebt(index: number, field: keyof DebtForm, value: string) {
    setDebtForms((current) =>
      current.map((debt, debtIndex) => (debtIndex === index ? { ...debt, [field]: value } : debt))
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.kicker}>Onboarding</Text>
        <PrimaryText>Danos tus datos basicos</PrimaryText>
      </View>

      <Card>
        <TextField label="Monthly income" keyboardType="numeric" value={monthlyIncome} onChangeText={setMonthlyIncome} />
        <View style={styles.twoCols}>
          <TextField
            label="Variable min"
            keyboardType="numeric"
            value={variableIncomeMin}
            onChangeText={setVariableIncomeMin}
          />
          <TextField
            label="Variable max"
            keyboardType="numeric"
            value={variableIncomeMax}
            onChangeText={setVariableIncomeMax}
          />
        </View>
        <TextField label="Fixed expenses" keyboardType="numeric" value={fixedExpenses} onChangeText={setFixedExpenses} />
      </Card>

      {debtForms.map((debt, index) => (
        <Card key={`${index}-${debt.name}`}>
          <Text style={styles.sectionTitle}>Debt {index + 1}</Text>
          <TextField label="Name" value={debt.name} onChangeText={(value) => updateDebt(index, "name", value)} />
          <TextField
            label="Balance"
            keyboardType="numeric"
            value={debt.balance}
            onChangeText={(value) => updateDebt(index, "balance", value)}
          />
          <View style={styles.twoCols}>
            <TextField
              label="Annual interest %"
              keyboardType="numeric"
              value={debt.interestRate}
              onChangeText={(value) => updateDebt(index, "interestRate", value)}
            />
            <TextField
              label="Minimum payment"
              keyboardType="numeric"
              value={debt.minimumPayment}
              onChangeText={(value) => updateDebt(index, "minimumPayment", value)}
            />
          </View>
          <TextField label="Due day" keyboardType="numeric" value={debt.dueDay} onChangeText={(value) => updateDebt(index, "dueDay", value)} />
        </Card>
      ))}

      <Pressable style={styles.linkButton} onPress={() => setDebtForms((current) => [...current, { ...defaultDebtForm, name: "" }])}>
        <Text style={styles.linkText}>+ Add debt</Text>
      </Pressable>

      <PrimaryButton title={isSaving ? "Saving..." : "Generate plan"} icon="checkmark" disabled={isSaving} onPress={handleSave} />
    </ScrollView>
  );
}

function parseDebt(form: DebtForm): Debt | null {
  const balance = Number(form.balance) || 0;
  const minimumPayment = Number(form.minimumPayment) || 0;

  if (!form.name || balance <= 0 || minimumPayment <= 0) {
    return null;
  }

  return {
    id: form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || `${Date.now()}`,
    name: form.name,
    balance,
    interestRate: Number(form.interestRate) || 0,
    minimumPayment,
    dueDay: Math.min(31, Math.max(1, Number(form.dueDay) || 1))
  };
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
  twoCols: {
    flexDirection: "row",
    gap: spacing.md
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900"
  },
  linkButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center"
  },
  linkText: {
    color: colors.primaryDark,
    fontSize: 16,
    fontWeight: "900"
  }
});

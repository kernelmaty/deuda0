export type Strategy = "snowball" | "avalanche";

export interface User {
  id: string;
  monthlyIncome: number;
  variableIncomeMin: number;
  variableIncomeMax: number;
  fixedExpenses: number;
}

export interface Debt {
  id: string;
  name: string;
  balance: number;
  interestRate: number;
  minimumPayment: number;
  dueDay: number;
}

export interface Plan {
  id: string;
  strategy: Strategy;
  monthlyBudget: number;
  dailyLimit: number;
  projectedDebtFreeDate: string;
}

export interface RecommendedPayment {
  debtId: string;
  amount: number;
}

export interface FinanceEngineOutput {
  plan: Plan;
  dailyLimit: number;
  recommendedPayment: RecommendedPayment;
  warnings: string[];
  progress: number;
  paymentPriority: Debt[];
  availableMoney: number;
  debtToIncomeRatio: number;
  crisisMode: boolean;
}

export interface EngineInput {
  user: User;
  debts: Debt[];
  extraPayment?: number;
  reducedExpenses?: number;
  currentDay?: number;
  argentinaMonthlyInflation?: number;
}

const DAYS_IN_MONTH = 30;
const DEFAULT_ARGENTINA_MONTHLY_INFLATION = 0.08;
const MAX_MONTHS = 120;

export function calculateAvailableMoney(user: User, reducedExpenses = 0): number {
  const income = getConservativeIncome(user);
  const expenses = Math.max(0, user.fixedExpenses - Math.max(0, reducedExpenses));
  return roundMoney(income - expenses);
}

export function calculateDebtToIncomeRatio(user: User, debts: Debt[]): number {
  const income = Math.max(getConservativeIncome(user), 1);
  const totalDebt = debts.reduce((total, debt) => total + Math.max(0, debt.balance), 0);
  return roundMoney(totalDebt / income);
}

export function calculateSnowballStrategy(debts: Debt[]): Debt[] {
  return getActiveDebts(debts).sort((a, b) => a.balance - b.balance || b.interestRate - a.interestRate);
}

export function calculateAvalancheStrategy(debts: Debt[]): Debt[] {
  return getActiveDebts(debts).sort((a, b) => b.interestRate - a.interestRate || a.balance - b.balance);
}

export function chooseBestStrategy(debts: Debt[]): Strategy {
  const activeDebts = getActiveDebts(debts);
  if (activeDebts.length === 0) {
    return "snowball";
  }

  const averageInterest = activeDebts.reduce((total, debt) => total + debt.interestRate, 0) / activeDebts.length;
  return averageInterest > 50 ? "avalanche" : "snowball";
}

export function generateMonthlyPlan(input: EngineInput): FinanceEngineOutput {
  const debts = getActiveDebts(input.debts);
  const strategy = chooseBestStrategy(debts);
  const paymentPriority = strategy === "avalanche" ? calculateAvalancheStrategy(debts) : calculateSnowballStrategy(debts);
  const targetDebt = paymentPriority[0];
  const availableMoney = calculateAvailableMoney(input.user, input.reducedExpenses);
  const debtToIncomeRatio = calculateDebtToIncomeRatio(input.user, debts);
  const minimumPayments = debts.reduce((total, debt) => total + Math.min(debt.minimumPayment, debt.balance), 0);
  const inflationBuffer = calculateInflationBuffer(input.user, input.argentinaMonthlyInflation);
  const crisisMode = availableMoney < minimumPayments + inflationBuffer || getConservativeIncome(input.user) <= 0;
  const surplusAfterMinimums = Math.max(0, availableMoney - minimumPayments - inflationBuffer);
  const extraPayment = Math.max(0, input.extraPayment ?? 0);
  const extraForDebt = crisisMode ? 0 : roundMoney(surplusAfterMinimums * 0.6 + extraPayment);
  const monthlyBudget = crisisMode
    ? Math.max(0, availableMoney)
    : roundMoney(minimumPayments + extraForDebt);
  const recommendedAmount = targetDebt
    ? calculateRecommendedAmount(targetDebt, monthlyBudget, minimumPayments, crisisMode)
    : 0;
  const dailyLimit = crisisMode ? 0 : roundMoney((surplusAfterMinimums * 0.4) / DAYS_IN_MONTH);
  const warnings = buildWarnings({
    user: input.user,
    debts,
    availableMoney,
    minimumPayments,
    debtToIncomeRatio,
    crisisMode,
    currentDay: input.currentDay ?? new Date().getDate()
  });
  const projectedMonths = simulateMonthsToDebtFree(debts, strategy, monthlyBudget);
  const plan: Plan = {
    id: `plan-${input.user.id}`,
    strategy,
    monthlyBudget,
    dailyLimit,
    projectedDebtFreeDate: addMonthsISO(projectedMonths)
  };

  return {
    plan,
    dailyLimit,
    recommendedPayment: {
      debtId: targetDebt?.id ?? "",
      amount: recommendedAmount
    },
    warnings,
    progress: calculateProgress(input.debts),
    paymentPriority,
    availableMoney,
    debtToIncomeRatio,
    crisisMode
  };
}

export function generateDailyAction(planOutput: FinanceEngineOutput, debts: Debt[]): string {
  const targetDebt = debts.find((debt) => debt.id === planOutput.recommendedPayment.debtId);

  if (planOutput.crisisMode) {
    return "Modo crisis: paga lo minimo posible y evita credito nuevo hoy.";
  }

  if (!targetDebt || planOutput.recommendedPayment.amount <= 0) {
    return "Hoy no hay pago recomendado. Mantente dentro del limite diario.";
  }

  return `Paga ${formatMoney(planOutput.recommendedPayment.amount)} a ${targetDebt.name}`;
}

function calculateRecommendedAmount(
  targetDebt: Debt,
  monthlyBudget: number,
  minimumPayments: number,
  crisisMode: boolean
): number {
  if (crisisMode) {
    return roundMoney(Math.min(targetDebt.minimumPayment, monthlyBudget, targetDebt.balance));
  }

  const extraForTarget = Math.max(0, monthlyBudget - minimumPayments);
  return roundMoney(Math.min(targetDebt.balance, targetDebt.minimumPayment + extraForTarget));
}

function buildWarnings(input: {
  user: User;
  debts: Debt[];
  availableMoney: number;
  minimumPayments: number;
  debtToIncomeRatio: number;
  crisisMode: boolean;
  currentDay: number;
}): string[] {
  const warnings: string[] = [];
  const highestInterest = input.debts.length > 0 ? Math.max(...input.debts.map((debt) => debt.interestRate)) : 0;
  const hasDueSoon = input.debts.some((debt) => debt.dueDay >= input.currentDay && debt.dueDay - input.currentDay <= 3);

  if (input.crisisMode) {
    warnings.push("Riesgo de sobregasto: este mes no alcanza para cubrir todo con comodidad.");
  }

  if (hasDueSoon && input.availableMoney < input.minimumPayments) {
    warnings.push("Riesgo de atraso: hay pagos cerca y falta dinero para todos los minimos.");
  }

  if (highestInterest > 50) {
    warnings.push("Hay deuda con interes alto. Evita refinanciar o sumar cuotas nuevas.");
  }

  if (input.debtToIncomeRatio > 0.6) {
    warnings.push("Tu deuda esta alta para tu ingreso. Prioriza pagos y baja gastos variables.");
  }

  if (warnings.length === 0 && input.availableMoney - input.minimumPayments < input.user.monthlyIncome * 0.1) {
    warnings.push("Margen ajustado: deja efectivo para transporte, comida y emergencias.");
  }

  return warnings;
}

function simulateMonthsToDebtFree(debts: Debt[], strategy: Strategy, monthlyBudget: number): number {
  if (debts.length === 0) return 0;
  if (monthlyBudget <= 0) return MAX_MONTHS;

  const runningDebts = debts.map((debt) => ({ ...debt }));

  for (let month = 1; month <= MAX_MONTHS; month += 1) {
    const activeDebts = getActiveDebts(runningDebts);
    if (activeDebts.length === 0) return month - 1;

    for (const debt of activeDebts) {
      debt.balance = roundMoney(debt.balance * (1 + annualToMonthlyRate(debt.interestRate)));
    }

    let remainingBudget = monthlyBudget;
    for (const debt of activeDebts) {
      const payment = Math.min(debt.minimumPayment, debt.balance, remainingBudget);
      debt.balance = roundMoney(debt.balance - payment);
      remainingBudget = roundMoney(remainingBudget - payment);
    }

    while (remainingBudget > 0.01) {
      const target = (strategy === "avalanche"
        ? calculateAvalancheStrategy(runningDebts)
        : calculateSnowballStrategy(runningDebts))[0];

      if (!target) break;

      const runningTarget = runningDebts.find((debt) => debt.id === target.id);
      if (!runningTarget) break;

      const payment = Math.min(runningTarget.balance, remainingBudget);
      runningTarget.balance = roundMoney(runningTarget.balance - payment);
      remainingBudget = roundMoney(remainingBudget - payment);
    }
  }

  return MAX_MONTHS;
}

function calculateInflationBuffer(user: User, argentinaMonthlyInflation = DEFAULT_ARGENTINA_MONTHLY_INFLATION): number {
  return roundMoney(Math.max(0, user.fixedExpenses * argentinaMonthlyInflation));
}

function calculateProgress(debts: Debt[]): number {
  const totalDebt = debts.reduce((total, debt) => total + Math.max(0, debt.balance), 0);
  if (totalDebt <= 0) return 100;
  return 0;
}

function getConservativeIncome(user: User): number {
  if (user.variableIncomeMin > 0) {
    return Math.min(user.monthlyIncome, user.variableIncomeMin);
  }

  return Math.max(0, user.monthlyIncome);
}

function getActiveDebts(debts: Debt[]): Debt[] {
  return debts.filter((debt) => debt.balance > 0.01);
}

function annualToMonthlyRate(annualRatePercent: number): number {
  return Math.max(0, annualRatePercent / 100 / 12);
}

function addMonthsISO(months: number): string {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  return date.toISOString().slice(0, 10);
}

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatMoney(value: number): string {
  return `$${Math.round(value).toLocaleString("es-419")}`;
}

import { describe, expect, it } from "vitest";
import {
  calculateAvailableMoney,
  calculateAvalancheStrategy,
  calculateDebtToIncomeRatio,
  calculateSnowballStrategy,
  chooseBestStrategy,
  Debt,
  generateMonthlyPlan,
  User
} from "../src/domain/financeEngine";

const user: User = {
  id: "user-1",
  monthlyIncome: 580000,
  variableIncomeMin: 470000,
  variableIncomeMax: 680000,
  fixedExpenses: 340000
};

const debts: Debt[] = [
  {
    id: "visa",
    name: "Tarjeta Visa",
    balance: 125000,
    interestRate: 95,
    minimumPayment: 25000,
    dueDay: 10
  },
  {
    id: "loan",
    name: "Prestamo app",
    balance: 72000,
    interestRate: 35,
    minimumPayment: 18000,
    dueDay: 18
  }
];

describe("financeEngine", () => {
  it("selects avalanche when average annual interest is above 50%", () => {
    expect(chooseBestStrategy(debts)).toBe("avalanche");
    expect(calculateAvalancheStrategy(debts)[0]?.id).toBe("visa");
  });

  it("selects snowball when average annual interest is not above 50%", () => {
    const lowInterestDebts = debts.map((debt) => ({ ...debt, interestRate: 30 }));
    expect(chooseBestStrategy(lowInterestDebts)).toBe("snowball");
    expect(calculateSnowballStrategy(lowInterestDebts)[0]?.id).toBe("loan");
  });

  it("calculates available money using conservative variable income", () => {
    expect(calculateAvailableMoney(user)).toBe(130000);
  });

  it("generates daily limit and payment recommendation", () => {
    const output = generateMonthlyPlan({ user, debts, currentDay: 9 });
    expect(output.dailyLimit).toBeGreaterThan(0);
    expect(output.recommendedPayment.debtId).toBe("visa");
    expect(output.recommendedPayment.amount).toBeGreaterThan(25000);
  });

  it("handles zero income as crisis mode", () => {
    const output = generateMonthlyPlan({
      user: { ...user, monthlyIncome: 0, variableIncomeMin: 0, variableIncomeMax: 0 },
      debts
    });

    expect(output.crisisMode).toBe(true);
    expect(output.dailyLimit).toBe(0);
    expect(output.warnings.length).toBeGreaterThan(0);
  });

  it("flags dangerous debt ratio above 0.6", () => {
    const highDebt = debts.map((debt) => ({ ...debt, balance: debt.balance * 2 }));
    const ratio = calculateDebtToIncomeRatio(user, highDebt);
    const output = generateMonthlyPlan({ user, debts: highDebt });

    expect(ratio).toBeGreaterThan(0.6);
    expect(output.warnings.some((warning) => warning.includes("deuda esta alta"))).toBe(true);
  });
});

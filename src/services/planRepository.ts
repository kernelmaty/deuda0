import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where
} from "firebase/firestore";
import { Debt, FinanceEngineOutput, Plan, User } from "../domain/financeEngine";
import { db, getOrCreateAnonymousUser } from "./firebase";

export interface StoredPlanCeroData {
  user: User;
  debts: Debt[];
  plan: Plan | null;
}

export interface RepositoryResult {
  storedInFirebase: boolean;
  userId: string;
}

export async function getOrCreateUser(): Promise<RepositoryResult> {
  const firebaseUser = await getOrCreateAnonymousUser();
  const userId = firebaseUser?.uid ?? "local-demo-user";
  const firestore = db;

  if (!firestore || !firebaseUser) {
    return { storedInFirebase: false, userId };
  }

  const userRef = doc(firestore, "users", userId);
  const userSnapshot = await getDoc(userRef);

  if (!userSnapshot.exists()) {
    await setDoc(userRef, {
      id: userId,
      monthlyIncome: 0,
      variableIncomeMin: 0,
      variableIncomeMax: 0,
      fixedExpenses: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  return { storedInFirebase: true, userId };
}

export async function saveUser(user: User): Promise<RepositoryResult> {
  const firebaseUser = await getOrCreateAnonymousUser();
  const userId = firebaseUser?.uid ?? user.id;
  const firestore = db;

  if (!firestore || !firebaseUser) {
    return { storedInFirebase: false, userId };
  }

  await setDoc(doc(firestore, "users", userId), {
    ...user,
    id: userId,
    updatedAt: serverTimestamp()
  });

  return { storedInFirebase: true, userId };
}

export async function saveDebts(userId: string, debts: Debt[]): Promise<RepositoryResult> {
  const firebaseUser = await getOrCreateAnonymousUser();
  const firestore = db;

  if (!firestore || !firebaseUser) {
    return { storedInFirebase: false, userId };
  }

  await Promise.all(
    debts.map((debt) =>
      setDoc(doc(firestore, "debts", debt.id), {
        ...debt,
        userId,
        updatedAt: serverTimestamp()
      })
    )
  );

  return { storedInFirebase: true, userId };
}

export async function savePlan(userId: string, output: FinanceEngineOutput): Promise<RepositoryResult> {
  const firebaseUser = await getOrCreateAnonymousUser();
  const firestore = db;

  if (!firestore || !firebaseUser) {
    return { storedInFirebase: false, userId };
  }

  await setDoc(doc(firestore, "plans", output.plan.id), {
    ...output.plan,
    userId,
    recommendedPayment: output.recommendedPayment,
    warnings: output.warnings,
    progress: output.progress,
    crisisMode: output.crisisMode,
    updatedAt: serverTimestamp()
  });

  return { storedInFirebase: true, userId };
}

export async function getUserData(userId: string): Promise<StoredPlanCeroData | null> {
  const firestore = db;
  if (!firestore) return null;

  const userSnapshot = await getDoc(doc(firestore, "users", userId));
  if (!userSnapshot.exists()) return null;

  const user = toUser(userSnapshot.data(), userId);
  const debtsSnapshot = await getDocs(query(collection(firestore, "debts"), where("userId", "==", userId)));
  const debts = debtsSnapshot.docs.map((debtDoc) => toDebt(debtDoc.data(), debtDoc.id));
  const plansSnapshot = await getDocs(query(collection(firestore, "plans"), where("userId", "==", userId)));
  const plan = plansSnapshot.docs[0] ? toPlan(plansSnapshot.docs[0].data(), plansSnapshot.docs[0].id) : null;

  return { user, debts, plan };
}

function toUser(data: Record<string, unknown>, fallbackId: string): User {
  return {
    id: readString(data.id, fallbackId),
    monthlyIncome: readNumber(data.monthlyIncome),
    variableIncomeMin: readNumber(data.variableIncomeMin),
    variableIncomeMax: readNumber(data.variableIncomeMax),
    fixedExpenses: readNumber(data.fixedExpenses)
  };
}

function toDebt(data: Record<string, unknown>, fallbackId: string): Debt {
  return {
    id: readString(data.id, fallbackId),
    name: readString(data.name, "Deuda"),
    balance: readNumber(data.balance),
    interestRate: readNumber(data.interestRate),
    minimumPayment: readNumber(data.minimumPayment),
    dueDay: readNumber(data.dueDay)
  };
}

function toPlan(data: Record<string, unknown>, fallbackId: string): Plan {
  const strategy = data.strategy === "avalanche" ? "avalanche" : "snowball";

  return {
    id: readString(data.id, fallbackId),
    strategy,
    monthlyBudget: readNumber(data.monthlyBudget),
    dailyLimit: readNumber(data.dailyLimit),
    projectedDebtFreeDate: readString(data.projectedDebtFreeDate, new Date().toISOString().slice(0, 10))
  };
}

function readString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.length > 0 ? value : fallback;
}

function readNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

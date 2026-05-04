import React, { createContext, ReactNode, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Debt,
  FinanceEngineOutput,
  generateMonthlyPlan,
  User
} from "../domain/financeEngine";
import {
  getOrCreateUser,
  getUserData,
  saveDebts,
  savePlan,
  saveUser
} from "../services/planRepository";

interface PlanCeroActions {
  initializeApp: () => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  addDebt: (debt: Debt) => Promise<void>;
  generatePlan: () => Promise<FinanceEngineOutput | null>;
}

interface PlanCeroState {
  user: User | null;
  debts: Debt[];
  planOutput: FinanceEngineOutput | null;
  isLoading: boolean;
  loading: boolean;
  isSaving: boolean;
  offlineMode: boolean;
  error: string | null;
  actions: PlanCeroActions;
  simulateChanges: (extraPayment: number, reducedExpenses: number) => FinanceEngineOutput | null;
}

const PlanCeroContext = createContext<PlanCeroState | undefined>(undefined);

const localUser: User = {
  id: "local-demo-user",
  monthlyIncome: 0,
  variableIncomeMin: 0,
  variableIncomeMax: 0,
  fixedExpenses: 0
};

export function PlanCeroProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const userRef = useRef<User | null>(null);
  const [debts, setDebts] = useState<Debt[]>([]);
  const debtsRef = useRef<Debt[]>([]);
  const [storedPlan, setStoredPlan] = useState<FinanceEngineOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatedPlan = useMemo(() => {
    if (!user) return null;
    return generateMonthlyPlan({ user, debts });
  }, [debts, user]);

  const planOutput = generatedPlan ?? storedPlan;

  useEffect(() => {
    async function bootstrap() {
      await initializeApp();
    }

    void bootstrap();
  }, []);

  async function initializeApp() {
    setIsLoading(true);
    setError(null);

    try {
      const result = await getOrCreateUser();
      const storedData = await getUserData(result.userId);

      setOfflineMode(!result.storedInFirebase);
      const nextUser = storedData?.user ?? { ...localUser, id: result.userId };
      userRef.current = nextUser;
      setUser(nextUser);
      debtsRef.current = storedData?.debts ?? [];
      setDebts(debtsRef.current);
    } catch {
      setOfflineMode(true);
      userRef.current = localUser;
      setUser(localUser);
      debtsRef.current = [];
      setDebts(debtsRef.current);
      setError("Firebase no esta disponible. Puedes usar el plan en modo local.");
    } finally {
      setIsLoading(false);
    }
  }

  async function updateUser(nextUser: User) {
    setIsSaving(true);
    setError(null);

    try {
      const result = await saveUser(nextUser);
      setOfflineMode(!result.storedInFirebase);
      const savedUser = { ...nextUser, id: result.userId };
      userRef.current = savedUser;
      setUser(savedUser);
    } catch {
      setOfflineMode(true);
      userRef.current = nextUser;
      setUser(nextUser);
      setError("No se pudo guardar el usuario en Firebase. Quedo en modo local.");
    } finally {
      setIsSaving(false);
    }
  }

  async function addDebt(debt: Debt) {
    const currentUser = userRef.current;
    if (!currentUser) return;

    const nextDebts = [...debtsRef.current.filter((item) => item.id !== debt.id), debt];
    setIsSaving(true);
    setError(null);

    try {
      const result = await saveDebts(currentUser.id, nextDebts);
      setOfflineMode(!result.storedInFirebase);
      debtsRef.current = nextDebts;
      setDebts(nextDebts);
    } catch {
      setOfflineMode(true);
      debtsRef.current = nextDebts;
      setDebts(nextDebts);
      setError("No se pudo guardar la deuda en Firebase. Quedo en modo local.");
    } finally {
      setIsSaving(false);
    }
  }

  async function generatePlan() {
    const currentUser = userRef.current;
    if (!currentUser) return null;

    const output = generateMonthlyPlan({ user: currentUser, debts: debtsRef.current });
    setIsSaving(true);
    setError(null);

    try {
      const result = await savePlan(currentUser.id, output);
      setOfflineMode(!result.storedInFirebase);
      setStoredPlan(output);
    } catch {
      setOfflineMode(true);
      setStoredPlan(output);
      setError("No se pudo guardar el plan en Firebase. Quedo en modo local.");
    } finally {
      setIsSaving(false);
    }

    return output;
  }

  function simulateChanges(extraPayment: number, reducedExpenses: number) {
    if (!user) return null;
    return generateMonthlyPlan({ user, debts, extraPayment, reducedExpenses });
  }

  const value: PlanCeroState = {
    user,
    debts,
    planOutput,
    isLoading,
    loading: isLoading,
    isSaving,
    offlineMode,
    error,
    actions: {
      initializeApp,
      updateUser,
      addDebt,
      generatePlan
    },
    simulateChanges
  };

  return <PlanCeroContext.Provider value={value}>{children}</PlanCeroContext.Provider>;
}

export function usePlanCero(): PlanCeroState {
  const context = useContext(PlanCeroContext);
  if (!context) {
    throw new Error("usePlanCero must be used within PlanCeroProvider");
  }

  return context;
}

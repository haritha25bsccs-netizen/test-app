import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  calculateInterest,
  DEFAULT_INTEREST_RATE,
  DEFAULT_INTEREST_PERIODS,
  daysAgoISO,
  daysFromNowISO,
  getTotalSaved,
  loadChildData,
  saveChildData,
} from '../utilities';
import { useAuth } from './AuthContext';
import type { Chore, Goal, KidFinContextValue, Transaction } from './types';

type MoneyState = Pick<
  KidFinContextValue,
  | 'balance'
  | 'totalInterest'
  | 'interestClaimedOnSavings'
  | 'chores'
  | 'goals'
  | 'transactions'
>;

const MoneyContext = createContext<KidFinContextValue | null>(null);

let txCounter = 0;

function round(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function safeAmount(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return round(amount);
}

function clampNonNegative(amount: number): number {
  return Math.max(0, safeAmount(amount));
}

function makeTransaction(title: string, amount: number): Transaction {
  txCounter += 1;
  return {
    id: `tx-${Date.now()}-${txCounter}`,
    title,
    amount: safeAmount(amount),
    date: new Date().toISOString(),
  };
}

function addTransaction(transactions: Transaction[], transaction: Transaction): Transaction[] {
  if (transactions.some((item) => item.id === transaction.id)) return transactions;
  return [transaction, ...transactions];
}

function createInitialState(): MoneyState {
  return {
    balance: 42.5,
    totalInterest: 0,
    interestClaimedOnSavings: 0,
    chores: [
      {
        id: 'chore-1',
        title: 'Cleaning the room',
        description: 'Make the bed, put toys away and clear the floor.',
        emoji: '🧹',
        reward: 6,
        status: 'todo',
      },
      {
        id: 'chore-2',
        title: 'Watering plants',
        description: 'Give the houseplants a drink and check the soil.',
        emoji: '🪴',
        reward: 4,
        status: 'todo',
      },
      {
        id: 'chore-3',
        title: 'Arranging books',
        description: 'Put your books back on the shelves in neat order.',
        emoji: '📚',
        reward: 3,
        status: 'todo',
      },
      {
        id: 'chore-4',
        title: 'Completing homework',
        description: 'Finish your school homework and check your answers.',
        emoji: '✏️',
        reward: 8,
        status: 'todo',
      },
    ],
    goals: [
      { id: 'goal-1', title: 'Bicycle', emoji: '🚲', target: 150, saved: 65, targetDate: daysFromNowISO(90) },
      { id: 'goal-2', title: 'Toy', emoji: '🧸', target: 30, saved: 10, targetDate: daysFromNowISO(30) },
      { id: 'goal-3', title: 'Story book', emoji: '📚', target: 20, saved: 8, targetDate: daysFromNowISO(21) },
      { id: 'goal-4', title: 'School Bag', emoji: '🎒', target: 45, saved: 15, targetDate: daysFromNowISO(45) },
    ],
    transactions: [
      makeTransaction('Weekly allowance', 10),
      { id: 'tx-seed-2', title: 'Weekly chore bonus', amount: 3, date: daysAgoISO(1) },
      { id: 'tx-seed-3', title: 'Saved for Bicycle', amount: -10, date: daysAgoISO(2) },
    ],
  };
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function normalizeChore(value: unknown): Chore | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<Chore>;
  if (
    typeof v.id !== 'string' ||
    typeof v.title !== 'string' ||
    typeof v.description !== 'string' ||
    typeof v.emoji !== 'string' ||
    !isFiniteNumber(v.reward) ||
    (v.status !== 'todo' && v.status !== 'pending' && v.status !== 'approved')
  ) {
    return null;
  }
  return {
    id: v.id,
    title: v.title,
    description: v.description,
    emoji: v.emoji,
    reward: Math.max(0, round(v.reward)),
    status: v.status,
  };
}

function normalizeGoal(value: unknown): Goal | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<Goal>;
  if (
    typeof v.id !== 'string' ||
    typeof v.title !== 'string' ||
    typeof v.emoji !== 'string' ||
    !isFiniteNumber(v.target) ||
    !isFiniteNumber(v.saved) ||
    typeof v.targetDate !== 'string'
  ) {
    return null;
  }
  const target = Math.max(0, round(v.target));
  const saved = Math.min(target, Math.max(0, round(v.saved)));
  return { id: v.id, title: v.title, emoji: v.emoji, target, saved, targetDate: v.targetDate };
}

function normalizeTransaction(value: unknown): Transaction | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<Transaction>;
  if (typeof v.id !== 'string' || typeof v.title !== 'string' || !isFiniteNumber(v.amount) || typeof v.date !== 'string') {
    return null;
  }
  return { id: v.id, title: v.title, amount: round(v.amount), date: v.date };
}

function normalizeLoadedState(value: unknown): MoneyState | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<MoneyState>;
  if (
    !isFiniteNumber(v.balance) ||
    !isFiniteNumber(v.totalInterest) ||
    !isFiniteNumber(v.interestClaimedOnSavings) ||
    !Array.isArray(v.chores) ||
    !Array.isArray(v.goals) ||
    !Array.isArray(v.transactions)
  ) {
    return null;
  }

  const chores = v.chores.map(normalizeChore).filter((item): item is Chore => item !== null);
  const goals = v.goals.map(normalizeGoal).filter((item): item is Goal => item !== null);
  const seenTx = new Set<string>();
  const transactions = v.transactions
    .map(normalizeTransaction)
    .filter((item): item is Transaction => {
      if (!item || seenTx.has(item.id)) return false;
      seenTx.add(item.id);
      return true;
    });

  return {
    balance: Math.max(0, round(v.balance)),
    totalInterest: Math.max(0, round(v.totalInterest)),
    interestClaimedOnSavings: Math.max(0, round(v.interestClaimedOnSavings)),
    chores,
    goals,
    transactions,
  };
}

export function MoneyProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [state, setState] = useState<MoneyState>(createInitialState);
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const stateRef = useRef(state);
  const hydratedKeyRef = useRef<string | null>(null);
  stateRef.current = state;
  hydratedKeyRef.current = hydratedKey;

  const storageKey = user?.email ? user.email.trim().toLowerCase() : null;

  useEffect(() => {
    let active = true;

    // Wait for auth session restore so we don't flash/reset another child's data.
    if (authLoading) {
      return () => {
        active = false;
      };
    }

    if (!storageKey) {
      setState(createInitialState());
      setHydratedKey(null);
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    setHydratedKey(null);
    setIsLoading(true);
    (async () => {
      const stored = await loadChildData(storageKey);
      if (!active) return;
      const normalized = normalizeLoadedState(stored);
      setState(normalized ?? createInitialState());
      setHydratedKey(storageKey);
      setIsLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [storageKey, authLoading]);

  useEffect(() => {
    if (!storageKey || hydratedKey !== storageKey) return;
    void saveChildData(storageKey, state).catch(() => {
      // Ignore storage write errors; in-memory state remains the source of truth for this session.
    });
  }, [storageKey, hydratedKey, state]);

  const submitChore = useCallback((id: string): boolean => {
    const target = stateRef.current.chores.find((item) => item.id === id);
    if (!target || target.status !== 'todo') return false;

    setState((current) => {
      const chore = current.chores.find((item) => item.id === id);
      if (!chore || chore.status !== 'todo') return current;
      return {
        ...current,
        chores: current.chores.map((item) =>
          item.id === id ? { ...item, status: 'pending' } : item,
        ),
      };
    });
    return true;
  }, []);

  const submitAllChores = useCallback((): number => {
    const count = stateRef.current.chores.filter((item) => item.status === 'todo').length;
    if (count === 0) return 0;

    setState((current) => {
      const pendingCount = current.chores.filter((item) => item.status === 'todo').length;
      if (pendingCount === 0) return current;
      return {
        ...current,
        chores: current.chores.map((item) =>
          item.status === 'todo' ? { ...item, status: 'pending' } : item,
        ),
      };
    });
    return count;
  }, []);

  const approveChore = useCallback((id: string): boolean => {
    const target = stateRef.current.chores.find((item) => item.id === id);
    if (!target || target.status !== 'pending') return false;
    const tx = makeTransaction(target.title, clampNonNegative(target.reward));

    setState((current) => {
      const chore = current.chores.find((item) => item.id === id);
      if (!chore || chore.status !== 'pending') return current;
      const reward = clampNonNegative(chore.reward);
      if (reward <= 0) {
        return {
          ...current,
          chores: current.chores.map((item) =>
            item.id === id ? { ...item, status: 'approved' } : item,
          ),
        };
      }

      return {
        ...current,
        balance: round(current.balance + reward),
        chores: current.chores.map((item) =>
          item.id === id ? { ...item, status: 'approved' } : item,
        ),
        transactions: addTransaction(current.transactions, { ...tx, amount: reward, title: chore.title }),
      };
    });
    return true;
  }, []);

  const approveAllChores = useCallback((): number => {
    const pendingNow = stateRef.current.chores.filter((item) => item.status === 'pending');
    if (pendingNow.length === 0) return 0;
    const tx = makeTransaction(
      `${pendingNow.length} approved chores`,
      round(pendingNow.reduce((sum, item) => sum + clampNonNegative(item.reward), 0)),
    );

    setState((current) => {
      const pending = current.chores.filter((item) => item.status === 'pending');
      if (pending.length === 0) return current;
      const reward = round(pending.reduce((sum, item) => sum + clampNonNegative(item.reward), 0));

      return {
        ...current,
        balance: round(current.balance + reward),
        chores: current.chores.map((item) =>
          item.status === 'pending' ? { ...item, status: 'approved' } : item,
        ),
        transactions:
          reward > 0
            ? addTransaction(current.transactions, { ...tx, amount: reward, title: `${pending.length} approved chores` })
            : current.transactions,
      };
    });
    return pendingNow.length;
  }, []);

  const rejectChore = useCallback((id: string): boolean => {
    const target = stateRef.current.chores.find((item) => item.id === id);
    if (!target || target.status !== 'pending') return false;

    setState((current) => {
      const chore = current.chores.find((item) => item.id === id);
      if (!chore || chore.status !== 'pending') return current;
      return {
        ...current,
        chores: current.chores.map((item) =>
          item.id === id ? { ...item, status: 'todo' } : item,
        ),
      };
    });
    return true;
  }, []);

  const rejectAllChores = useCallback((): number => {
    const count = stateRef.current.chores.filter((item) => item.status === 'pending').length;
    if (count === 0) return 0;

    setState((current) => {
      const pendingCount = current.chores.filter((item) => item.status === 'pending').length;
      if (pendingCount === 0) return current;
      return {
        ...current,
        chores: current.chores.map((item) =>
          item.status === 'pending' ? { ...item, status: 'todo' } : item,
        ),
      };
    });
    return count;
  }, []);

  const addToGoal = useCallback((id: string, amount: number) => {
    const goal = stateRef.current.goals.find((item) => item.id === id);
    const requested = safeAmount(amount);
    if (!goal || requested <= 0) return;
    if (requested > stateRef.current.balance) return;
    if (goal.saved >= goal.target) return;
    const tx = makeTransaction(`Saved for ${goal.title}`, -requested);

    setState((current) => {
      const currentGoal = current.goals.find((item) => item.id === id);
      if (!currentGoal || requested <= 0) return current;

      const remaining = round(currentGoal.target - currentGoal.saved);
      const contribution = round(Math.min(requested, remaining, current.balance));
      if (contribution <= 0) return current;
      if (contribution > current.balance) return current;

      return {
        ...current,
        balance: clampNonNegative(round(current.balance - contribution)),
        goals: current.goals.map((item) =>
          item.id === id ? { ...item, saved: round(item.saved + contribution) } : item,
        ),
        transactions: addTransaction(
          current.transactions,
          makeTransaction(`Saved for ${currentGoal.title}`, -contribution),
        ),
      };
    });
  }, []);

  const addParentMatch = useCallback((goalId: string, amount: number): boolean => {
    const goal = stateRef.current.goals.find((item) => item.id === goalId);
    const requested = safeAmount(amount);
    if (!goal || requested <= 0) return false;
    if (requested > stateRef.current.balance) return false;

    const remaining = round(goal.target - goal.saved);
    const contribution = round(Math.min(requested, remaining, stateRef.current.balance));
    if (contribution <= 0 || contribution !== requested) return false;

    const matchKey = `parent-match:${goalId}:${contribution.toFixed(2)}`;
    if (stateRef.current.transactions.some((item) => item.id === matchKey)) return false;

    const tx: Transaction = {
      id: matchKey,
      title: `Parent match for ${goal.title}`,
      amount: -contribution,
      date: new Date().toISOString(),
    };

    setState((current) => {
      const currentGoal = current.goals.find((item) => item.id === goalId);
      if (!currentGoal || contribution <= 0) return current;
      if (current.transactions.some((item) => item.id === matchKey)) return current; // prevent duplicate

      const currentRemaining = round(currentGoal.target - currentGoal.saved);
      const actual = round(Math.min(contribution, currentRemaining, current.balance));
      if (actual <= 0 || actual !== contribution) return current;

      return {
        ...current,
        balance: clampNonNegative(round(current.balance - actual)),
        goals: current.goals.map((item) =>
          item.id === goalId ? { ...item, saved: round(item.saved + actual) } : item,
        ),
        transactions: addTransaction(current.transactions, {
          ...tx,
          amount: -actual,
          title: `Parent match for ${currentGoal.title}`,
        }),
      };
    });

    return true;
  }, []);

  const addGoal = useCallback((title: string, target: number, emoji: string, targetDate: string) => {
    const trimmed = title.trim();
    const trimmedEmoji = emoji.trim();
    const trimmedDate = targetDate.trim();
    const parsedDate = new Date(`${trimmedDate}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (
      !trimmed ||
      !Number.isFinite(target) ||
      target <= 0 ||
      !trimmedEmoji ||
      !trimmedDate ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate < today
    ) {
      return;
    }

    const goal = {
      id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: trimmed,
      emoji: trimmedEmoji,
      target: round(target),
      saved: 0,
      targetDate: trimmedDate,
    };

    setState((current) => ({ ...current, goals: [...current.goals, goal] }));
  }, []);

  const updateGoal = useCallback(
    (
      id: string,
      updates: { title: string; target: number; emoji: string; targetDate: string },
    ) => {
      const trimmed = updates.title.trim();
      const trimmedEmoji = updates.emoji.trim();
      const trimmedDate = updates.targetDate.trim();
      const parsedDate = new Date(`${trimmedDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (
        !trimmed ||
        !Number.isFinite(updates.target) ||
        updates.target <= 0 ||
        !trimmedEmoji ||
        !trimmedDate ||
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate < today
      ) {
        return;
      }

      setState((current) => {
        const goal = current.goals.find((item) => item.id === id);
        if (!goal || updates.target < goal.saved) return current;

        return {
          ...current,
          goals: current.goals.map((item) =>
            item.id === id
              ? {
                  ...item,
                  title: trimmed,
                  emoji: trimmedEmoji,
                  target: round(updates.target),
                  targetDate: trimmedDate,
                }
              : item,
          ),
        };
      });
    },
    [],
  );

  const deleteGoal = useCallback((id: string) => {
    const existing = stateRef.current.goals.find((item) => item.id === id);
    if (!existing) return;
    const tx = makeTransaction(`Goal deleted: ${existing.title} (coins returned)`, clampNonNegative(existing.saved));

    setState((current) => {
      const goal = current.goals.find((item) => item.id === id);
      if (!goal) return current;

      const refunded = clampNonNegative(goal.saved);
      return {
        ...current,
        balance: round(current.balance + refunded),
        goals: current.goals.filter((item) => item.id !== id),
        transactions:
          refunded > 0
            ? addTransaction(
                current.transactions,
                makeTransaction(`Goal deleted: ${goal.title} (coins returned)`, refunded),
              )
            : current.transactions,
      };
    });
  }, []);

  const spendCoins = useCallback((amount: number, title: string): boolean => {
    const normalizedAmount = safeAmount(amount);
    const trimmedTitle = title.trim();
    if (!trimmedTitle || normalizedAmount <= 0 || normalizedAmount > stateRef.current.balance) {
      return false;
    }
    const tx = makeTransaction(trimmedTitle, -normalizedAmount);

    setState((current) => {
      if (normalizedAmount <= 0 || normalizedAmount > current.balance) return current;
      return {
        ...current,
        balance: clampNonNegative(round(current.balance - normalizedAmount)),
        transactions: addTransaction(current.transactions, { ...tx, title: trimmedTitle, amount: -normalizedAmount }),
      };
    });
    return true;
  }, []);

  const claimInterest = useCallback((): number => {
    const eligible = Math.max(
      0,
      round(getTotalSaved(stateRef.current.goals) - stateRef.current.interestClaimedOnSavings),
    );
    const interest = calculateInterest(eligible, { rate: DEFAULT_INTEREST_RATE, periods: DEFAULT_INTEREST_PERIODS });
    if (interest <= 0) return 0;
    const tx = makeTransaction('Savings interest', interest);

    setState((current) => {
      const totalSaved = getTotalSaved(current.goals);
      const currentEligible = Math.max(0, round(totalSaved - current.interestClaimedOnSavings));
      const currentInterest = calculateInterest(currentEligible, { rate: DEFAULT_INTEREST_RATE, periods: DEFAULT_INTEREST_PERIODS });
      if (currentInterest <= 0) return current;

      return {
        ...current,
        balance: round(current.balance + currentInterest),
        totalInterest: round(current.totalInterest + currentInterest),
        interestClaimedOnSavings: totalSaved,
        transactions: addTransaction(current.transactions, { ...tx, amount: currentInterest }),
      };
    });
    return interest;
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    if (storageKey) {
      void saveChildData(storageKey, fresh);
    }
  }, [storageKey]);

  const value = useMemo<KidFinContextValue>(
    () => ({
      ...state,
      isLoading,
      submitChore,
      submitAllChores,
      approveChore,
      approveAllChores,
      rejectChore,
      rejectAllChores,
      addToGoal,
      addGoal,
      updateGoal,
      deleteGoal,
      addParentMatch,
      spendCoins,
      claimInterest,
      resetDemoData,
    }),
    [
      state,
      isLoading,
      submitChore,
      submitAllChores,
      approveChore,
      approveAllChores,
      rejectChore,
      rejectAllChores,
      addToGoal,
      addGoal,
      updateGoal,
      deleteGoal,
      addParentMatch,
      spendCoins,
      claimInterest,
      resetDemoData,
    ],
  );

  return <MoneyContext.Provider value={value}>{children}</MoneyContext.Provider>;
}

export function useMoney(): KidFinContextValue {
  const context = useContext(MoneyContext);
  if (!context) {
    throw new Error('useMoney must be used inside a MoneyProvider');
  }
  return context;
}

// Backward-compatible aliases used across the existing app.
export const KidFinProvider = MoneyProvider;
export const useKidFin = useMoney;















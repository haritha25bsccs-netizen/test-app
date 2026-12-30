import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import {
  calculateInterest,
  daysAgoISO,
  daysFromNowISO,
  getTotalSaved,
} from '../utilities';
import type { KidFinContextValue, Transaction } from './types';

type KidFinState = Pick<
  KidFinContextValue,
  | 'balance'
  | 'totalInterest'
  | 'interestClaimedOnSavings'
  | 'chores'
  | 'goals'
  | 'transactions'
>;

const KidFinContext = createContext<KidFinContextValue | null>(null);

function round(amount: number): number {
  return Math.round(amount * 100) / 100;
}

function makeTransaction(title: string, amount: number): Transaction {
  return {
    id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    amount: round(amount),
    date: new Date().toISOString(),
  };
}

function createInitialState(): KidFinState {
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
      { id: 'tx-2', title: 'Weekly chore bonus', amount: 3, date: daysAgoISO(1) },
      { id: 'tx-3', title: 'Saved for New bike', amount: -10, date: daysAgoISO(2) },
    ],
  };
}

export function KidFinProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<KidFinState>(createInitialState);

  const submitChore = useCallback(
    (id: string): boolean => {
      const target = state.chores.find((item) => item.id === id);
      if (!target || target.status !== 'todo') return false;

      setState((current) => ({
        ...current,
        chores: current.chores.map((item) =>
          item.id === id && item.status === 'todo' ? { ...item, status: 'pending' } : item,
        ),
      }));
      return true;
    },
    [state.chores],
  );

  const submitAllChores = useCallback((): number => {
    const count = state.chores.filter((item) => item.status === 'todo').length;
    if (count === 0) return 0;

    setState((current) => ({
      ...current,
      chores: current.chores.map((item) =>
        item.status === 'todo' ? { ...item, status: 'pending' } : item,
      ),
    }));
    return count;
  }, [state.chores]);

  const approveChore = useCallback(
    (id: string): boolean => {
      const target = state.chores.find((item) => item.id === id);
      if (!target || target.status !== 'pending') return false;

      setState((current) => {
        const chore = current.chores.find((item) => item.id === id);
        if (!chore || chore.status !== 'pending') return current;

        return {
          ...current,
          balance: round(current.balance + chore.reward),
          chores: current.chores.map((item) =>
            item.id === id ? { ...item, status: 'approved' } : item,
          ),
          transactions: [makeTransaction(chore.title, chore.reward), ...current.transactions],
        };
      });
      return true;
    },
    [state.chores],
  );

  const approveAllChores = useCallback((): number => {
    const count = state.chores.filter((item) => item.status === 'pending').length;
    if (count === 0) return 0;

    setState((current) => {
      const pending = current.chores.filter((item) => item.status === 'pending');
      if (pending.length === 0) return current;
      const reward = round(pending.reduce((sum, item) => sum + item.reward, 0));

      return {
        ...current,
        balance: round(current.balance + reward),
        chores: current.chores.map((item) =>
          item.status === 'pending' ? { ...item, status: 'approved' } : item,
        ),
        transactions: [makeTransaction(`${pending.length} approved chores`, reward), ...current.transactions],
      };
    });
    return count;
  }, [state.chores]);

  const rejectChore = useCallback(
    (id: string): boolean => {
      const target = state.chores.find((item) => item.id === id);
      if (!target || target.status !== 'pending') return false;

      setState((current) => ({
        ...current,
        chores: current.chores.map((item) =>
          item.id === id && item.status === 'pending' ? { ...item, status: 'todo' } : item,
        ),
      }));
      return true;
    },
    [state.chores],
  );

  const rejectAllChores = useCallback((): number => {
    const count = state.chores.filter((item) => item.status === 'pending').length;
    if (count === 0) return 0;

    setState((current) => ({
      ...current,
      chores: current.chores.map((item) =>
        item.status === 'pending' ? { ...item, status: 'todo' } : item,
      ),
    }));
    return count;
  }, [state.chores]);

  const addToGoal = useCallback((id: string, amount: number) => {
    setState((current) => {
      const goal = current.goals.find((item) => item.id === id);
      if (!goal || !Number.isFinite(amount) || amount <= 0) return current;

      const contribution = round(Math.min(amount, goal.target - goal.saved));
      if (contribution <= 0 || contribution > current.balance) return current;

      return {
        ...current,
        balance: round(current.balance - contribution),
        goals: current.goals.map((item) =>
          item.id === id ? { ...item, saved: round(item.saved + contribution) } : item,
        ),
        transactions: [
          makeTransaction(`Saved for ${goal.title}`, -contribution),
          ...current.transactions,
        ],
      };
    });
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

    setState((current) => ({
      ...current,
      goals: [
        ...current.goals,
        {
          id: `goal-${Date.now()}`,
          title: trimmed,
          emoji: trimmedEmoji,
          target: round(target),
          saved: 0,
          targetDate: trimmedDate,
        },
      ],
    }));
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
    setState((current) => {
      const goal = current.goals.find((item) => item.id === id);
      if (!goal) return current;

      const refunded = round(goal.saved);
      return {
        ...current,
        balance: round(current.balance + refunded),
        goals: current.goals.filter((item) => item.id !== id),
        transactions:
          refunded > 0
            ? [makeTransaction(`Goal deleted: ${goal.title} (coins returned)`, refunded), ...current.transactions]
            : current.transactions,
      };
    });
  }, []);

  const spendCoins = useCallback(
    (amount: number, title: string): boolean => {
      if (!Number.isFinite(amount) || amount <= 0 || amount > state.balance) return false;

      setState((current) => {
        if (amount > current.balance) return current;
        return {
          ...current,
          balance: round(current.balance - amount),
          transactions: [makeTransaction(title, -amount), ...current.transactions],
        };
      });
      return true;
    },
    [state.balance],
  );

  const claimInterest = useCallback((): number => {
    const eligible = Math.max(
      0,
      round(getTotalSaved(state.goals) - state.interestClaimedOnSavings),
    );
    const interest = calculateInterest(eligible);
    if (interest <= 0) return 0;

    setState((current) => {
      const totalSaved = getTotalSaved(current.goals);
      const currentEligible = Math.max(
        0,
        round(totalSaved - current.interestClaimedOnSavings),
      );
      const currentInterest = calculateInterest(currentEligible);
      if (currentInterest <= 0) return current;

      return {
        ...current,
        balance: round(current.balance + currentInterest),
        totalInterest: round(current.totalInterest + currentInterest),
        interestClaimedOnSavings: totalSaved,
        transactions: [
          makeTransaction('Savings interest', currentInterest),
          ...current.transactions,
        ],
      };
    });
    return interest;
  }, [state.goals, state.interestClaimedOnSavings]);

  const resetDemoData = useCallback(() => {
    setState(createInitialState());
  }, []);

  const value = useMemo<KidFinContextValue>(
    () => ({
      ...state,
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
      spendCoins,
      claimInterest,
      resetDemoData,
    }),
    [
      state,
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
      spendCoins,
      claimInterest,
      resetDemoData,
    ],
  );

  return <KidFinContext.Provider value={value}>{children}</KidFinContext.Provider>;
}

export function useKidFin(): KidFinContextValue {
  const context = useContext(KidFinContext);
  if (!context) {
    throw new Error('useKidFin must be used inside a KidFinProvider');
  }
  return context;
}

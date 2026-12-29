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
        reward: 6,
        completed: false,
      },
      {
        id: 'chore-2',
        title: 'Watering plants',
        description: 'Give the houseplants a drink and check the soil.',
        reward: 4,
        completed: false,
      },
      {
        id: 'chore-3',
        title: 'Arranging books',
        description: 'Put your books back on the shelves in neat order.',
        reward: 3,
        completed: false,
      },
      {
        id: 'chore-4',
        title: 'Completing homework',
        description: 'Finish your school homework and check your answers.',
        reward: 8,
        completed: false,
      },
    ],
    goals: [
      { id: 'goal-1', title: 'New bike', emoji: '🚲', target: 150, saved: 65 },
      { id: 'goal-2', title: 'Game controller', emoji: '🎮', target: 80, saved: 20 },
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

  const completeChore = useCallback((id: string) => {
    setState((current) => {
      const chore = current.chores.find((item) => item.id === id);
      if (!chore || chore.completed) return current;

      return {
        ...current,
        balance: round(current.balance + chore.reward),
        chores: current.chores.map((item) =>
          item.id === id ? { ...item, completed: true } : item,
        ),
        transactions: [makeTransaction(chore.title, chore.reward), ...current.transactions],
      };
    });
  }, []);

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

  const addGoal = useCallback((title: string, target: number) => {
    const trimmed = title.trim();
    if (!trimmed || !Number.isFinite(target) || target <= 0) return;

    setState((current) => ({
      ...current,
      goals: [
        ...current.goals,
        {
          id: `goal-${Date.now()}`,
          title: trimmed,
          emoji: '⭐',
          target: round(target),
          saved: 0,
        },
      ],
    }));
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
    () => ({ ...state, completeChore, addToGoal, addGoal, spendCoins, claimInterest, resetDemoData }),
    [state, completeChore, addToGoal, addGoal, spendCoins, claimInterest, resetDemoData],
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

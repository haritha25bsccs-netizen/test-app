import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { daysAgoISO } from '../utilities';
import type { KidFinContextValue, Transaction } from './types';

type KidFinState = Pick<
  KidFinContextValue,
  'balance' | 'chores' | 'goals' | 'transactions'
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
    chores: [
      { id: 'chore-1', title: 'Make the bed', reward: 3, completed: true },
      { id: 'chore-2', title: 'Walk the dog', reward: 5, completed: false },
      { id: 'chore-3', title: 'Sort the recycling', reward: 4, completed: false },
      { id: 'chore-4', title: 'Practice piano', reward: 6, completed: false },
    ],
    goals: [
      { id: 'goal-1', title: 'New bike', emoji: '🚲', target: 150, saved: 65 },
      { id: 'goal-2', title: 'Game controller', emoji: '🎮', target: 80, saved: 20 },
    ],
    transactions: [
      makeTransaction('Weekly allowance', 10),
      { id: 'tx-2', title: 'Make the bed', amount: 3, date: daysAgoISO(1) },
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
        balance: round(current.balance + chore.reward),
        chores: current.chores.map((item) =>
          item.id === id ? { ...item, completed: true } : item,
        ),
        goals: current.goals,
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
        balance: round(current.balance - contribution),
        chores: current.chores,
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

  const resetDemoData = useCallback(() => {
    setState(createInitialState());
  }, []);

  const value = useMemo<KidFinContextValue>(
    () => ({ ...state, completeChore, addToGoal, addGoal, resetDemoData }),
    [state, completeChore, addToGoal, addGoal, resetDemoData],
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

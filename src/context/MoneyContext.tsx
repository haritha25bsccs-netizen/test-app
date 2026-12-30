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

import { loadChildData, saveChildData } from '../utilities';
import { useAuth } from './AuthContext';
import {
  applyMoneyAction,
  createInitialState,
  localDateISO,
  normalizeLoadedState,
  type MoneyAction,
  type MoneyActionResult,
  type MoneyState,
} from './moneyLogic';
import type { KidFinContextValue } from './types';

const MoneyContext = createContext<KidFinContextValue | null>(null);

let txCounter = 0;

function nextTxId(prefix = 'tx'): string {
  txCounter += 1;
  return `${prefix}-${Date.now()}-${txCounter}`;
}

export function MoneyProvider({ children }: { children: ReactNode }) {
  const { user, isLoading: authLoading } = useAuth();
  const [state, setState] = useState<MoneyState>(() => createInitialState());
  const [hydratedKey, setHydratedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Tracks the latest queued state so rapid sequential actions never read stale data.
  const pendingStateRef = useRef(state);
  const lastPersistedRef = useRef<{ key: string; state: MoneyState } | null>(null);
  const writeQueueRef = useRef<Promise<void>>(Promise.resolve());

  const storageKey = user?.email ? user.email.trim().toLowerCase() : null;
  // Expose loading immediately on user change so no previous child's/seed data flashes.
  const needsHydration = authLoading || Boolean(storageKey && hydratedKey !== storageKey);
  const isLoading = loading || needsHydration;

  // Serialized writes guarantee AsyncStorage receives updates in the exact order they happened.
  const persist = useCallback((key: string, data: MoneyState) => {
    if (lastPersistedRef.current?.key === key && lastPersistedRef.current.state === data) return;
    lastPersistedRef.current = { key, state: data };
    writeQueueRef.current = writeQueueRef.current
      .catch(() => undefined)
      .then(() => saveChildData(key, data))
      .catch(() => {
        // Storage failures should not break the in-memory session.
      });
  }, []);

  useEffect(() => {
    let active = true;

    if (authLoading) {
      return () => {
        active = false;
      };
    }

    if (!storageKey) {
      const fresh = createInitialState();
      pendingStateRef.current = fresh;
      setState(fresh);
      setHydratedKey(null);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    setHydratedKey(null);
    setLoading(true);
    (async () => {
      const stored = await loadChildData(storageKey);
      if (!active) return;
      const normalized = normalizeLoadedState(stored) ?? createInitialState();
      pendingStateRef.current = normalized;
      setState(normalized);
      setHydratedKey(storageKey);
      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [storageKey, authLoading]);

  useEffect(() => {
    if (storageKey && hydratedKey === storageKey) {
      persist(storageKey, state);
    }
  }, [storageKey, hydratedKey, state, persist]);

  const apply = useCallback((build: (now: string) => MoneyAction): MoneyActionResult => {
    const result = applyMoneyAction(pendingStateRef.current, build(new Date().toISOString()));
    pendingStateRef.current = result.state;
    setState(result.state);
    return result;
  }, []);

  const submitChore = useCallback(
    (id: string): boolean => apply(() => ({ type: 'submitChore', id })).ok,
    [apply],
  );

  const submitAllChores = useCallback(
    (): number => apply(() => ({ type: 'submitAllChores' })).count ?? 0,
    [apply],
  );

  const approveChore = useCallback(
    (id: string): boolean =>
      apply((now) => ({ type: 'approveChore', id, txId: nextTxId('tx'), now })).ok,
    [apply],
  );

  const approveAllChores = useCallback(
    (): number =>
      apply((now) => ({ type: 'approveAllChores', txId: nextTxId('tx'), now })).count ?? 0,
    [apply],
  );

  const rejectChore = useCallback(
    (id: string): boolean => apply(() => ({ type: 'rejectChore', id })).ok,
    [apply],
  );

  const rejectAllChores = useCallback(
    (): number => apply(() => ({ type: 'rejectAllChores' })).count ?? 0,
    [apply],
  );

  const addToGoal = useCallback(
    (id: string, amount: number): void => {
      apply((now) => ({ type: 'addToGoal', id, amount, txId: nextTxId('tx'), now }));
    },
    [apply],
  );

  const addParentMatch = useCallback(
    (goalId: string, amount: number): boolean =>
      apply((now) => ({ type: 'addParentMatch', goalId, amount, now })).ok,
    [apply],
  );

  const addGoal = useCallback(
    (title: string, target: number, emoji: string, targetDate: string): void => {
      apply(() => ({
        type: 'addGoal',
        id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title,
        target,
        emoji,
        targetDate,
        todayISO: localDateISO(new Date()),
      }));
    },
    [apply],
  );

  const updateGoal = useCallback(
    (
      id: string,
      updates: { title: string; target: number; emoji: string; targetDate: string },
    ): void => {
      apply(() => ({
        type: 'updateGoal',
        id,
        updates,
        todayISO: localDateISO(new Date()),
      }));
    },
    [apply],
  );

  const deleteGoal = useCallback(
    (id: string): void => {
      apply((now) => ({ type: 'deleteGoal', id, txId: nextTxId('tx'), now }));
    },
    [apply],
  );

  const spendCoins = useCallback(
    (amount: number, title: string): boolean =>
      apply((now) => ({
        type: 'spendCoins',
        amount,
        title,
        txId: nextTxId('tx'),
        now,
      })).ok,
    [apply],
  );

  const claimInterest = useCallback(
    (): number => apply((now) => ({ type: 'claimInterest', txId: nextTxId('tx'), now })).amount ?? 0,
    [apply],
  );

  const resetDemoData = useCallback((): void => {
    const fresh = createInitialState();
    pendingStateRef.current = fresh;
    setState(fresh);
    if (storageKey) persist(storageKey, fresh);
  }, [storageKey, persist]);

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

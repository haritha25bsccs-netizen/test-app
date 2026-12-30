import {
  calculateInterest,
  DEFAULT_INTEREST_RATE,
  DEFAULT_INTEREST_PERIODS,
  getTotalSaved,
  getTransactionKind,
} from '../utilities/calculations';
import { daysAgoISO, isValidISODate, localDateISO } from '../utilities/format';
import type { Chore, Goal, MoneyContextValue, Transaction, TransactionKind } from './types';

export type MoneyState = Pick<
  MoneyContextValue,
  | 'balance'
  | 'totalInterest'
  | 'interestClaimedOnSavings'
  | 'chores'
  | 'goals'
  | 'transactions'
>;

export type GoalUpdates = {
  title: string;
  target: number;
  emoji: string;
  targetDate: string;
};

export type MoneyAction =
  | { type: 'submitChore'; id: string }
  | { type: 'submitAllChores' }
  | { type: 'approveChore'; id: string; txId: string; now: string }
  | { type: 'approveAllChores'; txId: string; now: string }
  | { type: 'rejectChore'; id: string }
  | { type: 'rejectAllChores' }
  | { type: 'addToGoal'; id: string; amount: number; txId: string; now: string }
  | { type: 'addParentMatch'; goalId: string; amount: number; now: string }
  | { type: 'addGoal'; id: string; title: string; target: number; emoji: string; targetDate: string; todayISO: string }
  | { type: 'updateGoal'; id: string; updates: GoalUpdates; todayISO: string }
  | { type: 'deleteGoal'; id: string; txId: string; now: string }
  | { type: 'spendCoins'; amount: number; title: string; txId: string; now: string }
  | { type: 'claimInterest'; txId: string; now: string };

export type MoneyActionResult = {
  state: MoneyState;
  ok: boolean;
  count?: number;
  amount?: number;
};

const VALID_KINDS: TransactionKind[] = [
  'earned',
  'saved',
  'spent',
  'interest',
  'parent_match',
  'refund',
];

export function round(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function safeAmount(amount: number): number {
  return Number.isFinite(amount) ? round(amount) : 0;
}

function clampNonNegative(amount: number): number {
  return Math.max(0, safeAmount(amount));
}

function makeTransaction(
  id: string,
  title: string,
  amount: number,
  date: string,
  kind: TransactionKind,
): Transaction {
  return { id, title, amount: safeAmount(amount), date, kind };
}

function prependTransaction(transactions: Transaction[], transaction: Transaction): Transaction[] {
  if (transactions.some((item) => item.id === transaction.id)) return transactions;
  return [transaction, ...transactions];
}

export { localDateISO };

function dateDaysFromNow(days: number, now: Date): string {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  return localDateISO(date);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function isValidKind(value: unknown): value is TransactionKind {
  return typeof value === 'string' && VALID_KINDS.includes(value as TransactionKind);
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

export function normalizeTransaction(value: unknown): Transaction | null {
  if (!value || typeof value !== 'object') return null;
  const v = value as Partial<Transaction>;
  if (
    typeof v.id !== 'string' ||
    typeof v.title !== 'string' ||
    !isFiniteNumber(v.amount) ||
    typeof v.date !== 'string'
  ) {
    return null;
  }
  const transaction: Transaction = {
    id: v.id,
    title: v.title,
    amount: round(v.amount),
    date: v.date,
  };
  // Keep an explicit valid kind; otherwise classify legacy stored data.
  if (isValidKind(v.kind)) transaction.kind = v.kind;
  else transaction.kind = getTransactionKind(transaction);
  return transaction;
}

export function normalizeLoadedState(value: unknown): MoneyState | null {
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
    balance: clampNonNegative(v.balance),
    totalInterest: clampNonNegative(v.totalInterest),
    interestClaimedOnSavings: clampNonNegative(v.interestClaimedOnSavings),
    chores,
    goals,
    transactions,
  };
}

/**
 * Demo state is internally consistent:
 * total earned (140.5) - total savings transfers (98) - spending (0) + interest (0) = balance (42.5),
 * and current goal savings (98) equal the sum of recorded savings transactions.
 */
export function createInitialState(now: Date = new Date()): MoneyState {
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
      { id: 'goal-1', title: 'Bicycle', emoji: '🚲', target: 150, saved: 65, targetDate: dateDaysFromNow(90, now) },
      { id: 'goal-2', title: 'Toy', emoji: '🧸', target: 30, saved: 10, targetDate: dateDaysFromNow(30, now) },
      { id: 'goal-3', title: 'Story book', emoji: '📚', target: 20, saved: 8, targetDate: dateDaysFromNow(21, now) },
      { id: 'goal-4', title: 'School Bag', emoji: '🎒', target: 45, saved: 15, targetDate: dateDaysFromNow(45, now) },
    ],
    transactions: [
      makeTransaction('tx-seed-1', 'Weekly allowance', 10, daysAgoISO(0), 'earned'),
      makeTransaction('tx-seed-2', 'Weekly chore bonus', 3, daysAgoISO(1), 'earned'),
      makeTransaction('tx-seed-3', 'Saved for Bicycle', -65, daysAgoISO(2), 'saved'),
      makeTransaction('tx-seed-4', 'Saved for Toy', -10, daysAgoISO(3), 'saved'),
      makeTransaction('tx-seed-5', 'Saved for Story book', -8, daysAgoISO(4), 'saved'),
      makeTransaction('tx-seed-6', 'Saved for School Bag', -15, daysAgoISO(5), 'saved'),
      makeTransaction('tx-seed-7', 'Starting coins', 127.5, daysAgoISO(6), 'earned'),
    ],
  };
}

function parseTargetDate(dateString: string): Date | null {
  if (!isValidISODate(dateString)) return null;
  return new Date(`${dateString}T00:00:00`);
}

/**
 * Single pure transition function for every coin/chore/goal mutation.
 * Applying actions atomically prevents duplicate rewards, negative balances,
 * mismatched summaries, and misleading return values.
 */
export function applyMoneyAction(state: MoneyState, action: MoneyAction): MoneyActionResult {
  switch (action.type) {
    case 'submitChore': {
      const chore = state.chores.find((item) => item.id === action.id);
      if (!chore || chore.status !== 'todo') return { state, ok: false };
      return {
        state: {
          ...state,
          chores: state.chores.map((item) =>
            item.id === action.id ? { ...item, status: 'pending' } : item,
          ),
        },
        ok: true,
      };
    }

    case 'submitAllChores': {
      const todo = state.chores.filter((item) => item.status === 'todo');
      if (todo.length === 0) return { state, ok: true, count: 0 };
      return {
        state: {
          ...state,
          chores: state.chores.map((item) =>
            item.status === 'todo' ? { ...item, status: 'pending' } : item,
          ),
        },
        ok: true,
        count: todo.length,
      };
    }

    case 'approveChore': {
      const chore = state.chores.find((item) => item.id === action.id);
      if (!chore || chore.status !== 'pending') return { state, ok: false };
      const reward = clampNonNegative(chore.reward);
      return {
        state: {
          ...state,
          balance: reward > 0 ? round(state.balance + reward) : state.balance,
          chores: state.chores.map((item) =>
            item.id === action.id ? { ...item, status: 'approved' } : item,
          ),
          transactions:
            reward > 0
              ? prependTransaction(
                  state.transactions,
                  makeTransaction(action.txId, chore.title, reward, action.now, 'earned'),
                )
              : state.transactions,
        },
        ok: true,
        amount: reward,
      };
    }

    case 'approveAllChores': {
      const pending = state.chores.filter((item) => item.status === 'pending');
      if (pending.length === 0) return { state, ok: true, count: 0, amount: 0 };
      const reward = round(pending.reduce((sum, item) => sum + clampNonNegative(item.reward), 0));
      return {
        state: {
          ...state,
          balance: reward > 0 ? round(state.balance + reward) : state.balance,
          chores: state.chores.map((item) =>
            item.status === 'pending' ? { ...item, status: 'approved' } : item,
          ),
          transactions:
            reward > 0
              ? prependTransaction(
                  state.transactions,
                  makeTransaction(
                    action.txId,
                    `${pending.length} approved chores`,
                    reward,
                    action.now,
                    'earned',
                  ),
                )
              : state.transactions,
        },
        ok: true,
        count: pending.length,
        amount: reward,
      };
    }

    case 'rejectChore': {
      const chore = state.chores.find((item) => item.id === action.id);
      if (!chore || chore.status !== 'pending') return { state, ok: false };
      return {
        state: {
          ...state,
          chores: state.chores.map((item) =>
            item.id === action.id ? { ...item, status: 'todo' } : item,
          ),
        },
        ok: true,
      };
    }

    case 'rejectAllChores': {
      const pending = state.chores.filter((item) => item.status === 'pending');
      if (pending.length === 0) return { state, ok: true, count: 0 };
      return {
        state: {
          ...state,
          chores: state.chores.map((item) =>
            item.status === 'pending' ? { ...item, status: 'todo' } : item,
          ),
        },
        ok: true,
        count: pending.length,
      };
    }

    case 'addToGoal': {
      const goal = state.goals.find((item) => item.id === action.id);
      const requested = safeAmount(action.amount);
      if (!goal || requested <= 0 || requested > state.balance) return { state, ok: false };
      const remaining = round(goal.target - goal.saved);
      const contribution = round(Math.min(requested, remaining, state.balance));
      if (contribution <= 0) return { state, ok: false };
      return {
        state: {
          ...state,
          balance: clampNonNegative(round(state.balance - contribution)),
          goals: state.goals.map((item) =>
            item.id === action.id
              ? { ...item, saved: clampNonNegative(round(item.saved + contribution)) }
              : item,
          ),
          transactions: prependTransaction(
            state.transactions,
            makeTransaction(action.txId, `Saved for ${goal.title}`, -contribution, action.now, 'saved'),
          ),
        },
        ok: true,
        amount: contribution,
      };
    }

    case 'addParentMatch': {
      const goal = state.goals.find((item) => item.id === action.goalId);
      const requested = safeAmount(action.amount);
      if (!goal || requested <= 0 || requested > state.balance) return { state, ok: false };
      const remaining = round(goal.target - goal.saved);
      if (requested > remaining) return { state, ok: false };

      // Deterministic id prevents duplicate matching contributions for the same goal/amount.
      const matchKey = `parent-match:${action.goalId}:${requested.toFixed(2)}`;
      if (state.transactions.some((item) => item.id === matchKey)) return { state, ok: false };

      return {
        state: {
          ...state,
          balance: clampNonNegative(round(state.balance - requested)),
          goals: state.goals.map((item) =>
            item.id === action.goalId
              ? { ...item, saved: clampNonNegative(round(item.saved + requested)) }
              : item,
          ),
          transactions: prependTransaction(
            state.transactions,
            makeTransaction(matchKey, `Parent match for ${goal.title}`, -requested, action.now, 'parent_match'),
          ),
        },
        ok: true,
        amount: requested,
      };
    }

    case 'addGoal': {
      const trimmed = action.title.trim();
      const emoji = action.emoji.trim();
      const targetDate = action.targetDate.trim();
      const target = safeAmount(action.target);
      const parsedDate = parseTargetDate(targetDate);
      const today = parseTargetDate(action.todayISO);
      if (
        !trimmed ||
        trimmed.length < 2 ||
        target <= 0 ||
        !emoji ||
        !parsedDate ||
        !today ||
        parsedDate < today
      ) {
        return { state, ok: false };
      }

      const goal: Goal = {
        id: action.id,
        title: trimmed,
        emoji,
        target,
        saved: 0,
        targetDate,
      };
      return { state: { ...state, goals: [...state.goals, goal] }, ok: true };
    }

    case 'updateGoal': {
      const goal = state.goals.find((item) => item.id === action.id);
      if (!goal) return { state, ok: false };
      const trimmed = action.updates.title.trim();
      const emoji = action.updates.emoji.trim();
      const targetDate = action.updates.targetDate.trim();
      const target = safeAmount(action.updates.target);
      const parsedDate = parseTargetDate(targetDate);
      const today = parseTargetDate(action.todayISO);
      if (
        !trimmed ||
        trimmed.length < 2 ||
        target <= 0 ||
        target < goal.saved ||
        !emoji ||
        !parsedDate ||
        !today ||
        (parsedDate < today && targetDate !== goal.targetDate)
      ) {
        return { state, ok: false };
      }

      return {
        state: {
          ...state,
          goals: state.goals.map((item) =>
            item.id === action.id
              ? { ...item, title: trimmed, emoji, target, targetDate }
              : item,
          ),
        },
        ok: true,
      };
    }

    case 'deleteGoal': {
      const goal = state.goals.find((item) => item.id === action.id);
      if (!goal) return { state, ok: false };
      const refunded = clampNonNegative(goal.saved);
      return {
        state: {
          ...state,
          balance: refunded > 0 ? round(state.balance + refunded) : state.balance,
          // Release previously claimed interest eligibility for refunded coins.
          interestClaimedOnSavings: clampNonNegative(
            round(state.interestClaimedOnSavings - refunded),
          ),
          goals: state.goals.filter((item) => item.id !== action.id),
          transactions:
            refunded > 0
              ? prependTransaction(
                  state.transactions,
                  makeTransaction(
                    action.txId,
                    `Goal deleted: ${goal.title} (coins returned)`,
                    refunded,
                    action.now,
                    'refund',
                  ),
                )
              : state.transactions,
        },
        ok: true,
        amount: refunded,
      };
    }

    case 'spendCoins': {
      const amount = safeAmount(action.amount);
      const title = action.title.trim();
      if (!title || amount <= 0 || amount > state.balance) return { state, ok: false };
      return {
        state: {
          ...state,
          balance: clampNonNegative(round(state.balance - amount)),
          transactions: prependTransaction(
            state.transactions,
            makeTransaction(action.txId, title, -amount, action.now, 'spent'),
          ),
        },
        ok: true,
        amount,
      };
    }

    case 'claimInterest': {
      const totalSaved = getTotalSaved(state.goals);
      const eligible = clampNonNegative(round(totalSaved - state.interestClaimedOnSavings));
      const interest = calculateInterest(eligible, {
        rate: DEFAULT_INTEREST_RATE,
        periods: DEFAULT_INTEREST_PERIODS,
      });
      if (interest <= 0) return { state, ok: false, amount: 0 };
      return {
        state: {
          ...state,
          balance: round(state.balance + interest),
          totalInterest: round(state.totalInterest + interest),
          interestClaimedOnSavings: totalSaved,
          transactions: prependTransaction(
            state.transactions,
            makeTransaction(action.txId, 'Savings interest', interest, action.now, 'interest'),
          ),
        },
        ok: true,
        amount: interest,
      };
    }
  }
}

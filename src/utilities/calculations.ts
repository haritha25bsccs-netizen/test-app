import type { Chore, Goal, Transaction, TransactionKind } from '../context/types';

export type { TransactionKind };

/**
 * Virtual educational interest settings.
 * These values are configurable for demos/learning and do not represent real money.
 */
export const DEFAULT_INTEREST_RATE = 0.05; // 5% virtual rate
export const DEFAULT_INTEREST_PERIODS = 1; // 1 time period
export const DEFAULT_COMPOUNDS_PER_PERIOD = 1;
export const SAVINGS_INTEREST_RATE = DEFAULT_INTEREST_RATE;

export type InterestOptions = {
  /** Virtual rate as a decimal (e.g. 0.05 = 5%). */
  rate?: number;
  /** Number of time periods (e.g. weeks/months/terms in this demo). */
  periods?: number;
};

export type CompoundInterestOptions = InterestOptions & {
  /** How many times interest is compounded per period. */
  compoundsPerPeriod?: number;
};

function roundCoins(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function normalizeMoney(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function normalizeRate(value: number | undefined): number {
  if (value === undefined) return DEFAULT_INTEREST_RATE;
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function normalizePeriods(value: number | undefined): number {
  if (value === undefined) return DEFAULT_INTEREST_PERIODS;
  if (!Number.isFinite(value) || value < 0) return 0;
  return value;
}

function normalizeCompoundsPerPeriod(value: number | undefined): number {
  if (value === undefined) return DEFAULT_COMPOUNDS_PER_PERIOD;
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.floor(value);
}

export function getGoalProgress(goal: Goal): number {
  if (goal.target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((goal.saved / goal.target) * 100)));
}

export function getTotalSaved(goals: Goal[]): number {
  return roundCoins(goals.reduce((sum, goal) => sum + goal.saved, 0));
}

const VALID_KINDS: TransactionKind[] = [
  'earned',
  'saved',
  'spent',
  'interest',
  'parent_match',
  'refund',
];

export function getTransactionKind(transaction: Transaction): TransactionKind {
  // Explicit kind is authoritative; fall back to title heuristics for legacy stored data.
  if (transaction.kind && VALID_KINDS.includes(transaction.kind)) {
    return transaction.kind;
  }

  const title = transaction.title.toLowerCase();
  if (transaction.amount >= 0) {
    if (title.includes('interest')) return 'interest';
    if (title.startsWith('goal deleted:')) return 'refund';
    return 'earned';
  }
  if (title.includes('parent match')) return 'parent_match';
  if (title.startsWith('saved for ')) return 'saved';
  return 'spent';
}

export function getTotalEarned(transactions: Transaction[]): number {
  // Earned coins from chores/rewards/allowance (positive transactions that are not virtual interest).
  return roundCoins(
    transactions
      .filter((transaction) => getTransactionKind(transaction) === 'earned')
      .reduce((sum, transaction) => sum + transaction.amount, 0),
  );
}

export function getTotalSpent(transactions: Transaction[]): number {
  return roundCoins(
    transactions
      .filter((transaction) => getTransactionKind(transaction) === 'spent')
      .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0),
  );
}

export function getTotalInterestEarned(transactions: Transaction[]): number {
  return roundCoins(
    transactions
      .filter((transaction) => getTransactionKind(transaction) === 'interest')
      .reduce((sum, transaction) => sum + Math.max(0, transaction.amount), 0),
  );
}

export function getTotalSavedByTransactions(transactions: Transaction[]): number {
  // Coins moved into savings (includes parent matching transfers recorded as savings movements).
  return roundCoins(
    transactions
      .filter((transaction) => {
        const kind = getTransactionKind(transaction);
        return kind === 'saved' || kind === 'parent_match';
      })
      .reduce((sum, transaction) => sum + Math.abs(transaction.amount), 0),
  );
}

export type FinancialSummary = {
  totalEarned: number;
  availableCoins: number;
  totalSavings: number;
  totalSpending: number;
  virtualInterest: number;
};

export function getFinancialSummary(input: {
  balance: number;
  goals: Goal[];
  transactions: Transaction[];
}): FinancialSummary {
  return {
    totalEarned: getTotalEarned(input.transactions),
    availableCoins: roundCoins(normalizeMoney(input.balance)),
    totalSavings: roundCoins(getTotalSaved(input.goals)),
    totalSpending: getTotalSpent(input.transactions),
    virtualInterest: getTotalInterestEarned(input.transactions),
  };
}

export function getChoreCounts(chores: Chore[]) {
  return chores.reduce(
    (counts, chore) => {
      counts[chore.status] += 1;
      return counts;
    },
    { todo: 0, pending: 0, approved: 0 },
  );
}

export function getRemainingChores(chores: Chore[]): number {
  return getChoreCounts(chores).todo;
}

/**
 * Simple interest (virtual/educational): principal * rate * periods.
 */
export function calculateSimpleInterest(principal: number, options: InterestOptions = {}): number {
  const p = normalizeMoney(principal);
  const rate = normalizeRate(options.rate);
  const periods = normalizePeriods(options.periods);
  if (p === 0 || rate === 0 || periods === 0) return 0;

  const interest = p * rate * periods;
  if (!Number.isFinite(interest) || interest < 0) return 0;
  return roundCoins(interest);
}

/**
 * Compound interest amount earned (virtual/educational).
 * Formula: principal * (1 + rate / n)^(n * periods) - principal
 */
export function calculateCompoundInterest(
  principal: number,
  options: CompoundInterestOptions = {},
): number {
  const p = normalizeMoney(principal);
  const rate = normalizeRate(options.rate);
  const periods = normalizePeriods(options.periods);
  const compoundsPerPeriod = normalizeCompoundsPerPeriod(options.compoundsPerPeriod);
  if (p === 0 || rate === 0 || periods === 0 || compoundsPerPeriod === 0) return 0;

  const amount = p * Math.pow(1 + rate / compoundsPerPeriod, compoundsPerPeriod * periods);
  const interest = amount - p;
  if (!Number.isFinite(interest) || interest < 0) return 0;
  return roundCoins(interest);
}

/**
 * Backward-compatible app interest calculation (simple virtual interest).
 */
export function calculateInterest(eligibleSavings: number, options: InterestOptions = {}): number {
  return calculateSimpleInterest(eligibleSavings, options);
}


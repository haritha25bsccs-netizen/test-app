export type AuthUser = {
  childName: string;
  parentName: string;
  email: string;
};

export type RegisterDetails = {
  childName: string;
  parentName: string;
  email: string;
  password: string;
};

export type AuthResult = { ok: true; user: AuthUser } | { ok: false; error: string };

export type ChoreStatus = 'todo' | 'pending' | 'approved';

export type Chore = {
  id: string;
  title: string;
  description: string;
  emoji: string;
  reward: number;
  status: ChoreStatus;
};

export type Goal = {
  id: string;
  title: string;
  emoji: string;
  target: number;
  saved: number;
  targetDate: string;
};

export type TransactionKind =
  | 'earned'
  | 'saved'
  | 'spent'
  | 'interest'
  | 'parent_match'
  | 'refund';

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
  /** Explicit classification so free-form descriptions never corrupt summaries. */
  kind?: TransactionKind;
};

export type MoneyContextValue = {
  balance: number;
  totalInterest: number;
  interestClaimedOnSavings: number;
  chores: Chore[];
  goals: Goal[];
  transactions: Transaction[];
  /** True while this child's saved data is being restored from AsyncStorage. */
  isLoading: boolean;
  submitChore: (id: string) => boolean;
  submitAllChores: () => number;
  approveChore: (id: string) => boolean;
  approveAllChores: () => number;
  rejectChore: (id: string) => boolean;
  rejectAllChores: () => number;
  addToGoal: (id: string, amount: number) => void;
  addGoal: (title: string, target: number, emoji: string, targetDate: string) => void;
  updateGoal: (
    id: string,
    updates: { title: string; target: number; emoji: string; targetDate: string },
  ) => void;
  deleteGoal: (id: string) => void;
  addParentMatch: (goalId: string, amount: number) => boolean;
  spendCoins: (amount: number, title: string) => boolean;
  claimInterest: () => number;
  resetDemoData: () => void;
};

// Backward-compatible alias.
export type KidFinContextValue = MoneyContextValue;


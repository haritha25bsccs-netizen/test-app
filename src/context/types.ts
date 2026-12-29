export type Chore = {
  id: string;
  title: string;
  description: string;
  reward: number;
  completed: boolean;
};

export type Goal = {
  id: string;
  title: string;
  emoji: string;
  target: number;
  saved: number;
};

export type Transaction = {
  id: string;
  title: string;
  amount: number;
  date: string;
};

export type KidFinContextValue = {
  balance: number;
  totalInterest: number;
  interestClaimedOnSavings: number;
  chores: Chore[];
  goals: Goal[];
  transactions: Transaction[];
  completeChore: (id: string) => void;
  addToGoal: (id: string, amount: number) => void;
  addGoal: (title: string, target: number) => void;
  spendCoins: (amount: number, title: string) => boolean;
  claimInterest: () => number;
  resetDemoData: () => void;
};

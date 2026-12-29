import type { Chore, Goal, Transaction } from '../context/types';

export const SAVINGS_INTEREST_RATE = 0.05;

export function getGoalProgress(goal: Goal): number {
  if (goal.target <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((goal.saved / goal.target) * 100)));
}

export function getTotalSaved(goals: Goal[]): number {
  return goals.reduce((sum, goal) => sum + goal.saved, 0);
}

export function getTotalEarned(transactions: Transaction[]): number {
  return transactions
    .filter((transaction) => transaction.amount > 0)
    .reduce((sum, transaction) => sum + transaction.amount, 0);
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

export function calculateInterest(eligibleSavings: number): number {
  if (eligibleSavings <= 0) return 0;
  return Math.round(eligibleSavings * SAVINGS_INTEREST_RATE * 100) / 100;
}

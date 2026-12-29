import type { Goal, Transaction } from '../context/types';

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

export function getRemainingChores(chores: { completed: boolean }[]): number {
  return chores.filter((chore) => !chore.completed).length;
}

export function formatCurrency(amount: number, symbol = '$'): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(amount).toFixed(2)}`;
}

export function formatSignedCurrency(amount: number, symbol = '$'): string {
  return amount >= 0 ? `+${formatCurrency(amount, symbol)}` : formatCurrency(amount, symbol);
}

export function formatDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function daysAgoISO(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

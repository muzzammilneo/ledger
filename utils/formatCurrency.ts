export function formatCurrency(amount: number, currency: string = 'USD'): string {
  const absAmount = Math.abs(amount);
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absAmount);
  } catch {
    return `$${absAmount.toFixed(2)}`;
  }
}

export function formatCurrencyWithSign(amount: number, type?: 'income' | 'expense' | 'transfer' | 'neutral'): string {
  const formatted = formatCurrency(Math.abs(amount));
  if (type === 'income') return `+${formatted}`;
  if (type === 'expense') return `-${formatted}`;
  return formatted;
}

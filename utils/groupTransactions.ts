import dayjs from 'dayjs';
import { GroupedTransaction, Transaction } from '../types';

export function groupTransactionsByDate(transactions: Transaction[]): GroupedTransaction[] {
  const sorted = [...transactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const groups: Record<string, Transaction[]> = {};

  for (const tx of sorted) {
    const date = dayjs(tx.date);
    const today = dayjs();
    let label: string;

    if (date.isSame(today, 'day')) {
      label = 'Today';
    } else if (date.isSame(today.subtract(1, 'day'), 'day')) {
      label = 'Yesterday';
    } else {
      label = date.format('MMM D, YYYY');
    }

    if (!groups[label]) groups[label] = [];
    groups[label].push(tx);
  }

  return Object.entries(groups).map(([dateLabel, txs]) => ({
    dateLabel,
    transactions: txs,
  }));
}

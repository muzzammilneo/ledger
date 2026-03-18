import { Transaction } from '../types';

export function recalculateAccountBalance(accountId: string, transactions: Transaction[]): number {
  return transactions.reduce((balance, tx) => {
    if (tx.fromAccountId === accountId) {
      if (tx.type === 'income') return balance + tx.amount;
      if (tx.type === 'expense') return balance - tx.amount;
      if (tx.type === 'transfer') return balance - tx.amount;
    }
    if (tx.toAccountId === accountId && tx.type === 'transfer') {
      return balance + tx.amount;
    }
    return balance;
  }, 0);
}

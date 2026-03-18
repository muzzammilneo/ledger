export type AccountType = 'cash' | 'bank' | 'savings' | 'wallet' | 'credit' | 'investment';

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  balance: number;
  color: string;
  icon: string;
  createdAt: string;
};

export type TransactionType = 'income' | 'expense' | 'transfer';

export type CategoryId = string;

export type Transaction = {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: CategoryId;
  fromAccountId: string;
  toAccountId: string | null;
  note: string;
  date: string;
  createdAt: string;
};

export type Category = {
  id: string;
  label: string;
  icon: string;
  color: string;
  type: 'expense' | 'income' | 'both';
};

export type GroupedTransaction = {
  dateLabel: string;
  transactions: Transaction[];
};

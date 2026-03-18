import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, TransactionType } from '../types';
import { useAccountStore } from './useAccountStore';
import dayjs from 'dayjs';

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    type: 'expense',
    amount: 5.40,
    categoryId: 'food',
    fromAccountId: 'acc-cash',
    toAccountId: null,
    note: 'Starbucks',
    date: dayjs().toISOString(),
    createdAt: dayjs().toISOString(),
  },
  {
    id: 'tx-2',
    type: 'income',
    amount: 3200,
    categoryId: 'salary',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Salary Payment',
    date: dayjs().subtract(2, 'day').toISOString(),
    createdAt: dayjs().subtract(2, 'day').toISOString(),
  },
  {
    id: 'tx-3',
    type: 'expense',
    amount: 14.99,
    categoryId: 'shopping',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Amazon Prime',
    date: dayjs().subtract(3, 'day').toISOString(),
    createdAt: dayjs().subtract(3, 'day').toISOString(),
  },
  {
    id: 'tx-4',
    type: 'expense',
    amount: 24.50,
    categoryId: 'transport',
    fromAccountId: 'acc-cash',
    toAccountId: null,
    note: 'Uber Trip',
    date: dayjs().subtract(4, 'day').toISOString(),
    createdAt: dayjs().subtract(4, 'day').toISOString(),
  },
  {
    id: 'tx-5',
    type: 'expense',
    amount: 12.00,
    categoryId: 'food',
    fromAccountId: 'acc-cash',
    toAccountId: null,
    note: "Joe's Pizza",
    date: dayjs().subtract(4, 'day').toISOString(),
    createdAt: dayjs().subtract(4, 'day').toISOString(),
  },
  {
    id: 'tx-6',
    type: 'expense',
    amount: 400,
    categoryId: 'food',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Food & Dining',
    date: dayjs().subtract(5, 'day').toISOString(),
    createdAt: dayjs().subtract(5, 'day').toISOString(),
  },
  {
    id: 'tx-7',
    type: 'expense',
    amount: 533.33,
    categoryId: 'rent',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Rent & Utilities',
    date: dayjs().subtract(6, 'day').toISOString(),
    createdAt: dayjs().subtract(6, 'day').toISOString(),
  },
  {
    id: 'tx-8',
    type: 'expense',
    amount: 200,
    categoryId: 'transport',
    fromAccountId: 'acc-cash',
    toAccountId: null,
    note: 'Transport',
    date: dayjs().subtract(7, 'day').toISOString(),
    createdAt: dayjs().subtract(7, 'day').toISOString(),
  },
  {
    id: 'tx-9',
    type: 'expense',
    amount: 200,
    categoryId: 'shopping',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Miscellaneous',
    date: dayjs().subtract(8, 'day').toISOString(),
    createdAt: dayjs().subtract(8, 'day').toISOString(),
  },
  {
    id: 'tx-10',
    type: 'income',
    amount: 5200,
    categoryId: 'salary',
    fromAccountId: 'acc-bank',
    toAccountId: null,
    note: 'Monthly Salary',
    date: dayjs().subtract(1, 'day').toISOString(),
    createdAt: dayjs().subtract(1, 'day').toISOString(),
  },
];

type TransactionStore = {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionsByAccount: (accountId: string) => Transaction[];
  getTransactionsByMonth: (year: number, month: number) => Transaction[];
  getTransactionsByType: (type: TransactionType) => Transaction[];
  getTotalByCategory: (month: number, year: number) => { categoryId: string; total: number }[];
  getMonthlyIncome: (month: number, year: number) => number;
  getMonthlyExpense: (month: number, year: number) => number;
};

export const useTransactionStore = create<TransactionStore>()(
  persist(
    (set, get) => ({
      transactions: SEED_TRANSACTIONS,

      addTransaction: (tx) => {
        const newTx: Transaction = {
          ...tx,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };

        const { updateAccountBalance } = useAccountStore.getState();

        if (tx.type === 'income') {
          updateAccountBalance(tx.fromAccountId, tx.amount);
        } else if (tx.type === 'expense') {
          updateAccountBalance(tx.fromAccountId, -tx.amount);
        } else if (tx.type === 'transfer' && tx.toAccountId) {
          updateAccountBalance(tx.fromAccountId, -tx.amount);
          updateAccountBalance(tx.toAccountId, tx.amount);
        }

        set((state) => ({ transactions: [newTx, ...state.transactions] }));
      },

      updateTransaction: (id, updates) => {
        const { updateAccountBalance } = useAccountStore.getState();
        const old = get().transactions.find((t) => t.id === id);

        if (old) {
          // reverse old effect
          if (old.type === 'income') updateAccountBalance(old.fromAccountId, -old.amount);
          else if (old.type === 'expense') updateAccountBalance(old.fromAccountId, old.amount);
          else if (old.type === 'transfer' && old.toAccountId) {
            updateAccountBalance(old.fromAccountId, old.amount);
            updateAccountBalance(old.toAccountId, -old.amount);
          }

          const updated = { ...old, ...updates };
          // apply new effect
          if (updated.type === 'income') updateAccountBalance(updated.fromAccountId, updated.amount);
          else if (updated.type === 'expense') updateAccountBalance(updated.fromAccountId, -updated.amount);
          else if (updated.type === 'transfer' && updated.toAccountId) {
            updateAccountBalance(updated.fromAccountId, -updated.amount);
            updateAccountBalance(updated.toAccountId, updated.amount);
          }
        }

        set((state) => ({
          transactions: state.transactions.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }));
      },

      deleteTransaction: (id) => {
        const { updateAccountBalance } = useAccountStore.getState();
        const tx = get().transactions.find((t) => t.id === id);

        if (tx) {
          if (tx.type === 'income') updateAccountBalance(tx.fromAccountId, -tx.amount);
          else if (tx.type === 'expense') updateAccountBalance(tx.fromAccountId, tx.amount);
          else if (tx.type === 'transfer' && tx.toAccountId) {
            updateAccountBalance(tx.fromAccountId, tx.amount);
            updateAccountBalance(tx.toAccountId, -tx.amount);
          }
        }

        set((state) => ({
          transactions: state.transactions.filter((t) => t.id !== id),
        }));
      },

      getTransactionsByAccount: (accountId) =>
        get().transactions.filter(
          (t) => t.fromAccountId === accountId || t.toAccountId === accountId
        ),

      getTransactionsByMonth: (year, month) =>
        get().transactions.filter((t) => {
          const d = new Date(t.date);
          return d.getFullYear() === year && d.getMonth() + 1 === month;
        }),

      getTransactionsByType: (type) =>
        get().transactions.filter((t) => t.type === type),

      getTotalByCategory: (month, year) => {
        const txs = get().getTransactionsByMonth(year, month).filter(
          (t) => t.type === 'expense'
        );
        const map: Record<string, number> = {};
        for (const tx of txs) {
          map[tx.categoryId] = (map[tx.categoryId] || 0) + tx.amount;
        }
        return Object.entries(map).map(([categoryId, total]) => ({ categoryId, total }));
      },

      getMonthlyIncome: (month, year) =>
        get()
          .getTransactionsByMonth(year, month)
          .filter((t) => t.type === 'income')
          .reduce((sum, t) => sum + t.amount, 0),

      getMonthlyExpense: (month, year) =>
        get()
          .getTransactionsByMonth(year, month)
          .filter((t) => t.type === 'expense')
          .reduce((sum, t) => sum + t.amount, 0),
    }),
    {
      name: 'transaction-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

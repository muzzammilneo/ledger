import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Account, AccountType } from '../types';
import 'react-native-get-random-values';

function generateId(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

const DEFAULT_ACCOUNTS: Account[] = [
  {
    id: 'acc-cash',
    name: 'Cash',
    type: 'cash',
    balance: 1200,
    color: '#5C6BC0',
    icon: 'cash',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'acc-bank',
    name: 'Checking Account',
    type: 'bank',
    balance: 8240.50,
    color: '#3498DB',
    icon: 'bank',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'acc-savings',
    name: 'Main Savings',
    type: 'savings',
    balance: 12410,
    color: '#F0A500',
    icon: 'piggy-bank',
    createdAt: new Date().toISOString(),
  },
];

type AccountStore = {
  accounts: Account[];
  addAccount: (account: Omit<Account, 'id' | 'createdAt'>) => void;
  updateAccount: (id: string, updates: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  getAccountById: (id: string) => Account | undefined;
  totalNetWorth: () => number;
  updateAccountBalance: (id: string, delta: number) => void;
};

export const useAccountStore = create<AccountStore>()(
  persist(
    (set, get) => ({
      accounts: DEFAULT_ACCOUNTS,

      addAccount: (account) => {
        const newAccount: Account = {
          ...account,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ accounts: [...state.accounts, newAccount] }));
      },

      updateAccount: (id, updates) => {
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, ...updates } : acc
          ),
        }));
      },

      deleteAccount: (id) => {
        set((state) => ({
          accounts: state.accounts.filter((acc) => acc.id !== id),
        }));
      },

      getAccountById: (id) => get().accounts.find((acc) => acc.id === id),

      totalNetWorth: () =>
        get().accounts.reduce((sum, acc) => sum + acc.balance, 0),

      updateAccountBalance: (id, delta) => {
        set((state) => ({
          accounts: state.accounts.map((acc) =>
            acc.id === id ? { ...acc, balance: acc.balance + delta } : acc
          ),
        }));
      },
    }),
    {
      name: 'account-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

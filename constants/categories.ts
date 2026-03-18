import { Category } from '../types';

export const EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', label: 'Food & Drink', icon: 'food', color: '#FF6B6B', type: 'expense' },
  { id: 'transport', label: 'Transport', icon: 'car', color: '#4ECDC4', type: 'expense' },
  { id: 'shopping', label: 'Shopping', icon: 'shopping', color: '#45B7D1', type: 'expense' },
  { id: 'health', label: 'Health', icon: 'heart-pulse', color: '#96CEB4', type: 'expense' },
  { id: 'entertainment', label: 'Entertainment', icon: 'television-play', color: '#FFEAA7', type: 'expense' },
  { id: 'education', label: 'Education', icon: 'school', color: '#DDA0DD', type: 'expense' },
  { id: 'bills', label: 'Bills', icon: 'file-document', color: '#F0A500', type: 'expense' },
  { id: 'rent', label: 'Rent', icon: 'home-city', color: '#778CA3', type: 'expense' },
  { id: 'personal', label: 'Personal', icon: 'account', color: '#FF8B94', type: 'expense' },
  { id: 'other', label: 'Other', icon: 'dots-horizontal', color: '#B0BEC5', type: 'expense' },
];

export const INCOME_CATEGORIES: Category[] = [
  { id: 'salary', label: 'Salary', icon: 'briefcase', color: '#2ECC71', type: 'income' },
  { id: 'freelance', label: 'Freelance', icon: 'laptop', color: '#00BCD4', type: 'income' },
  { id: 'investment', label: 'Investment', icon: 'trending-up', color: '#9C27B0', type: 'income' },
  { id: 'gift', label: 'Gift', icon: 'gift', color: '#FF4081', type: 'income' },
  { id: 'other_income', label: 'Other', icon: 'plus-circle', color: '#78909C', type: 'income' },
];

export const ALL_CATEGORIES: Category[] = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export const getCategoryById = (id: string): Category | undefined =>
  ALL_CATEGORIES.find((c) => c.id === id);

export const ACCOUNT_ICONS: { icon: string; label: string }[] = [
  { icon: 'cash', label: 'Cash' },
  { icon: 'bank', label: 'Bank' },
  { icon: 'piggy-bank', label: 'Savings' },
  { icon: 'wallet', label: 'Wallet' },
  { icon: 'credit-card', label: 'Credit' },
  { icon: 'trending-up', label: 'Investment' },
  { icon: 'shopping', label: 'Shopping' },
  { icon: 'home', label: 'Home' },
];

export const ACCOUNT_COLORS = [
  '#5C6BC0', '#E53935', '#43A047', '#FB8C00',
  '#8E24AA', '#00ACC1', '#6D4C41', '#546E7A',
];

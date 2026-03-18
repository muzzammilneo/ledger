import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAccountStore } from '../../store/useAccountStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';
import { Account } from '../../types';
import dayjs from 'dayjs';

function AccountRow({ account }: { account: Account }) {
  const getTransactionsByAccount = useTransactionStore((s) => s.getTransactionsByAccount);
  const deleteAccount = useAccountStore((s) => s.deleteAccount);

  const now = dayjs();
  const monthTxs = getTransactionsByAccount(account.id).filter((t) => {
    const d = dayjs(t.date);
    return d.month() === now.month() && d.year() === now.year();
  });

  const handleDelete = () => {
    Alert.alert(
      'Delete Account',
      monthTxs.length > 0
        ? `This account has ${monthTxs.length} transactions. Are you sure you want to delete it?`
        : 'Are you sure? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteAccount(account.id),
        },
      ]
    );
  };

  const isNegative = account.balance < 0;

  return (
    <Pressable
      style={({ pressed }) => [styles.accountRow, { opacity: pressed ? 0.8 : 1 }]}
      onPress={() => router.push(`/account/${account.id}` as any)}
      onLongPress={handleDelete}
      accessibilityLabel={`${account.name}, balance ${formatCurrency(account.balance)}`}
    >
      <View style={[styles.accIcon, { backgroundColor: account.color + '20' }]}>
        <MaterialCommunityIcons name={account.icon as any} size={22} color={account.color} />
      </View>
      <View style={styles.accInfo}>
        <Text style={styles.accName}>{account.name}</Text>
        <Text style={styles.accSub}>**** {account.type} • {monthTxs.length} txn this month</Text>
      </View>
      <View style={styles.accRight}>
        <Text style={[styles.accBalance, { color: isNegative ? Colors.expense : Colors.text }]}>
          {isNegative ? '-' : ''}{formatCurrency(Math.abs(account.balance))}
        </Text>
        <View style={styles.growthRow}>
          <MaterialCommunityIcons
            name={isNegative ? 'trending-down' : 'trending-up'}
            size={12}
            color={isNegative ? Colors.expense : Colors.income}
          />
          <Text style={[styles.growthText, { color: isNegative ? Colors.expense : Colors.income }]}>
            {isNegative ? '0.5%' : '1.8%'}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function AccountsScreen() {
  const accounts = useAccountStore((s) => s.accounts);
  const totalNetWorth = useAccountStore((s) => s.totalNetWorth);
  const getMonthlyIncome = useTransactionStore((s) => s.getMonthlyIncome);
  const getMonthlyExpense = useTransactionStore((s) => s.getMonthlyExpense);

  const now = dayjs();
  const month = now.month() + 1;
  const year = now.year();
  const income = getMonthlyIncome(month, year);
  const expense = getMonthlyExpense(month, year);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.menuBtn}>
          <MaterialCommunityIcons name="menu" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.title}>Accounts</Text>
        <Pressable style={styles.menuBtn}>
          <Ionicons name="notifications-outline" size={22} color={Colors.text} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Hero Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>TOTAL BALANCE</Text>
          <View style={styles.heroAmountRow}>
            <Text style={styles.heroAmount}>{formatCurrency(totalNetWorth())}</Text>
            <View style={styles.heroGrowthPill}>
              <Text style={styles.heroGrowthText}>+3.2%</Text>
            </View>
          </View>
          <View style={styles.heroStats}>
            <View style={styles.heroStatItem}>
              <Text style={styles.heroStatLabel}>MONTHLY INCOME</Text>
              <Text style={styles.heroStatValue}>{formatCurrency(income)}</Text>
            </View>
            <View style={[styles.heroStatItem, { marginLeft: Spacing.md }]}>
              <Text style={styles.heroStatLabel}>MONTHLY SPEND</Text>
              <Text style={styles.heroStatValue}>{formatCurrency(expense)}</Text>
            </View>
          </View>
        </View>

        {/* Portfolios */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Portfolios</Text>
            <Text style={styles.seeAll}>See All</Text>
          </View>
          {accounts.map((account) => (
            <View key={account.id} style={styles.rowWrapper}>
              <AccountRow account={account} />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* FAB */}
      <Pressable
        style={({ pressed }) => [styles.fab, { opacity: pressed ? 0.85 : 1 }]}
        onPress={() => router.push('/modals/add-account' as any)}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#fff" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  menuBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  heroCard: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.lg,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadows.cardLg,
  },
  heroLabel: {
    fontSize: FontSizes.xs,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: FontWeights.semibold,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  heroAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  heroAmount: {
    fontSize: FontSizes['3xl'],
    fontWeight: FontWeights.bold,
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  heroGrowthPill: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  heroGrowthText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: '#FFFFFF',
  },
  heroStats: {
    flexDirection: 'row',
  },
  heroStatItem: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    flex: 1,
  },
  heroStatLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: FontWeights.semibold,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  heroStatValue: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: '#FFFFFF',
  },
  section: {
    paddingHorizontal: Spacing.base,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  seeAll: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.primary,
  },
  rowWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.md,
    ...Shadows.card,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.base,
  },
  accIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  accInfo: { flex: 1 },
  accName: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  accSub: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  accRight: { alignItems: 'flex-end' },
  accBalance: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    marginBottom: 2,
  },
  growthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  growthText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.medium,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.fab,
  },
});

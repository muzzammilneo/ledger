import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { router } from 'expo-router';
import dayjs from 'dayjs';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useAccountStore } from '../../store/useAccountStore';
import { getCategoryById } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatCurrency';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../../constants/theme';
import { Transaction } from '../../types';

function TransactionItem({ item }: { item: Transaction }) {
  const category = getCategoryById(item.categoryId);
  const account = useAccountStore((s) => s.getAccountById)(item.fromAccountId);

  return (
    <View style={styles.txItem}>
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: (category?.color || Colors.primary) + '20' },
        ]}
      >
        <MaterialCommunityIcons
          name={(category?.icon || 'cash') as any}
          size={20}
          color={category?.color || Colors.primary}
        />
      </View>
      <View style={styles.txMiddle}>
        <Text style={styles.txNote} numberOfLines={1}>
          {item.note || category?.label || 'Transaction'}
        </Text>
        <Text style={styles.txSub}>
          {category?.label || ''} • {dayjs(item.date).format('MMM D')}
        </Text>
      </View>
      <Text
        style={[
          styles.txAmount,
          {
            color:
              item.type === 'income'
                ? Colors.income
                : item.type === 'expense'
                ? Colors.expense
                : Colors.transfer,
          },
        ]}
      >
        {item.type === 'income' ? '+' : item.type === 'expense' ? '-' : ''}
        {formatCurrency(item.amount)}
      </Text>
    </View>
  );
}

export default function RecentTransactions() {
  const transactions = useTransactionStore((s) => s.transactions);
  const recent = transactions.slice(0, 7);

  return (
    <View>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transactions</Text>
        <Pressable onPress={() => router.push('/(tabs)/transactions' as any)}>
          <Text style={styles.seeAll}>See All</Text>
        </Pressable>
      </View>

      {recent.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No transactions yet</Text>
        </View>
      ) : (
        recent.map((item) => (
          <View key={item.id} style={styles.itemWrapper}>
            <TransactionItem item={item} />
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  seeAll: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.primary,
  },
  itemWrapper: {
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.sm,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surface,
    ...Shadows.card,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  txMiddle: {
    flex: 1,
  },
  txNote: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  txSub: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  txAmount: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: FontSizes.base,
  },
});

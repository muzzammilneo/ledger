import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useAccountStore } from '../../store/useAccountStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { formatCurrency } from '../../utils/formatCurrency';
import TransactionItem from '../../components/transactions/TransactionItem';
import EmptyState from '../../components/ui/EmptyState';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';
import { Transaction } from '../../types';

export default function AccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const account = useAccountStore((s) => s.getAccountById)(id || '');
  const getTransactionsByAccount = useTransactionStore((s) => s.getTransactionsByAccount);

  const transactions = useMemo(
    () =>
      getTransactionsByAccount(id || '').sort(
        (a: Transaction, b: Transaction) => new Date(b.date).getTime() - new Date(a.date).getTime()
      ),
    [id]
  );

  if (!account) {
    return (
      <SafeAreaView style={styles.safe}>
        <EmptyState icon="alert-circle" title="Account not found" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}
           accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{account.name}</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Hero */}
      <View style={[styles.hero, { backgroundColor: account.color }]}>
        <View style={styles.heroIcon}>
          <MaterialCommunityIcons name={account.icon as any} size={30} color={account.color} />
        </View>
        <Text style={styles.heroName}>{account.name}</Text>
        <Text style={styles.heroBalance}>{formatCurrency(account.balance)}</Text>
        <Text style={styles.heroType}>
          {account.type.charAt(0).toUpperCase() + account.type.slice(1)} Account
        </Text>
        <Text style={styles.heroTxCount}>
          {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Transaction list */}
      <View style={styles.listContainer}>
        <Text style={styles.sectionTitle}>Transaction History</Text>
        {transactions.length === 0 ? (
          <EmptyState
            icon="receipt"
            title="No transactions"
            subtitle="No transactions found for this account"
          />
        ) : (
          <FlatList
            data={transactions}
            keyExtractor={(item: Transaction) => item.id}
            renderItem={({ item }: { item: Transaction }) => (
              <View style={styles.txWrapper}>
                <TransactionItem item={item} />
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 100 }}
            ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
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
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
  },
  hero: {
    marginHorizontal: Spacing.base,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.cardLg,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  heroName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: '#fff',
    marginBottom: 4,
  },
  heroBalance: {
    fontSize: FontSizes['3xl'],
    fontWeight: FontWeights.bold,
    color: '#fff',
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  heroType: {
    fontSize: FontSizes.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  heroTxCount: {
    fontSize: FontSizes.xs,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: Spacing.base,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  txWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    ...Shadows.card,
  },
});

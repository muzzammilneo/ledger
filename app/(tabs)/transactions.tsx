import React, { useState, useMemo } from 'react';
import { View, Text, SectionList, StyleSheet, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { useTransactionStore } from '../../store/useTransactionStore';
import { groupTransactionsByDate } from '../../utils/groupTransactions';
import TransactionItem from '../../components/transactions/TransactionItem';
import TransactionFilters, {
  FilterState,
  DEFAULT_FILTERS,
  getActiveFilterCount,
} from '../../components/transactions/TransactionFilters';
import EmptyState from '../../components/ui/EmptyState';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows } from '../../constants/theme';

export default function TransactionsScreen() {
  const transactions = useTransactionStore((s) => s.transactions);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);

  const activeCount = getActiveFilterCount(filters);

  const filtered = useMemo(() => {
    let result = [...transactions];

    // Type filter
    if (filters.type !== 'all') {
      result = result.filter((t) => t.type === filters.type);
    }

    // Account filter
    if (filters.accountIds.length > 0) {
      result = result.filter(
        (t) =>
          filters.accountIds.includes(t.fromAccountId) ||
          (t.toAccountId && filters.accountIds.includes(t.toAccountId))
      );
    }

    // Category filter
    if (filters.categoryIds.length > 0) {
      result = result.filter((t) => filters.categoryIds.includes(t.categoryId));
    }

    // Date range
    if (filters.dateRange === 'this_month') {
      const start = dayjs().startOf('month');
      result = result.filter((t) => dayjs(t.date).isAfter(start) || dayjs(t.date).isSame(start));
    } else if (filters.dateRange === 'last_month') {
      const start = dayjs().subtract(1, 'month').startOf('month');
      const end = dayjs().startOf('month');
      result = result.filter((t) => {
        const d = dayjs(t.date);
        return (d.isAfter(start) || d.isSame(start)) && d.isBefore(end);
      });
    }

    return result;
  }, [transactions, filters]);

  const grouped = useMemo(() => groupTransactionsByDate(filtered), [filtered]);

  const sections = grouped.map((g) => ({
    title: g.dateLabel,
    data: g.transactions,
  }));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        <Pressable
          style={styles.filterBtn}
          onPress={() => setShowFilters(true)}
          accessibilityLabel="Open transaction filters"
        >
          <MaterialCommunityIcons name="tune-variant" size={20} color={Colors.text} />
          {activeCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{activeCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="receipt"
          title="No transactions yet"
          subtitle={
            activeCount > 0
              ? 'No transactions match your filters. Try adjusting them.'
              : 'Add your first transaction using the + button'
          }
          actionLabel={activeCount > 0 ? 'Reset Filters' : undefined}
          onAction={activeCount > 0 ? () => setFilters(DEFAULT_FILTERS) : undefined}
        />
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
            </View>
          )}
          renderItem={({ item }) => (
            <View style={styles.itemWrapper}>
              <TransactionItem item={item} />
            </View>
          )}
          stickySectionHeadersEnabled={false}
          ItemSeparatorComponent={() => <View style={{ height: Spacing.sm }} />}
          SectionSeparatorComponent={() => <View style={{ height: Spacing.xs }} />}
          ListFooterComponent={() => <View style={{ height: 100 }} />}
        />
      )}

      <TransactionFilters
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onApply={setFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  title: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeText: {
    fontSize: 10,
    fontWeight: FontWeights.bold,
    color: '#fff',
  },
  listContent: {
    paddingHorizontal: Spacing.base,
  },
  sectionHeader: {
    paddingVertical: Spacing.sm,
    paddingTop: Spacing.base,
  },
  sectionTitle: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  itemWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    ...Shadows.card,
  },
});

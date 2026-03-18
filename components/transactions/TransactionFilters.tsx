import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAccountStore } from '../../store/useAccountStore';
import { ALL_CATEGORIES } from '../../constants/categories';
import { TransactionType } from '../../types';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';

export type FilterState = {
  type: TransactionType | 'all';
  accountIds: string[];
  categoryIds: string[];
  dateRange: 'this_month' | 'last_month' | 'all';
};

export const DEFAULT_FILTERS: FilterState = {
  type: 'all',
  accountIds: [],
  categoryIds: [],
  dateRange: 'all',
};

type Props = {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApply: (filters: FilterState) => void;
};

export function getActiveFilterCount(f: FilterState): number {
  let count = 0;
  if (f.type !== 'all') count++;
  if (f.accountIds.length > 0) count++;
  if (f.categoryIds.length > 0) count++;
  if (f.dateRange !== 'all') count++;
  return count;
}

export default function TransactionFilters({ visible, onClose, filters, onApply }: Props) {
  const [local, setLocal] = useState<FilterState>(filters);
  const accounts = useAccountStore((s) => s.accounts);

  const typePills: { value: TransactionType | 'all'; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'income', label: 'Income' },
    { value: 'expense', label: 'Expense' },
    { value: 'transfer', label: 'Transfer' },
  ];

  const dateRanges: { value: FilterState['dateRange']; label: string }[] = [
    { value: 'all', label: 'All Time' },
    { value: 'this_month', label: 'This Month' },
    { value: 'last_month', label: 'Last Month' },
  ];

  const toggleAccount = (id: string) => {
    setLocal((prev) => ({
      ...prev,
      accountIds: prev.accountIds.includes(id)
        ? prev.accountIds.filter((a) => a !== id)
        : [...prev.accountIds, id],
    }));
  };

  const toggleCategory = (id: string) => {
    setLocal((prev) => ({
      ...prev,
      categoryIds: prev.categoryIds.includes(id)
        ? prev.categoryIds.filter((c) => c !== id)
        : [...prev.categoryIds, id],
    }));
  };

  const handleReset = () => setLocal(DEFAULT_FILTERS);

  const handleApply = () => {
    onApply(local);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={styles.container}>
        {/* Handle + Header */}
        <View style={styles.dragHandle} />
        <View style={styles.header}>
          <Text style={styles.title}>Filters</Text>
          <Pressable onPress={onClose}>
            <MaterialCommunityIcons name="close" size={22} color={Colors.text} />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Type Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TRANSACTION TYPE</Text>
            <View style={styles.pillRow}>
              {typePills.map((p) => (
                <Pressable
                  key={p.value}
                  style={[styles.pill, local.type === p.value && styles.pillActive]}
                  onPress={() => setLocal((prev) => ({ ...prev, type: p.value }))}
                >
                  <Text style={[styles.pillText, local.type === p.value && styles.pillTextActive]}>
                    {p.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Date Range */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DATE RANGE</Text>
            <View style={styles.pillRow}>
              {dateRanges.map((d) => (
                <Pressable
                  key={d.value}
                  style={[styles.pill, local.dateRange === d.value && styles.pillActive]}
                  onPress={() => setLocal((prev) => ({ ...prev, dateRange: d.value }))}
                >
                  <Text style={[styles.pillText, local.dateRange === d.value && styles.pillTextActive]}>
                    {d.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Account Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>ACCOUNTS</Text>
            <View style={styles.pillRow}>
              {accounts.map((acc) => (
                <Pressable
                  key={acc.id}
                  style={[styles.pill, local.accountIds.includes(acc.id) && styles.pillActive]}
                  onPress={() => toggleAccount(acc.id)}
                >
                  <View style={[styles.accDot, { backgroundColor: acc.color }]} />
                  <Text
                    style={[
                      styles.pillText,
                      local.accountIds.includes(acc.id) && styles.pillTextActive,
                    ]}
                  >
                    {acc.name}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Category Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>CATEGORIES</Text>
            <View style={styles.pillRow}>
              {ALL_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.id}
                  style={[styles.pill, local.categoryIds.includes(cat.id) && styles.pillActive]}
                  onPress={() => toggleCategory(cat.id)}
                >
                  <MaterialCommunityIcons
                    name={cat.icon as any}
                    size={14}
                    color={local.categoryIds.includes(cat.id) ? '#fff' : cat.color}
                  />
                  <Text
                    style={[
                      styles.pillText,
                      local.categoryIds.includes(cat.id) && styles.pillTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </ScrollView>

        {/* Bottom Buttons */}
        <View style={styles.bottomRow}>
          <Pressable style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
          <Pressable style={styles.applyBtn} onPress={handleApply}>
            <Text style={styles.applyText}>Apply Filters</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.surface,
  },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  section: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.xl,
  },
  sectionLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    color: Colors.textSecondary,
    letterSpacing: 1.2,
    marginBottom: Spacing.md,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  pillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  pillText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.text,
  },
  pillTextActive: {
    color: '#FFFFFF',
    fontWeight: FontWeights.semibold,
  },
  accDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  bottomRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
    paddingTop: Spacing.md,
    gap: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  resetBtn: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
  },
  resetText: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
  },
  applyBtn: {
    flex: 2,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.md + 2,
    alignItems: 'center',
    ...Shadows.fab,
  },
  applyText: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: '#FFFFFF',
  },
});

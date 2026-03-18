import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { getCategoryById } from '../../constants/categories';
import { useAccountStore } from '../../store/useAccountStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { Transaction } from '../../types';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../constants/theme';

type Props = {
  item: Transaction;
  onPress?: (tx: Transaction) => void;
};

export default function TransactionItem({ item, onPress }: Props) {
  const category = getCategoryById(item.categoryId);
  const account = useAccountStore((s) => s.getAccountById)(item.fromAccountId);

  const amountColor =
    item.type === 'income' ? Colors.income : item.type === 'expense' ? Colors.expense : Colors.transfer;
  const prefix = item.type === 'income' ? '+' : item.type === 'expense' ? '-' : '';

  return (
    <Pressable
      style={({ pressed }) => [styles.container, { opacity: pressed ? 0.8 : 1 }]}
      onPress={() => onPress?.(item)}
    >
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
      <View style={styles.middle}>
        <Text style={styles.note} numberOfLines={1}>
          {item.note || category?.label || 'Transaction'}
        </Text>
        <Text style={styles.sub}>
          {category?.label || item.type} • {dayjs(item.date).format('MMM D')}
        </Text>
      </View>
      <Text style={[styles.amount, { color: amountColor }]}>
        {prefix}{formatCurrency(item.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  middle: {
    flex: 1,
  },
  note: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  sub: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  amount: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
  },
});

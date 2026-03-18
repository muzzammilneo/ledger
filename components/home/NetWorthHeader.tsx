import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  interpolate,
} from 'react-native-reanimated';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { useAccountStore } from '../../store/useAccountStore';
import { useTransactionStore } from '../../store/useTransactionStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../constants/theme';
import dayjs from 'dayjs';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function NetWorthHeader() {
  const accounts = useAccountStore((s) => s.accounts);
  const totalNetWorth = useAccountStore((s) => s.totalNetWorth);
  const getMonthlyIncome = useTransactionStore((s) => s.getMonthlyIncome);
  const getMonthlyExpense = useTransactionStore((s) => s.getMonthlyExpense);

  const now = dayjs();
  const month = now.month() + 1;
  const year = now.year();
  const monthlyIncome = getMonthlyIncome(month, year);
  const monthlyExpense = getMonthlyExpense(month, year);
  const netWorth = totalNetWorth();

  const animValue = useSharedValue(0);

  useEffect(() => {
    animValue.value = withTiming(1, { duration: 800 });
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: animValue.value,
    transform: [{ translateY: interpolate(animValue.value, [0, 1], [20, 0]) }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, animStyle]}>
        <Text style={styles.label}>Total Net Worth</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amount}>{formatCurrency(netWorth)}</Text>
          <View style={styles.growthPill}>
            <Text style={styles.growthText}>+2.4%</Text>
          </View>
        </View>

        <View style={styles.pillsRow}>
          <View style={[styles.statPill, styles.incomePill]}>
            <MaterialCommunityIcons name="arrow-up-circle" size={14} color={Colors.income} />
            <Text style={[styles.pillLabel, { color: Colors.income }]}>
              {formatCurrency(monthlyIncome)}
            </Text>
          </View>
          <View style={[styles.statPill, styles.expensePill]}>
            <MaterialCommunityIcons name="arrow-down-circle" size={14} color={Colors.expense} />
            <Text style={[styles.pillLabel, { color: Colors.expense }]}>
              {formatCurrency(monthlyExpense)}
            </Text>
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
    paddingTop: Spacing.base,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.background,
  },
  content: {},
  label: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    fontWeight: FontWeights.medium,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  amount: {
    fontSize: FontSizes['4xl'],
    fontWeight: FontWeights.bold,
    color: Colors.text,
    letterSpacing: -1,
  },
  growthPill: {
    backgroundColor: Colors.income + '20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  growthText: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.income,
  },
  pillsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  incomePill: {
    backgroundColor: Colors.income + '15',
  },
  expensePill: {
    backgroundColor: Colors.expense + '15',
  },
  pillLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
  },
});

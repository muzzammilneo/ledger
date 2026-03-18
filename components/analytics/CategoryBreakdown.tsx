import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';

type CategoryRow = {
  categoryId: string;
  label: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  transactionCount: number;
};

type Props = {
  data: CategoryRow[];
};

function AnimatedBar({ percentage, color }: { percentage: number; color: string }) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withTiming(percentage, { duration: 600 });
  }, [percentage]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value}%`,
    backgroundColor: color,
  }));

  return (
    <View style={barStyles.track}>
      <Animated.View style={[barStyles.fill, animatedStyle]} />
    </View>
  );
}

const barStyles = StyleSheet.create({
  track: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
    marginTop: 6,
    overflow: 'hidden',
  },
  fill: {
    height: 4,
    borderRadius: 2,
  },
});

export default function CategoryBreakdown({ data }: Props) {
  if (data.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No category data this month</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>CATEGORY BREAKDOWN</Text>
      {data.map((item) => (
        <View key={item.categoryId} style={styles.row}>
          <View style={[styles.colorBar, { backgroundColor: item.color }]} />
          <View style={[styles.iconBox, { backgroundColor: item.color + '20' }]}>
            <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color} />
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{item.label}</Text>
            <Text style={styles.pct}>{item.percentage}% of total</Text>
            <AnimatedBar percentage={item.percentage} color={item.color} />
          </View>
          <View style={styles.right}>
            <Text style={[styles.amount, { color: item.color }]}>
              {formatCurrency(item.amount)}
            </Text>
            <Text style={styles.txCount}>
              {item.transactionCount} txn{item.transactionCount !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.base,
  },
  title: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    color: Colors.textSecondary,
    letterSpacing: 1.2,
    marginBottom: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    overflow: 'hidden',
    ...Shadows.card,
  },
  colorBar: {
    width: 4,
    alignSelf: 'stretch',
    marginRight: Spacing.md,
    borderTopLeftRadius: BorderRadius.lg,
    borderBottomLeftRadius: BorderRadius.lg,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
  },
  pct: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    marginBottom: 2,
  },
  txCount: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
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

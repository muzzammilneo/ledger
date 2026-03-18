import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import Svg, { G, Path, Circle } from 'react-native-svg';
import dayjs from 'dayjs';
import { useTransactionStore } from '../../store/useTransactionStore';
import { getCategoryById } from '../../constants/categories';
import { formatCurrency } from '../../utils/formatCurrency';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_SIZE = SCREEN_WIDTH * 0.6;
const RADIUS = CHART_SIZE / 2;
const INNER_RADIUS = RADIUS * 0.6;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M', start.x, start.y,
    'A', r, r, 0, largeArc, 0, end.x, end.y,
    'L', cx, cy,
    'Z',
  ].join(' ');
}

function DonutChart({ data, total }: { data: { color: string; value: number; label: string }[]; total: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const cx = RADIUS;
  const cy = RADIUS;

  let cumulative = 0;
  const slices = data.map((d, i) => {
    const startAngle = (cumulative / total) * 360;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 360;
    return { ...d, startAngle, endAngle, index: i };
  });

  if (total === 0) {
    return (
      <View style={[donutStyles.container, { width: CHART_SIZE, height: CHART_SIZE }]}>
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          <Circle cx={cx} cy={cy} r={RADIUS - 4} fill="none" stroke={Colors.border} strokeWidth={28} />
        </Svg>
        <View style={donutStyles.center}>
          <Text style={donutStyles.centerLabel}>NO DATA</Text>
          <Text style={donutStyles.centerAmount}>$0.00</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[donutStyles.container, { width: CHART_SIZE, height: CHART_SIZE }]}>
      <Svg width={CHART_SIZE} height={CHART_SIZE}>
        {slices.map((slice) => (
          <Path
            key={slice.index}
            d={describeArc(cx, cy, RADIUS - (selected === slice.index ? 6 : 2), slice.startAngle, slice.endAngle)}
            fill={slice.color}
            opacity={selected !== null && selected !== slice.index ? 0.5 : 1}
            onPress={() => setSelected(selected === slice.index ? null : slice.index)}
          />
        ))}
        <Circle cx={cx} cy={cy} r={INNER_RADIUS} fill={Colors.background} />
      </Svg>
      <View style={donutStyles.center} pointerEvents="none">
        <Text style={donutStyles.centerLabel}>
          {selected !== null ? slices[selected]?.label.toUpperCase() : 'TOTAL SPENT'}
        </Text>
        <Text style={donutStyles.centerAmount}>
          {selected !== null
            ? formatCurrency(slices[selected]?.value || 0)
            : formatCurrency(total)}
        </Text>
      </View>
    </View>
  );
}

const donutStyles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: Spacing.lg,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  centerAmount: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
    letterSpacing: -0.5,
  },
});

export default function AnalyticsScreen() {
  const [selectedMonth, setSelectedMonth] = useState(dayjs());

  const getTotalByCategory = useTransactionStore((s) => s.getTotalByCategory);
  const getMonthlyIncome = useTransactionStore((s) => s.getMonthlyIncome);
  const getMonthlyExpense = useTransactionStore((s) => s.getMonthlyExpense);

  const month = selectedMonth.month() + 1;
  const year = selectedMonth.year();

  const categoryTotals = useMemo(() => getTotalByCategory(month, year), [month, year]);
  const totalExpense = useMemo(() => getMonthlyExpense(month, year), [month, year]);
  const totalIncome = useMemo(() => getMonthlyIncome(month, year), [month, year]);
  const net = totalIncome - totalExpense;

  const chartData = useMemo(() =>
    categoryTotals
      .filter((c) => c.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((c) => {
        const cat = getCategoryById(c.categoryId);
        return {
          label: cat?.label || c.categoryId,
          color: cat?.color || Colors.primary,
          value: c.total,
          icon: cat?.icon || 'dots-horizontal',
          categoryId: c.categoryId,
        };
      }),
    [categoryTotals]
  );

  const months = [
    selectedMonth.subtract(1, 'month'),
    selectedMonth,
    selectedMonth.add(1, 'month'),
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialCommunityIcons name="poll" size={22} color={Colors.primary} />
          <Text style={styles.title}>Analytics</Text>
        </View>
        <Pressable style={styles.iconBtn}>
          <MaterialCommunityIcons name="download-outline" size={20} color={Colors.text} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Month Selector */}
        <View style={styles.monthSelector}>
          {months.map((m, i) => {
            const isSelected = i === 1;
            return (
              <Pressable
                key={m.format('YYYY-MM')}
                style={[styles.monthTab, isSelected && styles.monthTabActive]}
                onPress={() => {
                  if (i === 0) setSelectedMonth((prev) => prev.subtract(1, 'month'));
                  if (i === 2) setSelectedMonth((prev) => prev.add(1, 'month'));
                }}
              >
                <Text style={[styles.monthText, isSelected && styles.monthTextActive]}>
                  {m.format('MMM')}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Donut Chart */}
        <DonutChart data={chartData} total={totalExpense} />

        {/* Summary Stats */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderLeftColor: Colors.income }]}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, { color: Colors.income }]}>{formatCurrency(totalIncome)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: Colors.expense }]}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, { color: Colors.expense }]}>{formatCurrency(totalExpense)}</Text>
          </View>
          <View style={[styles.summaryCard, { borderLeftColor: net >= 0 ? Colors.income : Colors.expense }]}>
            <Text style={styles.summaryLabel}>Net</Text>
            <Text style={[styles.summaryValue, { color: net >= 0 ? Colors.income : Colors.expense }]}>
              {net >= 0 ? '+' : ''}{formatCurrency(net)}
            </Text>
          </View>
        </View>

        {/* Category Breakdown */}
        <View style={styles.breakdownSection}>
          <Text style={styles.breakdownTitle}>CATEGORY BREAKDOWN</Text>

          {chartData.length === 0 ? (
            <View style={styles.emptyBreakdown}>
              <Text style={styles.emptyText}>No expenses this month</Text>
            </View>
          ) : (
            chartData.map((item) => {
              const pct = totalExpense > 0 ? Math.round((item.value / totalExpense) * 100) : 0;
              const txCount = useTransactionStore.getState()
                .getTransactionsByMonth(year, month)
                .filter((t) => t.categoryId === item.categoryId && t.type === 'expense').length;

              return (
                <View key={item.categoryId} style={styles.breakdownRow}>
                  <View style={[styles.categoryColorBar, { backgroundColor: item.color }]} />
                  <View style={[styles.categoryIcon, { backgroundColor: item.color + '20' }]}>
                    <MaterialCommunityIcons name={item.icon as any} size={18} color={item.color} />
                  </View>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryName}>{item.label}</Text>
                    <Text style={styles.categoryPct}>{pct}% of total</Text>
                  </View>
                  <View style={styles.categoryRight}>
                    <Text style={[styles.categoryAmount, { color: item.color }]}>
                      {formatCurrency(item.value)}
                    </Text>
                    <Text style={styles.categoryTxCount}>{txCount} transactions</Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Smart Insight */}
        {chartData.length > 0 && (
          <View style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <MaterialCommunityIcons name="lightbulb-on" size={14} color="#fff" />
              <Text style={styles.insightTitle}>SMART INSIGHT</Text>
            </View>
            <Text style={styles.insightText}>
              Your highest spending category is{' '}
              <Text style={{ fontWeight: FontWeights.bold }}>{chartData[0]?.label}</Text> at{' '}
              {formatCurrency(chartData[0]?.value || 0)} this month.
              {totalExpense > totalIncome
                ? ' Your expenses exceed income — consider reviewing your budget.'
                : ' Great job keeping expenses under control!'}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.card,
  },
  monthSelector: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    padding: 4,
    ...Shadows.card,
  },
  monthTab: {
    flex: 1,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  monthTabActive: {
    backgroundColor: Colors.primary,
  },
  monthText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textSecondary,
  },
  monthTextActive: {
    color: '#FFFFFF',
    fontWeight: FontWeights.semibold,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderLeftWidth: 3,
    ...Shadows.card,
  },
  summaryLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    fontWeight: FontWeights.medium,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.bold,
  },
  breakdownSection: {
    paddingHorizontal: Spacing.base,
  },
  breakdownTitle: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    color: Colors.textSecondary,
    letterSpacing: 1.2,
    marginBottom: Spacing.md,
  },
  breakdownRow: {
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
  categoryColorBar: {
    width: 4,
    alignSelf: 'stretch',
    marginRight: Spacing.md,
    borderTopLeftRadius: BorderRadius.lg,
    borderBottomLeftRadius: BorderRadius.lg,
  },
  categoryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  categoryInfo: { flex: 1 },
  categoryName: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    marginBottom: 2,
  },
  categoryPct: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  categoryRight: { alignItems: 'flex-end' },
  categoryAmount: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.bold,
    marginBottom: 2,
  },
  categoryTxCount: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
  },
  emptyBreakdown: {
    alignItems: 'center',
    paddingVertical: Spacing['2xl'],
  },
  emptyText: {
    fontSize: FontSizes.base,
    color: Colors.textSecondary,
  },
  insightCard: {
    margin: Spacing.base,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  insightTitle: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.bold,
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  insightText: {
    fontSize: FontSizes.sm,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 20,
  },
});

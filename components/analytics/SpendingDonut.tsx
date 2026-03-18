import React, { useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { formatCurrency } from '../../utils/formatCurrency';
import { Colors, FontSizes, FontWeights, Spacing } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CHART_SIZE = SCREEN_WIDTH * 0.58;
const RADIUS = CHART_SIZE / 2;
const INNER_RADIUS = RADIUS * 0.62;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeArc(
  cx: number, cy: number, r: number,
  startAngle: number, endAngle: number
) {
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

export type DonutSlice = {
  label: string;
  color: string;
  value: number;
};

type Props = {
  data: DonutSlice[];
  total: number;
  centerLabel?: string;
};

export default function SpendingDonut({ data, total, centerLabel = 'TOTAL SPENT' }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const cx = RADIUS;
  const cy = RADIUS;

  if (total === 0) {
    return (
      <View style={[styles.container, { width: CHART_SIZE, height: CHART_SIZE }]}
        accessibilityLabel="No spending data">
        <Svg width={CHART_SIZE} height={CHART_SIZE}>
          <Circle cx={cx} cy={cy} r={RADIUS - 4} fill="none" stroke={Colors.border} strokeWidth={28} />
        </Svg>
        <View style={styles.center}>
          <Text style={styles.centerLabel}>NO DATA</Text>
          <Text style={styles.centerAmount}>$0.00</Text>
        </View>
      </View>
    );
  }

  let cumulative = 0;
  const slices = data.map((d, i) => {
    const startAngle = (cumulative / total) * 360;
    cumulative += d.value;
    const endAngle = (cumulative / total) * 360;
    return { ...d, startAngle, endAngle, index: i };
  });

  return (
    <View style={[styles.container, { width: CHART_SIZE, height: CHART_SIZE }]}
      accessibilityLabel={`Spending donut chart, total ${formatCurrency(total)}`}>
      <Svg width={CHART_SIZE} height={CHART_SIZE}>
        {slices.map((slice) => (
          <Path
            key={slice.index}
            d={describeArc(
              cx, cy,
              RADIUS - (selected === slice.index ? 6 : 2),
              slice.startAngle,
              slice.endAngle
            )}
            fill={slice.color}
            opacity={selected !== null && selected !== slice.index ? 0.45 : 1}
            onPress={() => setSelected(selected === slice.index ? null : slice.index)}
          />
        ))}
        <Circle cx={cx} cy={cy} r={INNER_RADIUS} fill={Colors.background} />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={styles.centerLabel}>
          {selected !== null ? slices[selected]?.label.toUpperCase() : centerLabel}
        </Text>
        <Text style={styles.centerAmount}>
          {selected !== null
            ? formatCurrency(slices[selected]?.value || 0)
            : formatCurrency(total)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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

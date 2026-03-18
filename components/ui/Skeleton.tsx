import React, { useEffect } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { Colors, BorderRadius, Spacing, Shadows } from '../../constants/theme';

type SkeletonProps = {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
};

function SkeletonBox({ width, height, borderRadius = BorderRadius.md, style }: SkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: Colors.border,
        },
        animatedStyle,
        style,
      ]}
    />
  );
}

export function AccountCardSkeleton() {
  return (
    <View style={skeletonStyles.accountCard}>
      <SkeletonBox width={42} height={42} borderRadius={21} />
      <SkeletonBox width={80} height={12} style={{ marginTop: 12 }} />
      <SkeletonBox width={100} height={18} style={{ marginTop: 8 }} />
      <SkeletonBox width={50} height={10} style={{ marginTop: 6 }} />
    </View>
  );
}

export function TransactionItemSkeleton() {
  return (
    <View style={skeletonStyles.txItem}>
      <SkeletonBox width={44} height={44} borderRadius={22} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <SkeletonBox width="70%" height={14} />
        <SkeletonBox width="40%" height={10} style={{ marginTop: 6 }} />
      </View>
      <SkeletonBox width={70} height={14} />
    </View>
  );
}

export function TransactionListSkeleton() {
  return (
    <View style={{ paddingHorizontal: Spacing.base, paddingTop: Spacing.md }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <View key={i} style={skeletonStyles.txWrapper}>
          <TransactionItemSkeleton />
        </View>
      ))}
    </View>
  );
}

export function AccountCardScrollSkeleton() {
  return (
    <View style={skeletonStyles.scrollRow}>
      {[1, 2, 3].map((i) => (
        <AccountCardSkeleton key={i} />
      ))}
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  accountCard: {
    width: 150,
    height: 160,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    ...Shadows.card,
    marginRight: Spacing.md,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
  },
  txWrapper: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.sm,
    ...Shadows.card,
  },
  scrollRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
  },
});

export default SkeletonBox;

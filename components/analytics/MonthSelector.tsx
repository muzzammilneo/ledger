import React, { useState, useMemo } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import dayjs from 'dayjs';
import { Colors, FontSizes, FontWeights, Spacing, BorderRadius } from '../../constants/theme';

type Props = {
  selectedMonth: dayjs.Dayjs;
  onMonthChange: (month: dayjs.Dayjs) => void;
};

export default function MonthSelector({ selectedMonth, onMonthChange }: Props) {
  const goBack = () => onMonthChange(selectedMonth.subtract(1, 'month'));
  const goForward = () => onMonthChange(selectedMonth.add(1, 'month'));

  return (
    <View style={styles.container}>
      <Pressable
        onPress={goBack}
        style={styles.arrow}
        accessibilityLabel="Previous month"
      >
        <MaterialCommunityIcons name="chevron-left" size={24} color={Colors.primary} />
      </Pressable>

      <Animated.View
        key={selectedMonth.format('YYYY-MM')}
        entering={FadeIn.duration(200)}
        exiting={FadeOut.duration(100)}
      >
        <Text style={styles.monthText}>{selectedMonth.format('MMMM YYYY')}</Text>
      </Animated.View>

      <Pressable
        onPress={goForward}
        style={styles.arrow}
        accessibilityLabel="Next month"
      >
        <MaterialCommunityIcons name="chevron-right" size={24} color={Colors.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.lg,
  },
  arrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    minWidth: 160,
    textAlign: 'center',
  },
});

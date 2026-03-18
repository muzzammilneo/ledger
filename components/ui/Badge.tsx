import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Category } from '../../types';
import { BorderRadius, FontSizes, FontWeights, Spacing } from '../../constants/theme';

type BadgeProps = {
  category: Category;
  selected?: boolean;
};

export default function Badge({ category, selected = false }: BadgeProps) {
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: selected ? category.color + '22' : category.color + '15',
          borderColor: selected ? category.color : 'transparent',
          borderWidth: selected ? 1.5 : 0,
        },
      ]}
    >
      <MaterialCommunityIcons
        name={category.icon as any}
        size={13}
        color={category.color}
        style={{ marginRight: 4 }}
      />
      <Text style={[styles.label, { color: category.color }]}>{category.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  label: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
  },
});

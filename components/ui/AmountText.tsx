import React from 'react';
import { Text, TextStyle } from 'react-native';
import { formatCurrency } from '../../utils/formatCurrency';
import { Colors, FontSizes, FontWeights } from '../../constants/theme';

type AmountTextProps = {
  amount: number;
  type?: 'income' | 'expense' | 'transfer' | 'neutral';
  size?: keyof typeof FontSizes;
  style?: TextStyle;
  showSign?: boolean;
};

const TYPE_COLORS = {
  income: Colors.income,
  expense: Colors.expense,
  transfer: Colors.transfer,
  neutral: Colors.text,
};

export default function AmountText({
  amount,
  type = 'neutral',
  size = 'base',
  style,
  showSign = true,
}: AmountTextProps) {
  const color = TYPE_COLORS[type];
  const prefix = showSign ? (type === 'income' ? '+' : type === 'expense' ? '-' : '') : '';
  const formatted = formatCurrency(Math.abs(amount));

  return (
    <Text
      style={[
        {
          color,
          fontSize: FontSizes[size],
          fontWeight: FontWeights.semibold,
        },
        style,
      ]}
    >
      {prefix}{formatted}
    </Text>
  );
}

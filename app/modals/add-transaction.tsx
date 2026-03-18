import React, { useState } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput,
  StyleSheet, Platform, Alert, KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import DateTimePicker from '@react-native-community/datetimepicker';
import dayjs from 'dayjs';
import { useTransactionStore } from '../../store/useTransactionStore';
import { useAccountStore } from '../../store/useAccountStore';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../../constants/categories';
import { TransactionType, Category } from '../../types';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';

const NUMPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

export default function AddTransactionModal() {
  const [type, setType] = useState<TransactionType>('expense');
  const [amountStr, setAmountStr] = useState('0');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [fromAccountId, setFromAccountId] = useState<string | null>(null);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showNumpad, setShowNumpad] = useState(true);

  const addTransaction = useTransactionStore((s) => s.addTransaction);
  const accounts = useAccountStore((s) => s.accounts);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const amount = parseFloat(amountStr) || 0;

  const handleNumpad = (key: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (key === '⌫') {
      setAmountStr((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else if (key === '.') {
      if (!amountStr.includes('.')) setAmountStr((prev) => prev + '.');
    } else {
      setAmountStr((prev) => (prev === '0' ? key : prev + key));
    }
  };

  const handleSave = () => {
    if (amount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter an amount greater than 0.');
      return;
    }
    if (!fromAccountId) {
      Alert.alert('No Account', 'Please select an account.');
      return;
    }
    if (type !== 'transfer' && !selectedCategory) {
      Alert.alert('No Category', 'Please select a category.');
      return;
    }
    if (type === 'transfer' && !toAccountId) {
      Alert.alert('No Destination', 'Please select a destination account.');
      return;
    }

    addTransaction({
      type,
      amount,
      categoryId: selectedCategory || '',
      fromAccountId: fromAccountId!,
      toAccountId: type === 'transfer' ? toAccountId : null,
      note,
      date: date.toISOString(),
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Drag Handle */}
      <View style={styles.dragHandle} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.title}>Add Transaction</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
          {/* Amount Display */}
          <Pressable onPress={() => setShowNumpad(true)}>
            <View style={styles.amountSection}>
              <Text style={styles.amountLabel}>AMOUNT</Text>
              <Text style={styles.amountDisplay}>
                ${amountStr === '0' ? '0.00' : parseFloat(amountStr).toFixed(amountStr.includes('.') ? Math.min(2, amountStr.split('.')[1]?.length || 0) : 2)}
              </Text>
            </View>
          </Pressable>

          {/* Type Tabs */}
          <View style={styles.typeTabs}>
            {(['income', 'expense', 'transfer'] as TransactionType[]).map((t) => (
              <Pressable
                key={t}
                style={[styles.typeTab, type === t && styles.typeTabActive]}
                onPress={() => {
                  setType(t);
                  setSelectedCategory(null);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
              >
                <Text style={[styles.typeTabText, type === t && styles.typeTabTextActive]}>
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>

          {/* Category Picker */}
          {type !== 'transfer' && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>Select Category</Text>
              <View style={styles.categoryGrid}>
                {categories.slice(0, 5).map((cat) => (
                  <CategoryButton
                    key={cat.id}
                    category={cat}
                    selected={selectedCategory === cat.id}
                    onPress={() => {
                      setSelectedCategory(cat.id);
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    }}
                  />
                ))}
                <Pressable style={styles.moreCatBtn}>
                  <View style={[styles.catIconBox, { backgroundColor: Colors.border }]}>
                    <MaterialCommunityIcons name="plus" size={22} color={Colors.textSecondary} />
                  </View>
                  <Text style={styles.catLabel}>More</Text>
                </Pressable>
              </View>
            </View>
          )}

          {/* Date & Account */}
          <View style={styles.row}>
            {/* Date */}
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>DATE</Text>
              <Pressable
                style={styles.fieldBox}
                onPress={() => setShowDatePicker(true)}
              >
                <MaterialCommunityIcons name="calendar-outline" size={16} color={Colors.primary} />
                <Text style={styles.fieldText}>{dayjs(date).format('MMM D, YYYY')}</Text>
              </Pressable>
            </View>

            {/* Account */}
            <View style={styles.halfField}>
              <Text style={styles.fieldLabel}>ACCOUNT</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  {accounts.map((acc) => (
                    <Pressable
                      key={acc.id}
                      style={[
                        styles.accountPill,
                        fromAccountId === acc.id && styles.accountPillActive,
                      ]}
                      onPress={() => setFromAccountId(acc.id)}
                    >
                      <View style={[styles.accDot, { backgroundColor: acc.color }]} />
                      <Text
                        style={[
                          styles.accountPillText,
                          fromAccountId === acc.id && styles.accountPillTextActive,
                        ]}
                        numberOfLines={1}
                      >
                        {acc.name}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>

          {/* Transfer: To Account */}
          {type === 'transfer' && (
            <View style={styles.section}>
              <Text style={styles.sectionLabel}>To Account</Text>
              <View style={styles.accountRow}>
                {accounts
                  .filter((a) => a.id !== fromAccountId)
                  .map((acc) => (
                    <Pressable
                      key={acc.id}
                      style={[
                        styles.accountPill,
                        toAccountId === acc.id && styles.accountPillActive,
                      ]}
                      onPress={() => setToAccountId(acc.id)}
                    >
                      <View style={[styles.accDot, { backgroundColor: acc.color }]} />
                      <Text style={[styles.accountPillText, toAccountId === acc.id && styles.accountPillTextActive]}>
                        {acc.name}
                      </Text>
                    </Pressable>
                  ))}
              </View>
            </View>
          )}

          {/* Note */}
          <View style={styles.section}>
            <Text style={styles.fieldLabel}>NOTE (OPTIONAL)</Text>
            <View style={styles.noteBox}>
              <MaterialCommunityIcons name="text-short" size={18} color={Colors.textSecondary} />
              <TextInput
                style={styles.noteInput}
                placeholder="What was this for?"
                placeholderTextColor={Colors.textLight}
                value={note}
                onChangeText={setNote}
                returnKeyType="done"
              />
            </View>
          </View>

          {/* Numpad */}
          {showNumpad && (
            <View style={styles.numpad}>
              {NUMPAD_KEYS.map((key) => (
                <Pressable
                  key={key}
                  style={({ pressed }) => [
                    styles.numpadKey,
                    key === '⌫' && styles.numpadBackspace,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                  onPress={() => handleNumpad(key)}
                >
                  {key === '⌫' ? (
                    <MaterialCommunityIcons name="backspace-outline" size={20} color={Colors.text} />
                  ) : (
                    <Text style={styles.numpadKeyText}>{key}</Text>
                  )}
                </Pressable>
              ))}
            </View>
          )}

          {/* Save Button */}
          <Pressable
            style={({ pressed }) => [styles.saveBtn, { opacity: pressed ? 0.85 : 1 }]}
            onPress={handleSave}
          >
            <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>Save Transaction</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      {showDatePicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="spinner"
          onChange={(_, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setDate(selectedDate);
          }}
        />
      )}
    </SafeAreaView>
  );
}

function CategoryButton({
  category,
  selected,
  onPress,
}: {
  category: Category;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.catItem} onPress={onPress}>
      <View
        style={[
          styles.catIconBox,
          {
            backgroundColor: selected ? Colors.primary : Colors.primary + '12',
            borderWidth: selected ? 0 : 0,
          },
        ]}
      >
        <MaterialCommunityIcons
          name={category.icon as any}
          size={22}
          color={selected ? '#fff' : Colors.primary}
        />
      </View>
      <Text style={[styles.catLabel, selected && { color: Colors.primary, fontWeight: FontWeights.semibold }]}>
        {category.label.split(' ')[0]}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.surface },
  dragHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  amountSection: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  amountLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    marginBottom: Spacing.xs,
  },
  amountDisplay: {
    fontSize: 48,
    fontWeight: FontWeights.bold,
    color: Colors.primary,
    letterSpacing: -1,
  },
  typeTabs: {
    flexDirection: 'row',
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.full,
    padding: 4,
    marginBottom: Spacing.base,
  },
  typeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: BorderRadius.full,
  },
  typeTabActive: {
    backgroundColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeTabText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textSecondary,
  },
  typeTabTextActive: {
    color: Colors.primary,
    fontWeight: FontWeights.semibold,
  },
  section: {
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.base,
  },
  sectionLabel: {
    fontSize: FontSizes.base,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  catItem: {
    alignItems: 'center',
    width: 68,
  },
  catIconBox: {
    width: 54,
    height: 54,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  catLabel: {
    fontSize: FontSizes.xs,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  moreCatBtn: {
    alignItems: 'center',
    width: 68,
  },
  row: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.base,
    gap: Spacing.md,
    marginBottom: Spacing.base,
  },
  halfField: { flex: 1 },
  fieldLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    letterSpacing: 0.8,
    marginBottom: 6,
    paddingHorizontal: Spacing.base,
  },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
  },
  fieldText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: FontWeights.medium,
  },
  accountRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  accountPillActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary + '10',
  },
  accDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  accountPillText: {
    fontSize: FontSizes.sm,
    color: Colors.text,
    fontWeight: FontWeights.medium,
  },
  accountPillTextActive: {
    color: Colors.primary,
    fontWeight: FontWeights.semibold,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.full,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  noteInput: {
    flex: 1,
    fontSize: FontSizes.base,
    color: Colors.text,
  },
  numpad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: Spacing.base,
    marginBottom: Spacing.base,
    gap: 12,
  },
  numpadKey: {
    width: '30%',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
  },
  numpadBackspace: {
    backgroundColor: Colors.border + '60',
  },
  numpadKeyText: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.medium,
    color: Colors.text,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.base,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.base + 2,
    marginBottom: Spacing.base,
    ...Shadows.fab,
  },
  saveBtnText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: '#FFFFFF',
  },
});

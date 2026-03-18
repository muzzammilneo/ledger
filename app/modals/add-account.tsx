import React, { useState } from 'react';
import {
  View, Text, TextInput, ScrollView, Pressable,
  StyleSheet, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons, Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAccountStore } from '../../store/useAccountStore';
import { ACCOUNT_ICONS, ACCOUNT_COLORS } from '../../constants/categories';
import { AccountType } from '../../types';
import {
  Colors, FontSizes, FontWeights, Spacing, BorderRadius, Shadows,
} from '../../constants/theme';

const ACCOUNT_TYPES: { value: AccountType; label: string; icon: string }[] = [
  { value: 'cash', label: 'Cash', icon: 'cash' },
  { value: 'bank', label: 'Bank', icon: 'bank' },
  { value: 'savings', label: 'Savings', icon: 'piggy-bank' },
  { value: 'wallet', label: 'Wallet', icon: 'wallet' },
  { value: 'credit', label: 'Credit', icon: 'credit-card' },
  { value: 'investment', label: 'Invest', icon: 'trending-up' },
];

export default function AddAccountModal() {
  const addAccount = useAccountStore((s) => s.addAccount);

  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bank');
  const [balanceStr, setBalanceStr] = useState('0');
  const [selectedIcon, setSelectedIcon] = useState('bank');
  const [selectedColor, setSelectedColor] = useState<string>(Colors.primary);

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Please enter an account name.');
      return;
    }
    const balance = parseFloat(balanceStr) || 0;

    addAccount({
      name: name.trim(),
      type,
      balance,
      color: selectedColor,
      icon: selectedIcon,
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <View style={styles.dragHandle} />

      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={Colors.text} />
        </Pressable>
        <Text style={styles.title}>Add Account</Text>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Preview Card */}
          <View style={[styles.previewCard, { backgroundColor: selectedColor }]}>
            <View style={styles.previewIcon}>
              <MaterialCommunityIcons name={selectedIcon as any} size={28} color={selectedColor} />
            </View>
            <Text style={styles.previewName}>{name || 'Account Name'}</Text>
            <Text style={styles.previewBalance}>${parseFloat(balanceStr || '0').toFixed(2)}</Text>
            <Text style={styles.previewType}>{type.charAt(0).toUpperCase() + type.slice(1)}</Text>
          </View>

          {/* Name */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>ACCOUNT NAME</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Main Checking"
              placeholderTextColor={Colors.textLight}
              value={name}
              onChangeText={setName}
            />
          </View>

          {/* Type */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>ACCOUNT TYPE</Text>
            <View style={styles.typeRow}>
              {ACCOUNT_TYPES.map((t) => (
                <Pressable
                  key={t.value}
                  style={[styles.typeChip, type === t.value && styles.typeChipActive]}
                  onPress={() => {
                    setType(t.value);
                    setSelectedIcon(t.icon);
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <MaterialCommunityIcons
                    name={t.icon as any}
                    size={14}
                    color={type === t.value ? '#fff' : Colors.textSecondary}
                  />
                  <Text style={[styles.typeChipText, type === t.value && styles.typeChipTextActive]}>
                    {t.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Starting Balance */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>STARTING BALANCE</Text>
            <View style={styles.balanceInput}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.balanceTextInput}
                keyboardType="decimal-pad"
                value={balanceStr}
                onChangeText={setBalanceStr}
                placeholder="0.00"
                placeholderTextColor={Colors.textLight}
              />
            </View>
          </View>

          {/* Icon Picker */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>ICON</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.iconRow}>
                {ACCOUNT_ICONS.map((ic) => (
                  <Pressable
                    key={ic.icon}
                    style={[
                      styles.iconOption,
                      { backgroundColor: selectedIcon === ic.icon ? selectedColor : Colors.background },
                    ]}
                    onPress={() => setSelectedIcon(ic.icon)}
                  >
                    <MaterialCommunityIcons
                      name={ic.icon as any}
                      size={22}
                      color={selectedIcon === ic.icon ? '#fff' : Colors.textSecondary}
                    />
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </View>

          {/* Color Picker */}
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>COLOR</Text>
            <View style={styles.colorRow}>
              {ACCOUNT_COLORS.map((c) => (
                <Pressable
                  key={c}
                  style={[
                    styles.colorDot,
                    { backgroundColor: c },
                    selectedColor === c && styles.colorDotSelected,
                  ]}
                  onPress={() => setSelectedColor(c)}
                >
                  {selectedColor === c && (
                    <MaterialCommunityIcons name="check" size={14} color="#fff" />
                  )}
                </Pressable>
              ))}
            </View>
          </View>

          {/* Save */}
          <Pressable
            style={({ pressed }) => [styles.saveBtn, { backgroundColor: selectedColor, opacity: pressed ? 0.85 : 1 }]}
            onPress={handleSave}
          >
            <MaterialCommunityIcons name="check-circle-outline" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>Create Account</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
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
  content: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing['2xl'],
  },
  previewCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.xl,
    ...Shadows.cardLg,
  },
  previewIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  previewName: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: '#fff',
    marginBottom: 4,
  },
  previewBalance: {
    fontSize: FontSizes['2xl'],
    fontWeight: FontWeights.bold,
    color: '#fff',
    letterSpacing: -0.5,
  },
  previewType: {
    fontSize: FontSizes.sm,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  field: {
    marginBottom: Spacing.lg,
  },
  fieldLabel: {
    fontSize: FontSizes.xs,
    fontWeight: FontWeights.semibold,
    color: Colors.textSecondary,
    letterSpacing: 1,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.md,
    fontSize: FontSizes.base,
    color: Colors.text,
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.background,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  typeChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeChipText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.medium,
    color: Colors.textSecondary,
  },
  typeChipTextActive: {
    color: '#fff',
    fontWeight: FontWeights.semibold,
  },
  balanceInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.base,
  },
  currencySymbol: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
    marginRight: 4,
  },
  balanceTextInput: {
    flex: 1,
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.semibold,
    color: Colors.text,
    paddingVertical: Spacing.md,
  },
  iconRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconOption: {
    width: 50,
    height: 50,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotSelected: {
    borderWidth: 3,
    borderColor: 'rgba(0,0,0,0.2)',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: BorderRadius.full,
    paddingVertical: Spacing.base + 2,
    marginTop: Spacing.base,
    ...Shadows.fab,
  },
  saveBtnText: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.semibold,
    color: '#FFFFFF',
  },
});

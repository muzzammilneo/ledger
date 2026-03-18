import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAccountStore } from '../../store/useAccountStore';
import { formatCurrency } from '../../utils/formatCurrency';
import { Colors, BorderRadius, FontSizes, FontWeights, Spacing, Shadows } from '../../constants/theme';
import { Account } from '../../types';

function AccountCard({ account, isFirst }: { account: Account; isFirst: boolean }) {
  const isProminent = isFirst;
  return (
    <Pressable
      style={({ pressed }) => [
        styles.accountCard,
        isProminent && styles.prominentCard,
        { opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => {}}
    >
      <View
        style={[
          styles.iconCircle,
          { backgroundColor: isProminent ? 'rgba(255,255,255,0.2)' : account.color + '20' },
        ]}
      >
        <MaterialCommunityIcons
          name={account.icon as any}
          size={22}
          color={isProminent ? '#fff' : account.color}
        />
      </View>
      <Text style={[styles.accName, isProminent && styles.prominentText]}>{account.name}</Text>
      <Text style={[styles.accBalance, isProminent && styles.prominentText]}>
        {formatCurrency(account.balance)}
      </Text>
      <Text style={[styles.accType, isProminent && styles.prominentSubText]}>
        {account.type.charAt(0).toUpperCase() + account.type.slice(1)}
      </Text>
    </Pressable>
  );
}

function AddAccountCard({ onPress }: { onPress: () => void }) {
  return (
    <Pressable style={[styles.accountCard, styles.addCard]} onPress={onPress}>
      <View style={styles.addIcon}>
        <MaterialCommunityIcons name="plus" size={24} color={Colors.primary} />
      </View>
      <Text style={styles.addText}>Add Account</Text>
    </Pressable>
  );
}

export default function AccountCardScroll() {
  const accounts = useAccountStore((s) => s.accounts);

  const data = [...accounts, { id: '__add__' }] as any[];

  return (
    <FlatList
      data={data}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      renderItem={({ item, index }) => {
        if (item.id === '__add__') {
          return (
            <AddAccountCard
              onPress={() => router.push('/modals/add-account' as any)}
            />
          );
        }
        return <AccountCard account={item} isFirst={index === 0} />;
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: Spacing.base,
    paddingBottom: Spacing.sm,
    gap: Spacing.md,
  },
  accountCard: {
    width: 150,
    height: 160,
    borderRadius: BorderRadius.xl,
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    justifyContent: 'space-between',
    ...Shadows.card,
  },
  prominentCard: {
    backgroundColor: Colors.primary,
    width: 160,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  accName: {
    fontSize: FontSizes.sm,
    color: Colors.textSecondary,
    fontWeight: FontWeights.medium,
  },
  accBalance: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  accType: {
    fontSize: FontSizes.xs,
    color: Colors.textLight,
  },
  prominentText: {
    color: '#FFFFFF',
  },
  prominentSubText: {
    color: 'rgba(255,255,255,0.7)',
  },
  addCard: {
    borderWidth: 1.5,
    borderColor: Colors.primary + '40',
    borderStyle: 'dashed',
    backgroundColor: Colors.primary + '08',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  addText: {
    fontSize: FontSizes.sm,
    fontWeight: FontWeights.semibold,
    color: Colors.primary,
  },
});

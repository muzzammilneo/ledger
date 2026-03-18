import React from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import NetWorthHeader from '../../components/home/NetWorthHeader';
import AccountCardScroll from '../../components/home/AccountCardScroll';
import RecentTransactions from '../../components/home/RecentTransactions';
import { Colors, FontSizes, FontWeights, Spacing } from '../../constants/theme';

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* App Header */}
      <View style={styles.appHeader}>
        <View style={styles.logoRow}>
          <View style={styles.logoIcon}>
            <Ionicons name="wallet" size={18} color="#fff" />
          </View>
          <Text style={styles.logoText}>Ledger</Text>
        </View>
        <Pressable style={styles.bellBtn}>
          <Ionicons name="notifications-outline" size={22} color={Colors.text} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Net Worth */}
        <NetWorthHeader />

        {/* Accounts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>My Accounts</Text>
          <AccountCardScroll />
        </View>

        {/* Recent Transactions */}
        <View style={styles.section}>
          <RecentTransactions />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  appHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.background,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  logoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontSize: FontSizes.xl,
    fontWeight: FontWeights.bold,
    color: Colors.text,
  },
  bellBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  content: {},
  section: {
    marginTop: Spacing.base,
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontWeight: FontWeights.bold,
    color: Colors.text,
    paddingHorizontal: Spacing.base,
    marginBottom: Spacing.md,
  },
});

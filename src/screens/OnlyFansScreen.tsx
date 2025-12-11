import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import api from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../styles/colors';
import { OnlyFansAccount } from '../types';

export default function OnlyFansScreen() {
  const [accountId, setAccountId] = useState('');
  const [accounts, setAccounts] = useState<OnlyFansAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState<{ [key: string]: boolean }>({});

  const loadAccounts = async () => {
    try {
      const data = await api.getOnlyFansAccounts();
      setAccounts(data.accounts);
    } catch (error) {
      console.error('Error loading accounts:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleAddAccount = async () => {
    if (!accountId.trim()) {
      Alert.alert('Error', 'Please enter an OnlyFans account ID');
      return;
    }

    try {
      await api.addOnlyFansAccount(accountId);
      Alert.alert('Success', 'OnlyFans account added successfully!');
      setAccountId('');
      loadAccounts();
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.error || 'Failed to add account');
    }
  };

  const handleSyncEarnings = async (account: OnlyFansAccount) => {
    setSyncing({ ...syncing, [`${account.onlyfans_account_id}_earnings`]: true });
    try {
      const response = await api.syncOnlyFansEarnings(account.onlyfans_account_id);
      Alert.alert(
        'Success',
        `Synced ${response.records_created} earnings records!`
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to sync earnings');
    } finally {
      setSyncing({ ...syncing, [`${account.onlyfans_account_id}_earnings`]: false });
    }
  };

  const handleSyncTransactions = async (account: OnlyFansAccount) => {
    setSyncing({ ...syncing, [`${account.onlyfans_account_id}_transactions`]: true });
    try {
      const response = await api.syncOnlyFansTransactions(account.onlyfans_account_id);
      Alert.alert(
        'Success',
        `Synced ${response.records_created} transaction records!`
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to sync transactions');
    } finally {
      setSyncing({ ...syncing, [`${account.onlyfans_account_id}_transactions`]: false });
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={loadAccounts} />
      }>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>OnlyFans Integration</Text>
        <Text style={styles.headerSubtitle}>
          Manage your OnlyFans account connections
        </Text>
      </View>

      {/* Add Account Form */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add OnlyFans Account</Text>
        <TextInput
          style={styles.input}
          value={accountId}
          onChangeText={setAccountId}
          placeholder="Enter your OnlyFans account ID"
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.button} onPress={handleAddAccount}>
          <Text style={styles.buttonText}>Add Account</Text>
        </TouchableOpacity>
      </View>

      {/* Connected Accounts */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Connected OnlyFans Accounts</Text>
        {accounts.length > 0 ? (
          accounts.map((account) => (
            <View key={account.id} style={styles.accountItem}>
              <View style={styles.accountInfo}>
                <Text style={styles.accountId}>
                  Account: {account.onlyfans_account_id}
                </Text>
                <Text style={styles.accountStatus}>
                  {account.is_active ? '✓ Active' : '✗ Inactive'}
                </Text>
              </View>
              <View style={styles.accountActions}>
                <TouchableOpacity
                  style={[styles.smallButton, styles.primaryButton]}
                  onPress={() => handleSyncEarnings(account)}
                  disabled={syncing[`${account.onlyfans_account_id}_earnings`]}>
                  {syncing[`${account.onlyfans_account_id}_earnings`] ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Text style={styles.smallButtonText}>Sync Earnings</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.smallButton, styles.secondaryButton]}
                  onPress={() => handleSyncTransactions(account)}
                  disabled={syncing[`${account.onlyfans_account_id}_transactions`]}>
                  {syncing[`${account.onlyfans_account_id}_transactions`] ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Text style={styles.smallButtonText}>Sync Transactions</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No OnlyFans accounts connected yet.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
  },
  headerTitle: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  headerSubtitle: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  card: {
    backgroundColor: colors.cardBackground,
    margin: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    backgroundColor: colors.white,
    marginBottom: spacing.md,
  },
  button: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  accountItem: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: spacing.md,
  },
  accountInfo: {
    marginBottom: spacing.md,
  },
  accountId: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  accountStatus: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  accountActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  smallButton: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  secondaryButton: {
    backgroundColor: colors.secondary,
  },
  smallButtonText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  emptyState: {
    paddingVertical: spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});

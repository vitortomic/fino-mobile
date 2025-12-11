import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import api, { WEB_CLIENT_URL } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../styles/colors';
import { AggregatedEarnings } from '../types';

export default function DashboardScreen({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [aggregatedEarnings, setAggregatedEarnings] = useState<AggregatedEarnings | null>(null);
  const [platformCount, setPlatformCount] = useState(0);

  const loadData = async () => {
    try {
      const [earningsData, platformsData] = await Promise.all([
        api.getAggregatedEarnings(),
        api.getConnectedPlatforms(),
      ]);

      setAggregatedEarnings(earningsData);
      setPlatformCount(platformsData.platforms.length);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, []);

  const handleOpenWebClient = async () => {
    try {
      const url = WEB_CLIENT_URL;
      const canOpen = await Linking.canOpenURL(url);

      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', 'Cannot open web client URL');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to open web client');
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const totalEarnings = aggregatedEarnings?.total_earnings || 0;
  const bySource = aggregatedEarnings?.by_source || [];

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.headerSubtitle}>
          Overview of your earnings across all platforms
        </Text>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Total Earnings</Text>
          <Text style={styles.statValue}>${totalEarnings.toFixed(2)}</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Connected Platforms</Text>
          <Text style={styles.statValue}>{platformCount}</Text>
        </View>
      </View>

      {/* Earnings by Platform */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Earnings by Platform</Text>

        {bySource.length > 0 ? (
          bySource.map((item, index) => (
            <View key={index} style={styles.platformItem}>
              <View style={styles.platformInfo}>
                <Text style={styles.platformName}>{item.source}</Text>
                <Text style={styles.platformDetails}>
                  {item.transaction_count} transactions
                </Text>
              </View>
              <Text style={styles.platformAmount}>
                ${parseFloat(item.total_amount).toFixed(2)}
              </Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No earnings data yet. Connect your platforms to start tracking!
            </Text>
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('OnlyFans')}>
            <Text style={styles.actionButtonText}>Connect OnlyFans</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={handleOpenWebClient}>
            <Text style={styles.actionButtonText}>Open Web Client</Text>
            <Text style={styles.actionButtonSubtext}>
              Connect other platforms
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Platforms')}>
            <Text style={styles.actionButtonText}>View Platforms</Text>
          </TouchableOpacity>
        </View>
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
  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.cardBackground,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statLabel: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: spacing.sm,
  },
  statValue: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.primary,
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
  platformItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  platformInfo: {
    flex: 1,
  },
  platformName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    textTransform: 'capitalize',
    marginBottom: spacing.xs,
  },
  platformDetails: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  platformAmount: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.success,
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
  actionsGrid: {
    gap: spacing.md,
  },
  actionButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  actionButtonSecondary: {
    backgroundColor: colors.success,
  },
  actionButtonText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
  actionButtonSubtext: {
    color: colors.white,
    fontSize: fontSize.sm,
    marginTop: spacing.xs,
    opacity: 0.9,
  },
});

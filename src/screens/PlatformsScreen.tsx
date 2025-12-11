import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import api, { WEB_CLIENT_URL } from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../styles/colors';
import { PlatformSession } from '../types';

export default function PlatformsScreen() {
  const [platforms, setPlatforms] = useState<PlatformSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [scraping, setScraping] = useState<{ [key: string]: boolean }>({});

  const loadPlatforms = async () => {
    try {
      const data = await api.getConnectedPlatforms();
      setPlatforms(data.platforms);
    } catch (error) {
      console.error('Error loading platforms:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPlatforms();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPlatforms();
  }, []);

  const handleManualScrape = async (platform: string) => {
    setScraping({ ...scraping, [platform]: true });
    try {
      const response = await api.manualScrape(platform);
      Alert.alert(
        'Success',
        `Manual scrape completed!\nRecords scraped: ${response.records_scraped}\nExecution time: ${response.execution_time_ms}ms`
      );
      loadPlatforms();
    } catch (error: any) {
      Alert.alert(
        'Error',
        error.response?.data?.error || 'Failed to scrape platform'
      );
    } finally {
      setScraping({ ...scraping, [platform]: false });
    }
  };

  const handleDisconnect = async (platform: string) => {
    Alert.alert(
      'Disconnect Platform',
      `Are you sure you want to disconnect ${platform}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Disconnect',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.disconnectPlatform(platform);
              Alert.alert('Success', `${platform} disconnected successfully`);
              loadPlatforms();
            } catch (error: any) {
              Alert.alert(
                'Error',
                error.response?.data?.error || 'Failed to disconnect platform'
              );
            }
          },
        },
      ]
    );
  };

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

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Connected Platforms</Text>
        <Text style={styles.headerSubtitle}>
          View and manage your platform connections
        </Text>
      </View>

      {/* Important Notice */}
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Note</Text>
        <Text style={styles.noticeText}>
          To connect new platforms, please use the web client. The mobile app
          can view and trigger manual scrapes for existing connections.
        </Text>
      </View>

      {/* Connect New Platform Button */}
      <View style={styles.connectSection}>
        <TouchableOpacity
          style={styles.connectButton}
          onPress={handleOpenWebClient}>
          <Text style={styles.connectButtonText}>Open Web Client</Text>
          <Text style={styles.connectButtonSubtext}>
            Connect Facebook, YouTube, and more
          </Text>
        </TouchableOpacity>
      </View>

      {/* Connected Platforms List */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>
          Your Platforms ({platforms.length})
        </Text>

        {platforms.length > 0 ? (
          platforms.map((platform) => (
            <View key={platform.id} style={styles.platformItem}>
              <View style={styles.platformHeader}>
                <View style={styles.platformInfo}>
                  <Text style={styles.platformName}>{platform.platform}</Text>
                  <Text style={styles.platformStatus}>
                    {platform.is_active ? '✓ Active' : '✗ Inactive'}
                  </Text>
                </View>
                {platform.last_scraped_at && (
                  <Text style={styles.lastScraped}>
                    Last scraped:{' '}
                    {new Date(platform.last_scraped_at).toLocaleDateString()}
                  </Text>
                )}
              </View>

              <View style={styles.platformActions}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.scrapeButton]}
                  onPress={() => handleManualScrape(platform.platform)}
                  disabled={scraping[platform.platform]}>
                  {scraping[platform.platform] ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <Text style={styles.actionButtonText}>Manual Scrape</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.disconnectButton]}
                  onPress={() => handleDisconnect(platform.platform)}>
                  <Text style={styles.actionButtonText}>Disconnect</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              No platforms connected yet.{'\n\n'}
              Use the web client to connect platforms like Facebook, YouTube,
              etc.
            </Text>
          </View>
        )}
      </View>

      {/* Available Platforms Info */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Available Platforms</Text>
        <View style={styles.platformsList}>
          {['facebook', 'youtube', 'instagram', 'tiktok', 'twitch'].map(
            (platform) => (
              <View key={platform} style={styles.availablePlatform}>
                <Text style={styles.availablePlatformText}>
                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                </Text>
              </View>
            )
          )}
        </View>
        <Text style={styles.infoText}>
          Connect these platforms using the web client to start tracking your
          earnings.
        </Text>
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
  notice: {
    backgroundColor: '#FEF3C7',
    margin: spacing.md,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  noticeTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: '#92400E',
    marginBottom: spacing.xs,
  },
  noticeText: {
    fontSize: fontSize.sm,
    color: '#92400E',
  },
  connectSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  connectButton: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  connectButtonText: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.white,
    marginBottom: spacing.xs,
  },
  connectButtonSubtext: {
    fontSize: fontSize.sm,
    color: colors.white,
    opacity: 0.9,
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
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    marginBottom: spacing.md,
  },
  platformHeader: {
    marginBottom: spacing.md,
  },
  platformInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  platformName: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
    textTransform: 'capitalize',
  },
  platformStatus: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  lastScraped: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  platformActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionButton: {
    flex: 1,
    padding: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  scrapeButton: {
    backgroundColor: colors.primary,
  },
  disconnectButton: {
    backgroundColor: colors.danger,
  },
  actionButtonText: {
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
    lineHeight: 22,
  },
  platformsList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  availablePlatform: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  availablePlatformText: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  infoText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});

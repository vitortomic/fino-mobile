import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
} from 'react-native';
import api from '../services/api';
import { colors, spacing, fontSize, borderRadius } from '../styles/colors';
import { Earning } from '../types';

type FilterModalType = 'source' | 'date' | null;

export default function EarningsScreen() {
  const [earnings, setEarnings] = useState<Earning[]>([]);
  const [filteredEarnings, setFilteredEarnings] = useState<Earning[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<FilterModalType>(null);

  // Filter states
  const [selectedSource, setSelectedSource] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [availableSources, setAvailableSources] = useState<string[]>([]);

  const loadEarnings = async () => {
    try {
      const data = await api.getAllEarnings();
      setEarnings(data.earnings);
      setFilteredEarnings(data.earnings);

      // Extract unique sources
      const sources = Array.from(
        new Set(data.earnings.map((e: Earning) => e.source))
      );
      setAvailableSources(sources);
    } catch (error) {
      console.error('Error loading earnings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEarnings();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [selectedSource, startDate, endDate, earnings]);

  const applyFilters = () => {
    let filtered = [...earnings];

    // Filter by source
    if (selectedSource !== 'all') {
      filtered = filtered.filter((e) => e.source === selectedSource);
    }

    // Filter by date range
    if (startDate) {
      filtered = filtered.filter(
        (e) => new Date(e.earnings_date) >= new Date(startDate)
      );
    }
    if (endDate) {
      filtered = filtered.filter(
        (e) => new Date(e.earnings_date) <= new Date(endDate)
      );
    }

    setFilteredEarnings(filtered);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadEarnings();
  }, []);

  const clearFilters = () => {
    setSelectedSource('all');
    setStartDate('');
    setEndDate('');
  };

  const openModal = (type: FilterModalType) => {
    setModalType(type);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setModalType(null);
  };

  const totalAmount = filteredEarnings.reduce(
    (sum, e) => sum + parseFloat(e.amount),
    0
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>All Earnings</Text>
          <Text style={styles.headerSubtitle}>
            {filteredEarnings.length} transactions
          </Text>
        </View>

        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Amount</Text>
          <Text style={styles.summaryValue}>${totalAmount.toFixed(2)}</Text>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterSection}>
          <Text style={styles.filterTitle}>Filters</Text>
          <View style={styles.filterButtons}>
            <TouchableOpacity
              style={[
                styles.filterButton,
                selectedSource !== 'all' && styles.filterButtonActive,
              ]}
              onPress={() => openModal('source')}>
              <Text
                style={[
                  styles.filterButtonText,
                  selectedSource !== 'all' && styles.filterButtonTextActive,
                ]}>
                Source: {selectedSource === 'all' ? 'All' : selectedSource}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.filterButton,
                (startDate || endDate) && styles.filterButtonActive,
              ]}
              onPress={() => openModal('date')}>
              <Text
                style={[
                  styles.filterButtonText,
                  (startDate || endDate) && styles.filterButtonTextActive,
                ]}>
                Date Range
              </Text>
            </TouchableOpacity>

            {(selectedSource !== 'all' || startDate || endDate) && (
              <TouchableOpacity
                style={styles.clearButton}
                onPress={clearFilters}>
                <Text style={styles.clearButtonText}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Earnings List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Transactions</Text>
          {filteredEarnings.length > 0 ? (
            filteredEarnings.map((earning) => (
              <View key={earning.id} style={styles.earningItem}>
                <View style={styles.earningHeader}>
                  <View style={styles.earningInfo}>
                    <Text style={styles.earningSource}>{earning.source}</Text>
                    <Text style={styles.earningDate}>
                      {new Date(earning.earnings_date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={styles.earningAmount}>
                    ${parseFloat(earning.amount).toFixed(2)}
                  </Text>
                </View>
                {earning.description && (
                  <Text style={styles.earningDescription}>
                    {earning.description}
                  </Text>
                )}
              </View>
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                No earnings found matching your filters.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={closeModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {modalType === 'source' ? 'Filter by Source' : 'Filter by Date'}
              </Text>
              <TouchableOpacity onPress={closeModal}>
                <Text style={styles.modalClose}>Done</Text>
              </TouchableOpacity>
            </View>

            {modalType === 'source' && (
              <ScrollView style={styles.modalBody}>
                <TouchableOpacity
                  style={[
                    styles.sourceOption,
                    selectedSource === 'all' && styles.sourceOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedSource('all');
                    closeModal();
                  }}>
                  <Text
                    style={[
                      styles.sourceOptionText,
                      selectedSource === 'all' && styles.sourceOptionTextActive,
                    ]}>
                    All Sources
                  </Text>
                </TouchableOpacity>
                {availableSources.map((source) => (
                  <TouchableOpacity
                    key={source}
                    style={[
                      styles.sourceOption,
                      selectedSource === source && styles.sourceOptionActive,
                    ]}
                    onPress={() => {
                      setSelectedSource(source);
                      closeModal();
                    }}>
                    <Text
                      style={[
                        styles.sourceOptionText,
                        selectedSource === source &&
                          styles.sourceOptionTextActive,
                      ]}>
                      {source.charAt(0).toUpperCase() + source.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {modalType === 'date' && (
              <View style={styles.modalBody}>
                <Text style={styles.dateLabel}>Start Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.dateInput}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="2024-01-01"
                  placeholderTextColor={colors.textSecondary}
                />

                <Text style={styles.dateLabel}>End Date (YYYY-MM-DD)</Text>
                <TextInput
                  style={styles.dateInput}
                  value={endDate}
                  onChangeText={setEndDate}
                  placeholder="2024-12-31"
                  placeholderTextColor={colors.textSecondary}
                />

                <TouchableOpacity
                  style={styles.applyButton}
                  onPress={closeModal}>
                  <Text style={styles.applyButtonText}>Apply</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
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
  summaryCard: {
    backgroundColor: colors.primary,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.lg,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: fontSize.sm,
    color: colors.white,
    opacity: 0.9,
    marginBottom: spacing.xs,
  },
  summaryValue: {
    fontSize: fontSize.xxl,
    fontWeight: 'bold',
    color: colors.white,
  },
  filterSection: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  filterTitle: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  filterButton: {
    backgroundColor: colors.cardBackground,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    fontSize: fontSize.sm,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  filterButtonTextActive: {
    color: colors.white,
  },
  clearButton: {
    backgroundColor: colors.danger,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  clearButtonText: {
    fontSize: fontSize.sm,
    color: colors.white,
    fontWeight: '600',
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
  earningItem: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
  },
  earningHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  earningInfo: {
    flex: 1,
  },
  earningSource: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    textTransform: 'capitalize',
    marginBottom: spacing.xs,
  },
  earningDate: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  earningAmount: {
    fontSize: fontSize.lg,
    fontWeight: 'bold',
    color: colors.success,
  },
  earningDescription: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.sm,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.cardBackground,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  modalClose: {
    fontSize: fontSize.md,
    color: colors.primary,
    fontWeight: '600',
  },
  modalBody: {
    padding: spacing.lg,
  },
  sourceOption: {
    padding: spacing.md,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sourceOptionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sourceOptionText: {
    fontSize: fontSize.md,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  sourceOptionTextActive: {
    color: colors.white,
  },
  dateLabel: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  dateInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: fontSize.md,
    backgroundColor: colors.white,
    color: colors.textPrimary,
  },
  applyButton: {
    backgroundColor: colors.primary,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: spacing.lg,
  },
  applyButtonText: {
    color: colors.white,
    fontSize: fontSize.md,
    fontWeight: '600',
  },
});

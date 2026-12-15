
import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import { useSQLiteContext } from 'expo-sqlite';

import { COLORS } from '../theme/colors';
import { CategorySpendingComparison } from '../types/Analytics';

import {
  getCategorySpendingComparison,
} from '../database/repositories/analyticsRepository';

import {
  getWeekRange,
  getPreviousWeekRange,
  getMonthRange,
  getPreviousMonthRange,
} from '../utils/analyticsDateUtils';

type Period = 'WEEKLY' | 'MONTHLY';

const formatAmount = (paise: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(paise / 100);
};

const AnalyticsScreen = () => {
  const db = useSQLiteContext();

  const [period, setPeriod] = useState<Period>('MONTHLY');

  const [spending, setSpending] = useState<
    CategorySpendingComparison[]
  >([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setLoading(true);

        const today = new Date();

        const currentRange =
          period === 'WEEKLY'
            ? getWeekRange(today)
            : getMonthRange(today);

        const previousRange =
          period === 'WEEKLY'
            ? getPreviousWeekRange(today)
            : getPreviousMonthRange(today);

        const result = await getCategorySpendingComparison(
          db,
          currentRange,
          previousRange,
        );

        setSpending(result);
      } catch (error) {
        console.error('Failed to load analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    loadAnalytics();
  }, [db, period]);

  const totalCurrent = spending.reduce(
    (total, item) => total + item.currentSpentPaise,
    0,
  );

  const totalPrevious = spending.reduce(
    (total, item) => total + item.previousSpentPaise,
    0,
  );

  const totalDifference = totalCurrent - totalPrevious;

  const overallChange =
    totalPrevious === 0
      ? null
      : (totalDifference / totalPrevious) * 100;

  const maxSpending = Math.max(
    ...spending.map(item => item.currentSpentPaise),
    1,
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Spending Insights</Text>
          <Text style={styles.subtitle}>
            Understand where your money goes
          </Text>
        </View>

        {/* Period selector */}
        <View style={styles.periodContainer}>
          <Pressable
            style={[
              styles.periodButton,
              period === 'WEEKLY' && styles.activePeriod,
            ]}
            onPress={() => setPeriod('WEEKLY')}
          >
            <Text
              style={[
                styles.periodText,
                period === 'WEEKLY' && styles.activePeriodText,
              ]}
            >
              Weekly
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.periodButton,
              period === 'MONTHLY' && styles.activePeriod,
            ]}
            onPress={() => setPeriod('MONTHLY')}
          >
            <Text
              style={[
                styles.periodText,
                period === 'MONTHLY' && styles.activePeriodText,
              ]}
            >
              Monthly
            </Text>
          </Pressable>
        </View>

        {/* Total spending */}
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>
            Total Spending
          </Text>

          <Text style={styles.totalAmount}>
            {formatAmount(totalCurrent)}
          </Text>

          <Text style={styles.comparisonText}>
            {overallChange === null
              ? 'No previous spending to compare'
              : `${overallChange > 0 ? '↑' : overallChange < 0 ? '↓' : '→'} ${
                  Math.abs(overallChange).toFixed(1)
                }% compared to previous ${period === 'WEEKLY' ? 'week' : 'month'}`}
          </Text>

          <Text style={styles.previousAmount}>
            Previous period: {formatAmount(totalPrevious)}
          </Text>
        </View>

        {/* Category breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Category-wise Spending
          </Text>

          {loading ? (
            <Text style={styles.emptyText}>
              Loading analytics...
            </Text>
          ) : spending.length === 0 ? (
            <Text style={styles.emptyText}>
              No successful transactions in this period yet.
            </Text>
          ) : (
            spending.map(item => {
              const barWidth =
                (item.currentSpentPaise / maxSpending) * 100;

              return (
                <View
                  key={item.categoryId}
                  style={styles.categoryItem}
                >
                  <View style={styles.categoryHeader}>
                    <Text style={styles.categoryName}>
                      {item.categoryName}
                    </Text>

                    <Text style={styles.categoryAmount}>
                      {formatAmount(item.currentSpentPaise)}
                    </Text>
                  </View>

                  <View style={styles.progressBackground}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${barWidth}%` },
                      ]}
                    />
                  </View>

                  <Text style={styles.changeText}>
                    {item.changePercentage === null
                      ? item.previousSpentPaise === 0 &&
                        item.currentSpentPaise > 0
                        ? 'New spending this period'
                        : 'No previous spending'
                      : `${item.differencePaise > 0 ? '↑' : item.differencePaise < 0 ? '↓' : '→'} ${Math.abs(item.changePercentage).toFixed(1)}% compared to previous period`}
                  </Text>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  periodContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: COLORS.white,
    padding: 5,
    borderRadius: 12,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 11,
    alignItems: 'center',
    borderRadius: 9,
  },
  activePeriod: {
    backgroundColor: COLORS.accent,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activePeriodText: {
    color: COLORS.white,
  },
  summaryCard: {
    margin: 20,
    padding: 20,
    borderRadius: 18,
    backgroundColor: COLORS.balanceCard,
  },
  summaryLabel: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  totalAmount: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  comparisonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  previousAmount: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 18,
  },
  categoryItem: {
    marginBottom: 22,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  progressBackground: {
    height: 9,
    borderRadius: 10,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: 9,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
  },
  changeText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 7,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingVertical: 30,
  },
});

export default AnalyticsScreen;

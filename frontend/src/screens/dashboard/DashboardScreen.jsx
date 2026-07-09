import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import Loader from '../../components/Loader/Loader';
import { useAuth } from '../../hooks/useAuth';
import { useDashboardSummary, useRecentTransactions, useMonthlyAnalytics } from '../../hooks/useDashboard';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORY_ICONS = {
  food: 'fast-food-outline',
  transport: 'car-outline',
  shopping: 'bag-outline',
  entertainment: 'game-controller-outline',
  health: 'heart-outline',
  bills: 'receipt-outline',
  education: 'school-outline',
  salary: 'cash-outline',
  freelance: 'laptop-outline',
  investment: 'trending-up-outline',
  rent: 'home-outline',
  travel: 'airplane-outline',
  default: 'ellipsis-horizontal-outline',
};

const getCategoryIcon = (category) => {
  const key = category ? category.toLowerCase() : 'default';
  return CATEGORY_ICONS[key] || CATEGORY_ICONS.default;
};

const getCategoryColor = (category) => {
  const key = category ? category.toLowerCase() : 'default';
  const colors = {
    food: '#EC4899',
    transport: '#06B6D4',
    shopping: '#F59E0B',
    entertainment: '#8B5CF6',
    health: '#EF4444',
    bills: '#3B82F6',
    salary: '#10B981',
    freelance: '#10B981',
    default: '#64748B',
  };
  return colors[key] || colors.default;
};

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const theme = useAppStore((state) => state.theme);
  const currency = useAppStore((state) => state.currency);
  const appBudget = useAppStore((state) => state.monthlyBudget);
  const isDark = theme === 'dark';

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = useDashboardSummary();
  const { data: recentTxns, isLoading: recentLoading, refetch: refetchRecent } = useRecentTransactions();
  const { data: analytics, refetch: refetchAnalytics } = useMonthlyAnalytics();

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchSummary(), refetchRecent(), refetchAnalytics()]);
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Morning';
    if (hrs < 17) return 'Afternoon';
    return 'Evening';
  };

  const formatVal = (val) => {
    return `${currency}${Number(val || 0).toLocaleString('en-IN', {
      maximumFractionDigits: 0,
    })}`;
  };

  if (summaryLoading && !summary) {
    return <Loader message="Analyzing dashboard..." />;
  }

  const getFirstName = () => {
    if (!user?.fullName) return 'User';
    return user.fullName.split(' ')[0];
  };

  const totalExpense = summary?.totalExpense || 0;
  const budgetLimit = user?.monthlyBudget || appBudget;
  const remainingBudget = Math.max(0, budgetLimit - totalExpense);
  const budgetPercentage = Math.min(100, Math.round((totalExpense / budgetLimit) * 100));

  const getBudgetWarningColor = () => {
    if (budgetPercentage >= 90) return Colors.expense || '#EF4444';
    if (budgetPercentage >= 75) return Colors.warning || '#F59E0B';
    return Colors.primary || '#2563EB';
  };

  const maxChartValue = analytics && analytics.length > 0
    ? Math.max(...analytics.map((a) => Math.max(a.income, a.expense)), 1)
    : 1;

  const formatMonthName = (monthNum) => {
    const date = new Date();
    date.setMonth(monthNum - 1);
    return date.toLocaleString('en-US', { month: 'short' });
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={Colors.primary || '#2563EB'}
              colors={[Colors.primary || '#2563EB']}
            />
          }
          contentContainerStyle={styles.scrollContent}>
          
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: isDark ? (Colors.textSecondary || '#A0A3BD') : '#64748B' }]}>
                Good {getGreeting()},
              </Text>
              <Text style={[styles.userName, { color: isDark ? (Colors.textPrimary || '#FFFFFF') : '#111827' }]}>
                {getFirstName()} 👋
              </Text>
            </View>
            <View style={styles.headerRight}>
              <TouchableOpacity
                onPress={() => navigation.navigate('CalendarView')}
                style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                activeOpacity={0.7}>
                <Icon name="calendar-outline" size={20} color={Colors.primary || '#2563EB'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('AIInsightsTab')}
                style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                activeOpacity={0.7}>
                <Icon name="sparkles" size={20} color={Colors.primary || '#2563EB'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('ProfileTab')}
                style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                activeOpacity={0.7}>
                <Icon name="person" size={20} color={isDark ? '#FFFFFF' : '#111827'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Cards & Stats */}
          <View style={styles.balanceSection}>
            <GlassCard style={styles.balanceCard} variant="elevated">
              <Text style={[styles.balanceLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Total Balance</Text>
              <Text style={[styles.balanceAmount, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                {formatVal(summary?.balance || 0)}
              </Text>
              <View style={styles.statsRow}>
                <View style={styles.statCol}>
                  <View style={styles.statHeader}>
                    <Icon name="arrow-down-circle" size={16} color={Colors.income || '#22C55E'} />
                    <Text style={[styles.statLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Income</Text>
                  </View>
                  <Text style={[styles.statAmount, { color: Colors.income || '#22C55E' }]}>
                    {formatVal(summary?.totalIncome || 0)}
                  </Text>
                </View>
                <View style={styles.statCol}>
                  <View style={styles.statHeader}>
                    <Icon name="arrow-up-circle" size={16} color={Colors.expense || '#EF4444'} />
                    <Text style={[styles.statLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Expense</Text>
                  </View>
                  <Text style={[styles.statAmount, { color: Colors.expense || '#EF4444' }]}>
                    {formatVal(summary?.totalExpense || 0)}
                  </Text>
                </View>
              </View>
            </GlassCard>
          </View>

          {/* Monthly Budget Card */}
          <View style={styles.section}>
            <GlassCard style={styles.budgetCard}>
              <View style={styles.budgetHeader}>
                <Text style={[styles.budgetTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Monthly Budget</Text>
                <Text style={[styles.budgetValue, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                  {formatVal(budgetLimit)}
                </Text>
              </View>
              <View style={[styles.progressBarBg, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)' }]}>
                <View
                  style={[
                    styles.progressBar,
                    {
                      width: `${budgetPercentage}%`,
                      backgroundColor: getBudgetWarningColor(),
                    },
                  ]}
                />
              </View>
              <View style={styles.budgetFooter}>
                <Text style={[styles.budgetSubText, { color: isDark ? '#A0A3BD' : '#64748B' }]}>
                  {budgetPercentage}% consumed
                </Text>
                <Text style={[styles.budgetSubText, { color: getBudgetWarningColor(), fontWeight: '700' }]}>
                  {formatVal(remainingBudget)} left
                </Text>
              </View>
            </GlassCard>
          </View>

          {/* Quick Actions */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Quick Actions</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: Colors.surface, borderColor: Colors.border }]}
                onPress={() => navigation.navigate('AddTransactionTab')}
                activeOpacity={0.7}>
                <View style={[styles.actionIconBg, { backgroundColor: Colors.incomeBg || 'rgba(34, 197, 94, 0.1)' }]}>
                  <Icon name="wallet" size={22} color={Colors.income || '#22C55E'} />
                </View>
                <Text style={[styles.actionText, { color: Colors.textPrimary }]}>Add Record</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: Colors.surface, borderColor: Colors.border }]}
                onPress={() => navigation.navigate('AnalyticsTab')}
                activeOpacity={0.7}>
                <View style={[styles.actionIconBg, { backgroundColor: Colors.primaryLight || 'rgba(37, 99, 235, 0.1)' }]}>
                  <Icon name="bar-chart" size={22} color={Colors.primary || '#2563EB'} />
                </View>
                <Text style={[styles.actionText, { color: Colors.textPrimary }]}>View Charts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: Colors.surface, borderColor: Colors.border }]}
                onPress={() => navigation.navigate('AIInsightsTab')}
                activeOpacity={0.7}>
                <View style={[styles.actionIconBg, { backgroundColor: Colors.accentLight || 'rgba(139, 92, 246, 0.1)' }]}>
                  <Icon name="sparkles" size={22} color={Colors.accent || '#8B5CF6'} />
                </View>
                <Text style={[styles.actionText, { color: Colors.textPrimary }]}>AI Insights</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Monthly Spending Graph */}
          {analytics && analytics.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Monthly Trend</Text>
              <GlassCard>
                <View style={styles.chartContainer}>
                  {analytics.map((item, index) => (
                    <View key={index} style={styles.chartBarGroup}>
                      <View style={styles.chartBarsWrapper}>
                        <View
                          style={[
                            styles.chartBar,
                            styles.incomeBar,
                            { height: Math.max((item.income / maxChartValue) * 110, 4) },
                          ]}
                        />
                        <View
                          style={[
                            styles.chartBar,
                            styles.expenseBar,
                            { height: Math.max((item.expense / maxChartValue) * 110, 4) },
                          ]}
                        />
                      </View>
                      <Text style={[styles.chartLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>
                        {formatMonthName(item._id.month)}
                      </Text>
                    </View>
                  ))}
                </View>
                <View style={[styles.chartLegend, { borderTopColor: Colors.border }]}>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: Colors.income || '#22C55E' }]} />
                    <Text style={[styles.legendText, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Income</Text>
                  </View>
                  <View style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: Colors.expense || '#EF4444' }]} />
                    <Text style={[styles.legendText, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Expense</Text>
                  </View>
                </View>
              </GlassCard>
            </View>
          )}

          {/* Recent Transactions */}
          <View style={[styles.section, styles.lastSection]}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827', marginBottom: 0 }]}>
                Recent Transactions
              </Text>
              <TouchableOpacity onPress={() => navigation.navigate('TransactionsTab')}>
                <Text style={styles.seeAllText}>See All</Text>
              </TouchableOpacity>
            </View>

            {recentLoading && !recentTxns ? (
              <GlassCard style={styles.recentLoadingCard}>
                <Text style={[styles.emptyText, { color: isDark ? '#A0A3BD' : '#64748B' }]}>Fetching records...</Text>
              </GlassCard>
            ) : !recentTxns || recentTxns.length === 0 ? (
              <GlassCard style={styles.recentLoadingCard}>
                <Text style={[styles.emptyText, { color: isDark ? '#A0A3BD' : '#64748B' }]}>No transactions yet.</Text>
              </GlassCard>
            ) : (
              <View style={styles.txnList}>
                {recentTxns.slice(0, 4).map((txn) => {
                  const isExpense = txn.type === 'expense';
                  return (
                    <TouchableOpacity
                      key={txn._id}
                      style={[
                        styles.txnItem,
                        {
                          backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF',
                          borderColor: isDark ? (Colors.border || 'rgba(255,255,255,0.06)') : '#E2E8F0',
                        },
                      ]}
                      onPress={() => navigation.navigate('TransactionDetail', { id: txn._id })}
                      activeOpacity={0.75}>
                      <View style={styles.txnLeft}>
                        <View
                          style={[
                            styles.categoryIconBg,
                            { backgroundColor: getCategoryColor(txn.category) + '15' },
                          ]}>
                          <Icon
                            name={getCategoryIcon(txn.category)}
                            size={20}
                            color={getCategoryColor(txn.category)}
                          />
                        </View>
                        <View style={styles.txnMeta}>
                          <Text style={[styles.txnCategory, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                            {txn.category}
                          </Text>
                          <Text style={[styles.txnDesc, { color: isDark ? '#A0A3BD' : '#64748B' }]} numberOfLines={1}>
                            {txn.description || 'No description'}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.txnRight}>
                        <Text
                          style={[
                            styles.txnAmount,
                            { color: isExpense ? (Colors.expense || '#EF4444') : (Colors.income || '#22C55E') },
                          ]}>
                          {isExpense ? '-' : '+'}
                          {formatVal(txn.amount)}
                        </Text>
                        <Text style={[styles.txnDate, { color: isDark ? '#6B6E8A' : '#94A3B8' }]}>
                          {new Date(txn.transactionDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingTop: Spacing.md || 12,
    marginBottom: Spacing.lg || 16,
  },
  greeting: {
    ...Typography.bodySmall,
  },
  userName: {
    ...Typography.h2,
    fontWeight: '800',
  },
  headerRight: {
    flexDirection: 'row',
    gap: Spacing.sm || 8,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  balanceSection: {
    paddingHorizontal: Spacing.screenPadding || 20,
    marginBottom: Spacing.base || 16,
  },
  balanceCard: {
    padding: 20,
  },
  balanceLabel: {
    ...Typography.caption,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  balanceAmount: {
    ...Typography.amount,
    fontSize: 32,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    justifyContent: 'space-between',
  },
  statCol: {
    flex: 1,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statLabel: {
    ...Typography.caption,
    fontWeight: '500',
  },
  statAmount: {
    ...Typography.amountSmall,
    fontSize: 16,
    marginTop: 2,
  },
  section: {
    paddingHorizontal: Spacing.screenPadding || 20,
    marginBottom: Spacing.base || 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md || 12,
  },
  sectionTitle: {
    ...Typography.subtitle,
    fontWeight: '700',
    marginBottom: Spacing.md || 12,
  },
  budgetCard: {
    padding: 16,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm || 8,
  },
  budgetTitle: {
    ...Typography.bodySmall,
    fontWeight: '600',
  },
  budgetValue: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: Spacing.sm || 8,
  },
  progressBar: {
    height: '100%',
    borderRadius: 4,
  },
  budgetFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetSubText: {
    ...Typography.caption,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.sm || 8,
  },
  actionBtn: {
    flex: 1,
    padding: 12,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  actionIconBg: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  actionText: {
    ...Typography.caption,
    fontWeight: '600',
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
    paddingTop: 10,
    paddingHorizontal: 8,
  },
  chartBarGroup: {
    alignItems: 'center',
    flex: 1,
  },
  chartBarsWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    height: '100%',
  },
  chartBar: {
    width: 10,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  incomeBar: {
    backgroundColor: '#10B981',
  },
  expenseBar: {
    backgroundColor: '#EF4444',
  },
  chartLabel: {
    ...Typography.caption,
    fontSize: 10,
    marginTop: 6,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 14,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...Typography.caption,
  },
  seeAllText: {
    ...Typography.bodySmall,
    color: Colors.primary || '#2563EB',
    fontWeight: '600',
  },
  recentLoadingCard: {
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    ...Typography.bodySmall,
  },
  txnList: {
    gap: 10,
  },
  txnItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  txnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txnMeta: {
    flex: 1,
  },
  txnCategory: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  txnDesc: {
    ...Typography.caption,
    marginTop: 2,
  },
  txnRight: {
    alignItems: 'flex-end',
  },
  txnAmount: {
    ...Typography.body,
    fontWeight: '700',
  },
  txnDate: {
    ...Typography.caption,
    fontSize: 10,
    marginTop: 2,
  },
  lastSection: {
    marginBottom: 0,
  },
});

export default DashboardScreen;

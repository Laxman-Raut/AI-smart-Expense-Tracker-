import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { LineChart, PieChart } from 'react-native-chart-kit';

import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import Loader from '../../components/Loader/Loader';
import {
  fetchCategoryAnalytics,
  fetchAnalyticsReport,
  fetchBudgetUtilization,
  fetchYearlyComparison,
} from '../../api/analytics';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const SCREEN_WIDTH = Dimensions.get('window').width;

const AnalyticsScreen = () => {
  const theme = useAppStore((state) => state.theme);
  const currency = useAppStore((state) => state.currency);
  const isDark = theme === 'dark';

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeRange, setActiveRange] = useState('monthly'); // 'monthly' | 'yearly'

  const [categoryData, setCategoryData] = useState([]);
  const [reportData, setReportData] = useState([]);
  const [budgetData, setBudgetData] = useState(null);
  const [yearlyData, setYearlyData] = useState(null);

  const loadData = async () => {
    try {
      const [cats, report, budget, yearly] = await Promise.all([
        fetchCategoryAnalytics(),
        fetchAnalyticsReport(),
        fetchBudgetUtilization(),
        fetchYearlyComparison(),
      ]);

      if (cats.success) setCategoryData(cats.data);
      if (report.success) setReportData(report.data);
      if (budget.success) setBudgetData(budget.data);
      if (yearly.success) setYearlyData(yearly.data);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return <Loader message="Rendering financial charts..." />;
  }

  // Prepping Line Chart (Spend Trend over time)
  const lineChartData = {
    labels: reportData.map((item) => {
      const d = new Date();
      d.setMonth(item._id.month - 1);
      return d.toLocaleString('en-US', { month: 'short' });
    }),
    datasets: [
      {
        data: reportData.map((item) => item.expense),
        color: (opacity = 1) => Colors.expense || `rgba(239, 68, 68, ${opacity})`,
        strokeWidth: 3,
      },
    ],
  };

  // Pie chart categories formatted safely
  const pieData = categoryData.map((item) => ({
    name: item.category,
    amount: item.amount,
    color: item.color,
    legendFontColor: isDark ? '#A0A3BD' : '#64748B',
    legendFontSize: 11,
  }));

  // Calculate total spent from category analytics
  const totalSpent = categoryData.reduce((sum, item) => sum + item.amount, 0);

  const chartConfig = {
    backgroundColor: isDark ? '#0A0E1A' : '#FFFFFF',
    backgroundGradientFrom: isDark ? '#0A0E1A' : '#FFFFFF',
    backgroundGradientTo: isDark ? '#0A0E1A' : '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(138, 63, 252, ${opacity})`,
    labelColor: (opacity = 1) => isDark ? `rgba(255, 255, 255, ${opacity * 0.6})` : `rgba(17, 24, 39, ${opacity * 0.6})`,
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: Colors.primary || '#2563EB',
    },
    useShadowColorFromDataset: false,
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>Analytics</Text>
          <View style={[styles.rangeTabs, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', borderColor: Colors.border }]}>
            <TouchableOpacity
              onPress={() => setActiveRange('monthly')}
              style={[styles.rangeTab, activeRange === 'monthly' && styles.rangeTabActive]}>
              <Text style={[styles.rangeTabText, activeRange === 'monthly' && styles.rangeTabTextActive]}>Month</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setActiveRange('yearly')}
              style={[styles.rangeTab, activeRange === 'yearly' && styles.rangeTabActive]}>
              <Text style={[styles.rangeTabText, activeRange === 'yearly' && styles.rangeTabTextActive]}>Year</Text>
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
          contentContainerStyle={styles.content}>
          
          {/* Key Metrics Cards */}
          <View style={styles.metricsRow}>
            <GlassCard style={styles.metricCard} variant="income">
              <Text style={styles.metricLabel}>Savings Rate</Text>
              <Text style={[styles.metricValue, { color: Colors.income || '#22C55E' }]}>
                {budgetData?.savingsPercentage || 24}%
              </Text>
              <Text style={styles.metricSub}>Of total monthly income</Text>
            </GlassCard>
            <GlassCard style={styles.metricCard} variant={budgetData?.utilizationPercentage > 80 ? 'expense' : 'default'}>
              <Text style={styles.metricLabel}>Budget Burned</Text>
              <Text style={[styles.metricValue, { color: budgetData?.utilizationPercentage > 80 ? (Colors.expense || '#EF4444') : (Colors.primary || '#2563EB') }]}>
                {budgetData?.utilizationPercentage || 76}%
              </Text>
              <Text style={styles.metricSub}>Of monthly budget limit</Text>
            </GlassCard>
          </View>

          {/* Category Allocation Donut Chart (Circle) */}
          <View style={styles.chartBlock}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Category Allocation</Text>
            <GlassCard style={styles.chartCard}>
              <View style={styles.chartContainer}>
                <PieChart
                  data={pieData}
                  width={SCREEN_WIDTH - 48}
                  height={180}
                  chartConfig={chartConfig}
                  accessor="amount"
                  backgroundColor="transparent"
                  paddingLeft="40"
                  hasLegend={false} // Disable default legend to make it centered
                  absolute
                />
                
                {/* Donut Mask in the Center */}
                <View style={[styles.donutCenter, { backgroundColor: isDark ? (Colors.surface || '#0A0E1A') : '#FFFFFF', borderColor: Colors.border }]}>
                  <Text style={[styles.donutValue, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                    {currency}{totalSpent.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.donutLabel}>Total Spent</Text>
                </View>
              </View>

              {/* Custom Legend List */}
              <View style={styles.legendContainer}>
                {categoryData.map((cat) => (
                  <View key={cat.category} style={[styles.legendRow, { borderBottomColor: Colors.border }]}>
                    <View style={styles.legendLeft}>
                      <View style={[styles.colorDot, { backgroundColor: cat.color }]} />
                      <Text style={[styles.legendName, { color: isDark ? '#FFFFFF' : '#111827' }]}>{cat.category}</Text>
                    </View>
                    <View style={styles.legendRight}>
                      <Text style={[styles.legendAmt, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                        {currency}{cat.amount.toLocaleString('en-IN')}
                      </Text>
                      <Text style={styles.legendPct}>{cat.percentage}%</Text>
                    </View>
                  </View>
                ))}
              </View>
            </GlassCard>
          </View>

          {/* Spending Trend Line Chart */}
          <View style={styles.chartBlock}>
            <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Expense Velocity</Text>
            <GlassCard style={styles.chartCard}>
              <LineChart
                data={lineChartData}
                width={SCREEN_WIDTH - 48}
                height={180}
                chartConfig={chartConfig}
                bezier
                style={styles.chart}
              />
            </GlassCard>
          </View>

          {/* Yearly Performance Comparison */}
          {yearlyData && activeRange === 'yearly' && (
            <View style={[styles.chartBlock, styles.lastBlock]}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Yearly Audit</Text>
              <GlassCard style={styles.auditCard}>
                <View style={styles.auditCol}>
                  <Text style={styles.auditYearLabel}>This Year</Text>
                  <Text style={[styles.auditAmt, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                    {currency}
                    {yearlyData.thisYear.savings.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.auditSub}>Net Savings</Text>
                </View>
                <View style={[styles.auditDivider, { backgroundColor: Colors.border || 'rgba(255,255,255,0.06)' }]} />
                <View style={styles.auditCol}>
                  <Text style={styles.auditYearLabel}>Growth</Text>
                  <View style={styles.growthRow}>
                    <Icon name="trending-up-outline" size={18} color={Colors.income || '#22C55E'} />
                    <Text style={[styles.growthValue, { color: Colors.income || '#22C55E' }]}>
                      +{yearlyData.growthRate}%
                    </Text>
                  </View>
                  <Text style={styles.auditSub}>Year-on-Year Savings</Text>
                </View>
              </GlassCard>
            </View>
          )}

        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingTop: Spacing.md || 12,
    marginBottom: Spacing.md || 12,
  },
  title: {
    ...Typography.h2,
    fontWeight: '800',
  },
  rangeTabs: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 3,
    borderWidth: 1,
  },
  rangeTab: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 17,
  },
  rangeTabActive: {
    backgroundColor: Colors.primary || '#2563EB',
  },
  rangeTabText: {
    ...Typography.caption,
    fontWeight: '700',
    color: '#94A3B8',
  },
  rangeTabTextActive: {
    color: '#FFFFFF',
  },
  content: {
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingBottom: 40,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    flex: 1,
    padding: 16,
  },
  metricLabel: {
    ...Typography.caption,
    color: '#A0A3BD',
    fontWeight: '600',
  },
  metricValue: {
    ...Typography.h2,
    fontSize: 24,
    fontWeight: '800',
    marginVertical: 4,
  },
  metricSub: {
    ...Typography.caption,
    fontSize: 10,
    color: '#6B6E8A',
  },
  chartBlock: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...Typography.subtitle,
    fontWeight: '700',
    marginBottom: 12,
  },
  chartCard: {
    paddingHorizontal: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  chartContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: 180,
    width: '100%',
  },
  chart: {
    borderRadius: 16,
  },
  donutCenter: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  donutValue: {
    ...Typography.amountSmall,
    fontSize: 15,
    fontWeight: '800',
  },
  donutLabel: {
    ...Typography.caption,
    color: '#6B6E8A',
    fontSize: 8,
    marginTop: 2,
    textTransform: 'uppercase',
    fontWeight: '700',
  },
  legendContainer: {
    width: '100%',
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 10,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendName: {
    ...Typography.bodySmall,
    fontWeight: '600',
  },
  legendRight: {
    alignItems: 'flex-end',
  },
  legendAmt: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  legendPct: {
    ...Typography.caption,
    fontSize: 10,
    color: '#6B6E8A',
    marginTop: 1,
  },
  auditCard: {
    flexDirection: 'row',
    padding: 20,
  },
  auditCol: {
    flex: 1,
    alignItems: 'center',
  },
  auditDivider: {
    width: 1,
    height: '100%',
  },
  auditYearLabel: {
    ...Typography.caption,
    color: '#A0A3BD',
    fontWeight: '600',
  },
  auditAmt: {
    ...Typography.h3,
    fontWeight: '800',
    marginVertical: 6,
  },
  growthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginVertical: 6,
  },
  growthValue: {
    ...Typography.h3,
    fontSize: 18,
    fontWeight: '800',
  },
  auditSub: {
    ...Typography.caption,
    fontSize: 10,
    color: '#6B6E8A',
  },
  lastBlock: {
    marginBottom: 0,
  },
});

export default AnalyticsScreen;

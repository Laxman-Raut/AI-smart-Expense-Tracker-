import apiClient from './client';

// Category-wise spending simulation mapping standard categories
export const fetchCategoryAnalytics = async () => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 500));
  
  return {
    success: true,
    data: [
      { category: 'Food', amount: 15400, percentage: 31, color: '#2563EB', icon: 'fast-food' },
      { category: 'Shopping', amount: 9800, percentage: 20, color: '#F59E0B', icon: 'bag' },
      { category: 'Bills', amount: 7500, percentage: 15, color: '#EF4444', icon: 'receipt' },
      { category: 'Entertainment', amount: 5900, percentage: 12, color: '#EC4899', icon: 'game-controller' },
      { category: 'Transport', amount: 4800, percentage: 10, color: '#06B6D4', icon: 'car' },
      { category: 'Others', amount: 6200, percentage: 12, color: '#10B981', icon: 'ellipsis-horizontal' },
    ],
  };
};

// Monthly analytics (calling real endpoint but formatting for analytics view)
export const fetchAnalyticsReport = async () => {
  try {
    const response = await apiClient.get('dashboard/monthly');
    return response.data;
  } catch (error) {
    console.warn('Analytics API error, falling back to simulated data:', error.message);
    return {
      success: true,
      data: [
        { _id: { month: 1 }, income: 45000, expense: 32000 },
        { _id: { month: 2 }, income: 48000, expense: 35000 },
        { _id: { month: 3 }, income: 52000, expense: 28000 },
        { _id: { month: 4 }, income: 50000, expense: 41000 },
        { _id: { month: 5 }, income: 55000, expense: 39000 },
        { _id: { month: 6 }, income: 60000, expense: 38000 },
      ],
    };
  }
};

// Yearly comparison report
export const fetchYearlyComparison = async () => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return {
    success: true,
    data: {
      thisYear: { totalIncome: 310000, totalExpense: 213000, savings: 97000 },
      lastYear: { totalIncome: 280000, totalExpense: 195000, savings: 85000 },
      growthRate: 10.7, // percentage
    },
  };
};

// Budget utilization and savings stats
export const fetchBudgetUtilization = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return {
    success: true,
    data: {
      budgetLimit: 50000,
      currentSpent: 38000,
      utilizationPercentage: 76,
      savingsPercentage: 24,
      daysRemaining: 12,
    },
  };
};

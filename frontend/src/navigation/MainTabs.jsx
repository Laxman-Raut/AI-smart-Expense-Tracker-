import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import DashboardScreen from '../screens/dashboard/DashboardScreen';
import TransactionsScreen from '../screens/transactions/TransactionsScreen';
import AddTransactionScreen from '../screens/transactions/AddTransactionScreen';
import TransactionDetailScreen from '../screens/transactions/TransactionDetailScreen';
import AnalyticsScreen from '../screens/analytics/AnalyticsScreen';
import AIInsightsScreen from '../screens/ai/AIInsightsScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import CalendarViewScreen from '../screens/calendar/CalendarViewScreen';
import { Colors, Typography } from '../theme';
import useAppStore from '../store/useAppStore';

const Tab = createBottomTabNavigator();
const DashboardStack = createNativeStackNavigator();
const TransactionsStack = createNativeStackNavigator();

const DashboardStackScreen = () => (
  <DashboardStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <DashboardStack.Screen name="DashboardHome" component={DashboardScreen} />
    <DashboardStack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    <DashboardStack.Screen name="AddTransaction" component={AddTransactionScreen} />
    <DashboardStack.Screen name="CalendarView" component={CalendarViewScreen} />
  </DashboardStack.Navigator>
);

const TransactionsStackScreen = () => (
  <TransactionsStack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <TransactionsStack.Screen name="TransactionsList" component={TransactionsScreen} />
    <TransactionsStack.Screen name="AddTransaction" component={AddTransactionScreen} />
    <TransactionsStack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    <TransactionsStack.Screen name="CalendarView" component={CalendarViewScreen} />
  </TransactionsStack.Navigator>
);

const CustomTabBarButton = ({ children, onPress }) => (
  <TouchableOpacity
    style={styles.customTabButtonContainer}
    activeOpacity={0.8}
    onPress={onPress}>
    <View style={styles.customTabButton}>
      <Icon name="add" size={28} color="#FFFFFF" />
    </View>
  </TouchableOpacity>
);

const MainTabs = () => {
  const theme = useAppStore((state) => state.theme);
  const isDark = theme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF',
            borderTopColor: isDark ? (Colors.border || 'rgba(255, 255, 255, 0.08)') : '#E2E8F0',
          },
        ],
        tabBarActiveTintColor: Colors.primary || '#2563EB',
        tabBarInactiveTintColor: isDark ? (Colors.textMuted || '#6B6E8A') : '#94A3B8',
        tabBarLabelStyle: styles.tabLabel,
      }}>
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStackScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
          ),
        }}
      />
      
      <Tab.Screen
        name="TransactionsTab"
        component={TransactionsStackScreen}
        options={{
          tabBarLabel: 'Activity',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon name={focused ? 'swap-horizontal' : 'swap-horizontal-outline'} size={22} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="AddTransactionTab"
        component={AddTransactionScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: (props) => <CustomTabBarButton {...props} />,
        }}
      />

      <Tab.Screen
        name="AnalyticsTab"
        component={AnalyticsScreen}
        options={{
          tabBarLabel: 'Analytics',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon name={focused ? 'bar-chart' : 'bar-chart-outline'} size={22} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size, focused }) => (
            <Icon name={focused ? 'person' : 'person-outline'} size={22} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    paddingTop: 8,
    paddingBottom: 8,
    height: 65,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  tabLabel: {
    ...Typography.caption,
    fontSize: 10,
    marginTop: 2,
    fontWeight: '600',
  },
  customTabButtonContainer: {
    top: -15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customTabButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primary || '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary || '#2563EB',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 6,
    elevation: 5,
  },
});

export default MainTabs;

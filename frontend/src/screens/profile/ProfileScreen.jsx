import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import PrimaryButton from '../../components/Button/PrimaryButton';
import Avatar from '../../components/Avatar/Avatar';
import ConfirmationDialog from '../../components/BottomSheet/ConfirmationDialog';
import BottomSheet from '../../components/BottomSheet/BottomSheet';
import { useAuth } from '../../hooks/useAuth';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const ProfileScreen = () => {
  const { user, logout, refreshProfile } = useAuth();
  
  // Zustand States
  const theme = useAppStore((state) => state.theme);
  const currency = useAppStore((state) => state.currency);
  const monthlyBudget = useAppStore((state) => state.monthlyBudget);
  const notificationsEnabled = useAppStore((state) => state.notificationsEnabled);
  
  const setTheme = useAppStore((state) => state.setTheme);
  const setCurrency = useAppStore((state) => state.setCurrency);
  const setMonthlyBudget = useAppStore((state) => state.setMonthlyBudget);
  const setNotificationsEnabled = useAppStore((state) => state.setNotificationsEnabled);

  const isDark = theme === 'dark';

  // Local UI States
  const [logoutVisible, setLogoutVisible] = useState(false);
  const [currencySheetVisible, setCurrencySheetVisible] = useState(false);
  const [budgetSheetVisible, setBudgetSheetVisible] = useState(false);
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));

  const handleToggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  const handleToggleNotifications = () => {
    setNotificationsEnabled(!notificationsEnabled);
  };

  const handleUpdateBudget = () => {
    const val = Number(budgetInput);
    if (isNaN(val) || val <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid budget amount');
      return;
    }
    setMonthlyBudget(val);
    setBudgetSheetVisible(false);
  };

  const handleCurrencySelect = (symbol) => {
    setCurrency(symbol);
    setCurrencySheetVisible(false);
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>Profile</Text>
          </View>

          {/* Avatar & Name */}
          <View style={styles.profileSection}>
            <Avatar name={user?.fullName || 'User'} size={88} />
            <Text style={[styles.fullName, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              {user?.fullName || 'ExpenseAI User'}
            </Text>
            <Text style={[styles.email, { color: isDark ? '#A0A3BD' : '#64748B' }]}>
              {user?.email || 'user@expenseai.com'}
            </Text>
          </View>

          {/* Info Settings Cards */}
          <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>FINANCIALS</Text>
          <GlassCard style={styles.menuCard}>
            <ProfileOption
              isDark={isDark}
              icon="cash-outline"
              label="Active Currency"
              value={currency === '₹' ? 'INR (₹)' : `USD (${currency})`}
              onPress={() => setCurrencySheetVisible(true)}
            />
            <ProfileOption
              isDark={isDark}
              icon="wallet-outline"
              label="Monthly Budget"
              value={`${currency}${monthlyBudget.toLocaleString('en-IN')}`}
              onPress={() => {
                setBudgetInput(String(monthlyBudget));
                setBudgetSheetVisible(true);
              }}
              isLast
            />
          </GlassCard>

          <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>PREFERENCES</Text>
          <GlassCard style={styles.menuCard}>
            <View style={[styles.optionRow, styles.borderBottom, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0' }]}>
              <View style={styles.optionLeft}>
                <Icon name="moon-outline" size={20} color={Colors.primary || '#2563EB'} />
                <Text style={[styles.optionLabel, { color: isDark ? '#FFFFFF' : '#111827' }]}>Dark Theme</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={handleToggleTheme}
                trackColor={{ false: '#94A3B8', true: Colors.primary || '#2563EB' }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.optionRow}>
              <View style={styles.optionLeft}>
                <Icon name="notifications-outline" size={20} color={Colors.primary || '#2563EB'} />
                <Text style={[styles.optionLabel, { color: isDark ? '#FFFFFF' : '#111827' }]}>Push Notifications</Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={handleToggleNotifications}
                trackColor={{ false: '#94A3B8', true: Colors.primary || '#2563EB' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </GlassCard>

          <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>SECURITY</Text>
          <GlassCard style={styles.menuCard}>
            <ProfileLink isDark={isDark} icon="shield-checkmark-outline" label="Privacy Settings" />
            <ProfileLink isDark={isDark} icon="lock-closed-outline" label="Account Security" isLast />
          </GlassCard>

          {/* App Version */}
          <Text style={styles.versionText}>ExpenseAI Secure Client v1.1.0</Text>

          {/* Logout */}
          <PrimaryButton
            title="Log Out"
            onPress={() => setLogoutVisible(true)}
            variant="outline"
            style={[styles.logoutBtn, { borderColor: Colors.expense || '#EF4444' }]}
            textStyle={{ color: Colors.expense || '#EF4444' }}
            icon={<Icon name="log-out-outline" size={20} color={Colors.expense || '#EF4444'} />}
          />
        </ScrollView>

        {/* Currency Bottom Sheet */}
        <BottomSheet
          visible={currencySheetVisible}
          onClose={() => setCurrencySheetVisible(false)}
          title="Select Local Currency">
          <View style={styles.sheetOptions}>
            {[
              { label: 'Indian Rupee (₹)', symbol: '₹' },
              { label: 'US Dollar ($)', symbol: '$' },
              { label: 'Euro (€)', symbol: '€' },
              { label: 'British Pound (£)', symbol: '£' },
            ].map((opt) => {
              const active = currency === opt.symbol;
              return (
                <TouchableOpacity
                  key={opt.symbol}
                  style={[
                    styles.sheetOptionBtn,
                    { backgroundColor: active ? (Colors.primary || '#2563EB') : (isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9') },
                  ]}
                  onPress={() => handleCurrencySelect(opt.symbol)}
                  activeOpacity={0.7}>
                  <Text style={{ color: active ? '#FFFFFF' : (isDark ? '#A0A3BD' : '#64748B'), fontWeight: '700' }}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </BottomSheet>

        {/* Monthly Budget Sheet */}
        <BottomSheet
          visible={budgetSheetVisible}
          onClose={() => setBudgetSheetVisible(false)}
          title="Modify Monthly Budget">
          <View style={styles.budgetEditBox}>
            <TextInput
              style={[
                styles.budgetTextInput,
                {
                  color: isDark ? '#FFFFFF' : '#111827',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9',
                  borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#CBD5E1',
                },
              ]}
              value={budgetInput}
              onChangeText={setBudgetInput}
              keyboardType="numeric"
              placeholder="Enter limit amount"
              placeholderTextColor="#6B6E8A"
              autoFocus
            />
            <PrimaryButton
              title="Save Changes"
              onPress={handleUpdateBudget}
              style={{ marginTop: 12 }}
            />
          </View>
        </BottomSheet>

        {/* Logout Confirmation */}
        <ConfirmationDialog
          visible={logoutVisible}
          onClose={() => setLogoutVisible(false)}
          onConfirm={logout}
          title="Confirm Log Out"
          description="Are you sure you want to end your active session and log out of ExpenseAI?"
          confirmTitle="Log Out"
        />
      </SafeAreaView>
    </GradientBackground>
  );
};

const ProfileOption = ({ icon, label, value, onPress, isLast, isDark }) => (
  <TouchableOpacity
    style={[styles.optionRow, !isLast && styles.borderBottom, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0' }]}
    onPress={onPress}
    activeOpacity={0.7}>
    <View style={styles.optionLeft}>
      <Icon name={icon} size={20} color={Colors.primary || '#2563EB'} />
      <Text style={[styles.optionLabel, { color: isDark ? '#FFFFFF' : '#111827' }]}>{label}</Text>
    </View>
    <View style={styles.optionRight}>
      <Text style={styles.optionValue}>{value}</Text>
      <Icon name="chevron-forward" size={16} color="#6B6E8A" />
    </View>
  </TouchableOpacity>
);

const ProfileLink = ({ icon, label, isLast, isDark }) => (
  <TouchableOpacity
    style={[styles.optionRow, !isLast && styles.borderBottom, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0' }]}
    activeOpacity={0.7}>
    <View style={styles.optionLeft}>
      <Icon name={icon} size={20} color={isDark ? '#A0A3BD' : '#64748B'} />
      <Text style={[styles.optionLabel, { color: isDark ? '#FFFFFF' : '#111827' }]}>{label}</Text>
    </View>
    <Icon name="chevron-forward" size={16} color="#6B6E8A" />
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingTop: Spacing.md || 12,
    paddingBottom: Spacing.md || 12,
  },
  title: {
    ...Typography.h2,
    fontWeight: '800',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: Spacing.xl || 24,
  },
  fullName: {
    ...Typography.h3,
    marginTop: Spacing.md || 12,
    fontWeight: '800',
  },
  email: {
    ...Typography.bodySmall,
    marginTop: 2,
  },
  sectionLabel: {
    ...Typography.label,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: Spacing.screenPadding || 20,
    marginBottom: 8,
    marginTop: 16,
  },
  menuCard: {
    marginHorizontal: Spacing.screenPadding || 20,
    padding: 0,
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
  },
  borderBottom: {
    borderBottomWidth: 1,
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionLabel: {
    ...Typography.body,
    fontWeight: '600',
  },
  optionRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  optionValue: {
    ...Typography.bodySmall,
    color: '#6B6E8A',
    fontWeight: '700',
  },
  versionText: {
    ...Typography.caption,
    color: '#6B6E8A',
    textAlign: 'center',
    marginTop: 32,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  logoutBtn: {
    marginHorizontal: Spacing.screenPadding || 20,
  },
  sheetOptions: {
    gap: 10,
  },
  sheetOptionBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  budgetEditBox: {
    gap: 8,
  },
  budgetTextInput: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;

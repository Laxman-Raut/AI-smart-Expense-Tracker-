import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import InputField from '../../components/Input/InputField';
import PasswordInput from '../../components/Input/PasswordInput';
import PrimaryButton from '../../components/Button/PrimaryButton';
import { useAuth } from '../../hooks/useAuth';
import { Colors, Typography, Spacing } from '../../theme';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const LoginScreen = ({ navigation }) => {
  const { login } = useAuth();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setApiError('');
    setLoading(true);
    try {
      await login(data.email.trim(), data.password);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Login failed. Please check your credentials.';
      setApiError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <Icon name="wallet-outline" size={48} color="#FFFFFF" />
              </View>
              <Text style={styles.appTitle}>ExpenseAI</Text>
              <Text style={styles.subtitle}>
                Smart expense tracking powered by AI
              </Text>
            </View>

            {/* Login Card */}
            <GlassCard style={styles.formCard}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Email Address"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    leftIcon="mail-outline"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="Enter your email"
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <PasswordInput
                    label="Password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder="Enter your password"
                    error={errors.password?.message}
                  />
                )}
              />

              <TouchableOpacity
                style={styles.forgotBtn}
                onPress={() => navigation.navigate('ForgotPassword')}
                activeOpacity={0.7}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              {apiError ? (
                <View style={styles.errorContainer}>
                  <Icon name="alert-circle-outline" size={18} color={Colors.expense || '#EF4444'} />
                  <Text style={styles.errorText}>{apiError}</Text>
                </View>
              ) : null}

              <PrimaryButton
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                loading={loading}
                style={styles.loginButton}
              />
            </GlassCard>

            {/* Register Footer */}
            <TouchableOpacity
              style={styles.footer}
              onPress={() => navigation.navigate('Register')}
              activeOpacity={0.7}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <Text style={styles.footerLink}>Register</Text>
            </TouchableOpacity>

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding || 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl || 24,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary || '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary || '#2563EB',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  appTitle: {
    ...Typography.h1,
    color: Colors.textPrimary || '#FFFFFF',
    marginTop: Spacing.md || 12,
    fontWeight: '800',
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary || '#A0A3BD',
    marginTop: Spacing.xs || 4,
    textAlign: 'center',
  },
  formCard: {
    padding: Spacing.lg || 20,
    gap: Spacing.md || 12,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: Spacing.sm || 8,
  },
  forgotText: {
    ...Typography.bodySmall,
    color: Colors.primary || '#2563EB',
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    borderRadius: 10,
    paddingVertical: Spacing.sm || 8,
    paddingHorizontal: Spacing.md || 12,
    gap: Spacing.xs || 4,
    marginTop: Spacing.xs || 4,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.expense || '#EF4444',
    flex: 1,
  },
  loginButton: {
    marginTop: Spacing.sm || 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xl || 24,
    paddingVertical: Spacing.md || 12,
  },
  footerText: {
    ...Typography.body,
    color: Colors.textSecondary || '#A0A3BD',
  },
  footerLink: {
    ...Typography.body,
    color: Colors.primary || '#2563EB',
    fontWeight: '700',
  },
});

export default LoginScreen;

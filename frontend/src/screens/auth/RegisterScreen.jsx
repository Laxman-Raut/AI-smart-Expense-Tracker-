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

const registerSchema = z.object({
  fullName: z.string().min(3, 'Full name must be at least 3 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

const RegisterScreen = ({ navigation }) => {
  const { register } = useAuth();
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    setApiError('');
    setLoading(true);
    try {
      await register(data.fullName.trim(), data.email.trim(), data.password);
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Registration failed. Please try again.';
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
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Start tracking your finances smartly
              </Text>
            </View>

            {/* Register Card */}
            <GlassCard style={styles.formCard}>
              <Controller
                control={control}
                name="fullName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="Full Name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    leftIcon="person-outline"
                    placeholder="Enter your full name"
                    error={errors.fullName?.message}
                  />
                )}
              />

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

              {apiError ? (
                <View style={styles.errorContainer}>
                  <Icon name="alert-circle-outline" size={18} color={Colors.expense || '#EF4444'} />
                  <Text style={styles.errorText}>{apiError}</Text>
                </View>
              ) : null}

              <PrimaryButton
                title="Sign Up"
                onPress={handleSubmit(onSubmit)}
                loading={loading}
                style={styles.registerButton}
              />
            </GlassCard>

            {/* Login Footer */}
            <TouchableOpacity
              style={styles.footer}
              onPress={() => navigation.navigate('Login')}
              activeOpacity={0.7}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <Text style={styles.footerLink}>Login</Text>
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
  title: {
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
  registerButton: {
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

export default RegisterScreen;

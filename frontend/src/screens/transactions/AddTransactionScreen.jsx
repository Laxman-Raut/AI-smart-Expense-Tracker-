import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import GradientBackground from '../../components/common/GradientBackground';
import InputField from '../../components/Input/InputField';
import PrimaryButton from '../../components/Button/PrimaryButton';
import Header from '../../components/Header/Header';
import CalendarModal from '../../components/Input/CalendarModal';
import { useCreateTransaction, useUpdateTransaction, useTransaction } from '../../hooks/useTransactions';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const CATEGORIES = [
  { name: 'Food', icon: 'fast-food-outline' },
  { name: 'Transport', icon: 'car-outline' },
  { name: 'Shopping', icon: 'bag-outline' },
  { name: 'Entertainment', icon: 'game-controller-outline' },
  { name: 'Health', icon: 'heart-outline' },
  { name: 'Bills', icon: 'receipt-outline' },
  { name: 'Education', icon: 'school-outline' },
  { name: 'Salary', icon: 'cash-outline' },
  { name: 'Freelance', icon: 'laptop-outline' },
  { name: 'Investment', icon: 'trending-up-outline' },
  { name: 'Rent', icon: 'home-outline' },
  { name: 'Travel', icon: 'airplane-outline' },
  { name: 'Custom', icon: 'add-circle-outline' },
];

const PAYMENT_METHODS = [
  { name: 'UPI', icon: 'phone-portrait-outline' },
  { name: 'Cash', icon: 'cash-outline' },
  { name: 'Credit Card', icon: 'card-outline' },
  { name: 'Debit Card', icon: 'card-outline' },
  { name: 'Wallet', icon: 'wallet-outline' },
  { name: 'Bank Transfer', icon: 'business-outline' },
];

const txnSchema = z.object({
  amount: z.string().min(1, 'Amount is required').refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Enter a valid amount greater than 0',
  }),
  category: z.string().min(1, 'Please select a category'),
  customCategory: z.string().optional(),
  description: z.string().min(3, 'Description must be at least 3 characters'),
  paymentMethod: z.string().min(1, 'Select a payment method'),
  note: z.string().optional(),
  transactionDate: z.string().min(10, 'Use YYYY-MM-DD format'),
}).superRefine((data, ctx) => {
  if (data.category === 'Custom') {
    if (!data.customCategory || !data.customCategory.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter custom category name',
        path: ['customCategory'],
      });
    } else if (data.customCategory.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Must be at least 2 characters',
        path: ['customCategory'],
      });
    }
  }
});

const AddTransactionScreen = ({ navigation, route }) => {
  const currency = useAppStore((state) => state.currency);
  const theme = useAppStore((state) => state.theme);
  const isDark = theme === 'dark';

  const editId = route.params?.id || route.params?.transactionId;
  const isEditing = !!editId;

  const { data: existingTxn } = useTransaction(editId || '');
  const createMutation = useCreateTransaction();
  const updateMutation = useUpdateTransaction();

  const [type, setType] = useState('expense');
  const [attachmentUploaded, setAttachmentUploaded] = useState(false);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const getTodayString = () => {
    return new Date().toISOString().split('T')[0];
  };

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(txnSchema),
    defaultValues: {
      amount: '',
      category: '',
      customCategory: '',
      description: '',
      paymentMethod: 'UPI',
      note: '',
      transactionDate: getTodayString(),
    },
  });

  const watchCategory = watch('category');
  const watchPaymentMethod = watch('paymentMethod');

  useEffect(() => {
    if (isEditing && existingTxn) {
      setType(existingTxn.type);
      setValue('amount', existingTxn.amount.toString());
      setValue('description', existingTxn.description);
      setValue('paymentMethod', existingTxn.paymentMethod);
      setValue('note', existingTxn.note || '');
      if (existingTxn.transactionDate) {
        setValue('transactionDate', existingTxn.transactionDate.split('T')[0]);
      }

      const isPredefined = CATEGORIES.some(c => c.name === existingTxn.category);
      if (isPredefined) {
        setValue('category', existingTxn.category);
        setValue('customCategory', '');
      } else {
        setValue('category', 'Custom');
        setValue('customCategory', existingTxn.category);
      }
    }
  }, [existingTxn, isEditing]);

  const handleSimulatedUpload = () => {
    setUploadingReceipt(true);
    setTimeout(() => {
      setUploadingReceipt(false);
      setAttachmentUploaded(true);
      Alert.alert('AI Receipt OCR', 'Receipt analyzed! Details populated automatically.');
      // Auto-fill some fields for the user
      setValue('amount', '650');
      setValue('description', 'Starbucks Coffee');
      setValue('category', 'Food');
      setValue('paymentMethod', 'Credit Card');
      setValue('note', 'OCR upload verification');
    }, 1500);
  };

  const handleRemoveAttachment = () => {
    setAttachmentUploaded(false);
  };

  const onSubmit = async (data) => {
    const finalCategory = data.category === 'Custom' ? data.customCategory.trim() : data.category;
    const payload = {
      type,
      category: finalCategory,
      description: data.description,
      amount: Number(data.amount),
      paymentMethod: data.paymentMethod,
      note: data.note || undefined,
      transactionDate: new Date(data.transactionDate).toISOString(),
    };

    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: editId, data: payload });
        Alert.alert('Success', 'Transaction updated successfully');
      } else {
        await createMutation.mutateAsync(payload);
        Alert.alert('Success', 'Transaction logged successfully');
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert(
        'Transaction Failed',
        error.response?.data?.message || error.message || 'Something went wrong. Please check inputs.'
      );
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <Header showBackButton title={isEditing ? 'Edit Record' : 'Log Transaction'} onBackPress={() => navigation.goBack()} />
        
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.flex}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}>
            
            {/* Type Selector Toggle */}
            <View style={[styles.typeToggle, { backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF', borderColor: isDark ? (Colors.border || 'rgba(255,255,255,0.08)') : '#E2E8F0' }]}>
              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  type === 'expense' && { backgroundColor: Colors.expenseBg || 'rgba(255, 82, 82, 0.12)' },
                ]}
                onPress={() => setType('expense')}
                activeOpacity={0.7}>
                <Icon
                  name="arrow-up-outline"
                  size={18}
                  color={type === 'expense' ? (Colors.expense || '#EF4444') : (isDark ? '#6B6E8A' : '#94A3B8')}
                />
                <Text
                  style={[
                    styles.typeText,
                    type === 'expense' && { color: Colors.expense || '#EF4444' },
                  ]}>
                  Expense
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.typeBtn,
                  type === 'income' && { backgroundColor: Colors.incomeBg || 'rgba(0, 230, 118, 0.12)' },
                ]}
                onPress={() => setType('income')}
                activeOpacity={0.7}>
                <Icon
                  name="arrow-down-outline"
                  size={18}
                  color={type === 'income' ? (Colors.income || '#22C55E') : (isDark ? '#6B6E8A' : '#94A3B8')}
                />
                <Text
                  style={[
                    styles.typeText,
                    type === 'income' && { color: Colors.income || '#22C55E' },
                  ]}>
                  Income
                </Text>
              </TouchableOpacity>
            </View>

            {/* Amount Box */}
            <View style={styles.amountContainer}>
              <Text style={[styles.currencySymbol, { color: isDark ? '#A0A3BD' : '#64748B' }]}>{currency}</Text>
              <Controller
                control={control}
                name="amount"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    placeholder="0.00"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="numeric"
                    containerStyle={styles.amountInput}
                    style={styles.amountText}
                    error={errors.amount?.message}
                  />
                )}
              />
            </View>

            {/* Category Grid Section */}
            <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>CATEGORY</Text>
            {errors.category && <Text style={styles.errorText}>{errors.category.message}</Text>}
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => {
                const active = watchCategory === cat.name;
                return (
                  <TouchableOpacity
                    key={cat.name}
                    style={[
                      styles.categoryItem,
                      {
                        backgroundColor: active
                          ? (Colors.primary || '#2563EB') + '1A'
                          : (isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF'),
                        borderColor: active ? (Colors.primary || '#2563EB') : (isDark ? (Colors.border || 'rgba(255,255,255,0.06)') : '#E2E8F0'),
                      },
                    ]}
                    onPress={() => setValue('category', cat.name, { shouldValidate: true })}
                    activeOpacity={0.7}>
                    <Icon
                      name={cat.icon}
                      size={18}
                      color={active ? (Colors.primary || '#2563EB') : (isDark ? '#A0A3BD' : '#64748B')}
                    />
                    <Text
                      style={[
                        styles.categoryText,
                        { color: active ? (Colors.primary || '#2563EB') : (isDark ? '#A0A3BD' : '#64748B'), fontWeight: active ? '700' : '500' },
                      ]}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {watchCategory === 'Custom' && (
              <Controller
                control={control}
                name="customCategory"
                render={({ field: { onChange, onBlur, value } }) => (
                  <InputField
                    label="CUSTOM CATEGORY NAME"
                    placeholder="e.g. Gym, Gifts, Pets"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    leftIcon="pricetag-outline"
                    error={errors.customCategory?.message}
                  />
                )}
              />
            )}

            {/* Description Input */}
            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <InputField
                  label="DESCRIPTION"
                  placeholder="Where did you spend?"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  leftIcon="cart-outline"
                  error={errors.description?.message}
                />
              )}
            />

            {/* Date Input */}
            <Controller
              control={control}
              name="transactionDate"
              render={({ field: { onChange, value } }) => (
                <InputField
                  label="TRANSACTION DATE"
                  placeholder="YYYY-MM-DD"
                  value={value}
                  onPress={() => setShowDatePicker(true)}
                  leftIcon="calendar-outline"
                  error={errors.transactionDate?.message}
                />
              )}
            />

            {/* Payment Method Selector */}
            <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B' }]}>PAYMENT METHOD</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.paymentScroll}
              contentContainerStyle={styles.paymentContainer}>
              {PAYMENT_METHODS.map((pm) => {
                const active = watchPaymentMethod === pm.name;
                return (
                  <TouchableOpacity
                    key={pm.name}
                    style={[
                      styles.paymentItem,
                      {
                        backgroundColor: active
                          ? (Colors.primary || '#2563EB') + '1A'
                          : (isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF'),
                        borderColor: active ? (Colors.primary || '#2563EB') : (isDark ? (Colors.border || 'rgba(255,255,255,0.06)') : '#E2E8F0'),
                      },
                    ]}
                    onPress={() => setValue('paymentMethod', pm.name)}
                    activeOpacity={0.7}>
                    <Icon
                      name={pm.icon}
                      size={18}
                      color={active ? (Colors.primary || '#2563EB') : (isDark ? '#A0A3BD' : '#64748B')}
                    />
                    <Text
                      style={[
                        styles.paymentText,
                        { color: active ? (Colors.primary || '#2563EB') : (isDark ? '#A0A3BD' : '#64748B'), fontWeight: active ? '700' : '500' },
                      ]}>
                      {pm.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Attachment Upload Mockup */}
            <Text style={[styles.sectionLabel, { color: isDark ? '#A0A3BD' : '#64748B', marginTop: Spacing.sm }]}>
              RECEIPT ATTACHMENT (MOCK)
            </Text>
            {attachmentUploaded ? (
              <View style={[styles.attachmentPreview, { backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF', borderColor: Colors.income || '#22C55E' }]}>
                <View style={styles.attachmentLeft}>
                  <Icon name="document-attach-outline" size={24} color={Colors.income || '#22C55E'} />
                  <View style={styles.attachmentMeta}>
                    <Text style={[styles.attachmentName, { color: isDark ? '#FFFFFF' : '#111827' }]}>receipt_scan_OCR.jpg</Text>
                    <Text style={styles.attachmentSize}>142 KB • OCR Verified</Text>
                  </View>
                </View>
                <TouchableOpacity onPress={handleRemoveAttachment} style={styles.removeAttachBtn}>
                  <Icon name="trash-outline" size={20} color={Colors.expense || '#EF4444'} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={[
                  styles.uploadSlot,
                  {
                    backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)',
                  },
                ]}
                onPress={handleSimulatedUpload}
                disabled={uploadingReceipt}
                activeOpacity={0.75}>
                <Icon
                  name={uploadingReceipt ? 'sync-outline' : 'cloud-upload-outline'}
                  size={28}
                  color={Colors.primary || '#2563EB'}
                  style={uploadingReceipt && styles.spinningIcon}
                />
                <Text style={[styles.uploadText, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                  {uploadingReceipt ? 'Processing receipt...' : 'Scan Receipt with AI OCR'}
                </Text>
                <Text style={styles.uploadSub}>Supports PDF, JPG, PNG up to 5MB</Text>
              </TouchableOpacity>
            )}

            {/* Note Input */}
            <Controller
              control={control}
              name="note"
              render={({ field: { onChange, onBlur, value } }) => (
                <InputField
                  label="NOTES"
                  placeholder="Enter details, vendor name or comments..."
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  leftIcon="document-text-outline"
                  multiline
                  numberOfLines={3}
                  containerStyle={{ marginTop: Spacing.md }}
                />
              )}
            />

            {/* Log / Update Action Button */}
            <PrimaryButton
              title={isEditing ? 'Update Transaction' : 'Log Transaction'}
              onPress={handleSubmit(onSubmit)}
              loading={isLoading}
              style={styles.submitBtn}
            />

          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <Controller
        control={control}
        name="transactionDate"
        render={({ field: { onChange, value } }) => (
          <CalendarModal
            visible={showDatePicker}
            onClose={() => setShowDatePicker(false)}
            selectedValue={value}
            onSelect={(date) => onChange(date)}
          />
        )}
      />
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingBottom: 60,
  },
  typeToggle: {
    flexDirection: 'row',
    borderRadius: Spacing.borderRadius || 16,
    padding: 4,
    marginBottom: Spacing.xl || 24,
    borderWidth: 1,
  },
  typeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: (Spacing.borderRadius || 16) - 4,
    gap: Spacing.sm || 8,
  },
  typeText: {
    ...Typography.body,
    fontWeight: '700',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg || 16,
  },
  currencySymbol: {
    ...Typography.h1,
    fontSize: 40,
    marginRight: Spacing.sm || 8,
    bottom: 4,
  },
  amountInput: {
    flex: 1,
    marginBottom: 0,
  },
  amountText: {
    fontSize: 32,
    fontWeight: '800',
  },
  sectionLabel: {
    ...Typography.label,
    marginBottom: Spacing.md || 12,
    marginLeft: Spacing.xs || 4,
  },
  errorText: {
    ...Typography.bodySmall,
    color: Colors.error || '#FF5252',
    marginBottom: Spacing.sm || 8,
    marginLeft: Spacing.xs || 4,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.xl || 24,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  categoryText: {
    ...Typography.bodySmall,
    fontSize: 12,
  },
  paymentScroll: {
    marginBottom: Spacing.md || 12,
  },
  paymentContainer: {
    gap: 8,
    paddingRight: 20,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  paymentText: {
    ...Typography.bodySmall,
    fontSize: 12,
  },
  uploadSlot: {
    height: 110,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.md || 12,
    marginBottom: Spacing.sm || 8,
  },
  uploadText: {
    ...Typography.bodySmall,
    fontWeight: '700',
    marginTop: 8,
  },
  uploadSub: {
    ...Typography.caption,
    color: '#6B6E8A',
    fontSize: 10,
    marginTop: 2,
  },
  attachmentPreview: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: Spacing.sm || 8,
  },
  attachmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  attachmentMeta: {
    justifyContent: 'center',
  },
  attachmentName: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  attachmentSize: {
    ...Typography.caption,
    color: '#6B6E8A',
    fontSize: 10,
    marginTop: 2,
  },
  removeAttachBtn: {
    padding: 6,
  },
  submitBtn: {
    marginTop: Spacing.lg || 20,
  },
  spinningIcon: {
    // Basic rotate placeholder behavior can be done with simple Reanimated if needed,
    // but just showing the icon is sufficient for mockup.
  },
});

export default AddTransactionScreen;

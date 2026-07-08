import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import PrimaryButton from '../../components/Button/PrimaryButton';
import Loader from '../../components/Loader/Loader';
import ConfirmationDialog from '../../components/BottomSheet/ConfirmationDialog';
import { useTransaction, useDeleteTransaction } from '../../hooks/useTransactions';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const TransactionDetailScreen = ({ navigation, route }) => {
  const currency = useAppStore((state) => state.currency);
  const theme = useAppStore((state) => state.theme);
  const isDark = theme === 'dark';

  const { id } = route.params;
  const { data: transaction, isLoading } = useTransaction(id);
  const deleteMutation = useDeleteTransaction();

  const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false);

  const handleDeleteConfirm = async () => {
    try {
      await deleteMutation.mutateAsync(id);
      setDeleteConfirmVisible(false);
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to delete');
    }
  };

  if (isLoading || !transaction) {
    return <Loader message="Accessing secure vault..." />;
  }

  const isIncome = transaction.type === 'income';
  const amountColor = isIncome ? (Colors.income || '#22C55E') : (Colors.expense || '#EF4444');
  const amountBg = isIncome
    ? (Colors.incomeBg || 'rgba(34, 197, 94, 0.12)')
    : (Colors.expenseBg || 'rgba(239, 68, 68, 0.12)');

  return (
    <GradientBackground>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
            <Icon name="chevron-back" size={22} color={isDark ? '#FFFFFF' : '#111827'} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Receipt details</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('AddTransaction', { transactionId: transaction._id })}
            style={[styles.headerBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}>
            <Icon name="pencil" size={18} color={Colors.primary || '#2563EB'} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          {/* Amount Card */}
          <GlassCard style={styles.amountCard} variant="elevated">
            <View style={[styles.typeChip, { backgroundColor: amountBg }]}>
              <Icon
                name={isIncome ? 'arrow-down-outline' : 'arrow-up-outline'}
                size={14}
                color={amountColor}
              />
              <Text style={[styles.typeChipText, { color: amountColor }]}>
                {transaction.type.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.amountText, { color: amountColor }]}>
              {isIncome ? '+' : '-'}{currency}
              {Number(transaction.amount).toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.descriptionText, { color: isDark ? '#FFFFFF' : '#111827' }]}>{transaction.description}</Text>
          </GlassCard>

          {/* Details */}
          <GlassCard style={{ gap: Spacing.sm }}>
            <DetailRow isDark={isDark} icon="grid-outline" label="Category" value={transaction.category} />
            <DetailRow isDark={isDark} icon="card-outline" label="Payment Method" value={transaction.paymentMethod} />
            <DetailRow
              isDark={isDark}
              icon="calendar-outline"
              label="Transaction Date"
              value={new Date(transaction.transactionDate).toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            />
            {transaction.note ? (
              <DetailRow isDark={isDark} icon="document-text-outline" label="Note" value={transaction.note} />
            ) : null}
            <DetailRow
              isDark={isDark}
              icon="time-outline"
              label="Logged At"
              value={new Date(transaction.createdAt).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
              isLast
            />
          </GlassCard>

          {/* Delete Button */}
          <PrimaryButton
            title="Delete Transaction"
            onPress={() => setDeleteConfirmVisible(true)}
            variant="outline"
            loading={deleteMutation.isPending}
            style={[styles.deleteBtn, { borderColor: Colors.expense || '#EF4444' }]}
            textStyle={{ color: Colors.expense || '#EF4444' }}
            icon={<Icon name="trash-outline" size={18} color={Colors.expense || '#EF4444'} />}
          />
        </ScrollView>

        <ConfirmationDialog
          visible={deleteConfirmVisible}
          onClose={() => setDeleteConfirmVisible(false)}
          onConfirm={handleDeleteConfirm}
          title="Delete Transaction"
          description="Are you sure you want to delete this transaction permanently from your ledger?"
          loading={deleteMutation.isPending}
        />
      </SafeAreaView>
    </GradientBackground>
  );
};

const DetailRow = ({ icon, label, value, isLast, isDark }) => (
  <View style={[detailStyles.row, !isLast && [detailStyles.rowBorder, { borderBottomColor: isDark ? 'rgba(255,255,255,0.06)' : '#E2E8F0' }]}]}>
    <View style={detailStyles.labelContainer}>
      <Icon name={icon} size={18} color={isDark ? '#A0A3BD' : '#64748B'} />
      <Text style={[detailStyles.label, { color: isDark ? '#A0A3BD' : '#64748B' }]}>{label}</Text>
    </View>
    <Text style={[detailStyles.value, { color: isDark ? '#FFFFFF' : '#111827' }]}>{value}</Text>
  </View>
);

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  rowBorder: {
    borderBottomWidth: 1,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm || 8,
  },
  label: {
    ...Typography.body,
  },
  value: {
    ...Typography.body,
    fontWeight: '700',
    maxWidth: '55%',
    textAlign: 'right',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingVertical: Spacing.md || 12,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.subtitle,
    fontWeight: '700',
  },
  content: {
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingBottom: 40,
    gap: Spacing.base || 16,
  },
  amountCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl || 32,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: Spacing.borderRadiusRound || 20,
    marginBottom: Spacing.md || 12,
  },
  typeChipText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  amountText: {
    ...Typography.h1,
    fontSize: 40,
    marginBottom: Spacing.sm || 8,
    fontWeight: '800',
  },
  descriptionText: {
    ...Typography.subtitle,
    fontWeight: '700',
  },
  deleteBtn: {
    marginTop: Spacing.md || 12,
  },
});

export default TransactionDetailScreen;

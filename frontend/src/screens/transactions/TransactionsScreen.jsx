import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { Swipeable, GestureHandlerRootView } from 'react-native-gesture-handler';

import GradientBackground from '../../components/common/GradientBackground';
import GlassCard from '../../components/Card/GlassCard';
import Loader from '../../components/Loader/Loader';
import SearchBar from '../../components/Input/SearchBar';
import BottomSheet from '../../components/BottomSheet/BottomSheet';
import ConfirmationDialog from '../../components/BottomSheet/ConfirmationDialog';
import { useTransactions, useDeleteTransaction } from '../../hooks/useTransactions';
import { Colors, Typography, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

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

const TransactionsScreen = ({ navigation }) => {
  const theme = useAppStore((state) => state.theme);
  const currency = useAppStore((state) => state.currency);
  const isDark = theme === 'dark';

  const { data: transactions, isLoading, refetch } = useTransactions();
  const deleteTxnMutation = useDeleteTransaction();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all'); // 'all' | 'income' | 'expense'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'amount_desc' | 'amount_asc'
  
  const [refreshing, setRefreshing] = useState(false);
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [selectedTxn, setSelectedTxn] = useState(null);

  const swipeableRefs = useRef(new Map());

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleOpenDelete = (txn) => {
    setSelectedTxn(txn);
    setDeleteDialogVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedTxn) return;
    try {
      await deleteTxnMutation.mutateAsync(selectedTxn._id);
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setDeleteDialogVisible(false);
      setSelectedTxn(null);
    }
  };

  const categories = useMemo(() => {
    if (!transactions) return ['all'];
    const cats = new Set(transactions.map((t) => t.category));
    return ['all', ...Array.from(cats)];
  }, [transactions]);

  const processedTransactions = useMemo(() => {
    if (!transactions) return [];

    let list = [...transactions];

    // 1. Search
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (t) =>
          (t.description && t.description.toLowerCase().includes(q)) ||
          (t.category && t.category.toLowerCase().includes(q)) ||
          (t.note && t.note.toLowerCase().includes(q))
      );
    }

    // 2. Type Filter
    if (filterType !== 'all') {
      list = list.filter((t) => t.type === filterType);
    }

    // 3. Category Filter
    if (selectedCategory !== 'all') {
      list = list.filter((t) => t.category === selectedCategory);
    }

    // 4. Sorting
    list.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.transactionDate) - new Date(a.transactionDate);
      }
      if (sortBy === 'oldest') {
        return new Date(a.transactionDate) - new Date(b.transactionDate);
      }
      if (sortBy === 'amount_desc') {
        return b.amount - a.amount;
      }
      if (sortBy === 'amount_asc') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return list;
  }, [transactions, search, filterType, selectedCategory, sortBy]);

  const renderRightActions = (txn) => {
    return (
      <View style={styles.swipeActionsContainer}>
        <TouchableOpacity
          style={[styles.swipeActionBtn, { backgroundColor: Colors.primary || '#2563EB' }]}
          onPress={() => {
            const ref = swipeableRefs.current.get(txn._id);
            if (ref) ref.close();
            navigation.navigate('AddTransaction', { transactionId: txn._id });
          }}>
          <Icon name="pencil" size={20} color="#FFFFFF" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.swipeActionBtn, { backgroundColor: Colors.expense || '#EF4444' }]}
          onPress={() => {
            const ref = swipeableRefs.current.get(txn._id);
            if (ref) ref.close();
            handleOpenDelete(txn);
          }}>
          <Icon name="trash" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    );
  };

  const renderTransactionItem = ({ item }) => {
    const isExpense = item.type === 'expense';
    const catColor = getCategoryColor(item.category);

    return (
      <Swipeable
        ref={(ref) => {
          if (ref) {
            swipeableRefs.current.set(item._id, ref);
          } else {
            swipeableRefs.current.delete(item._id);
          }
        }}
        renderRightActions={() => renderRightActions(item)}
        friction={2}>
        <TouchableOpacity
          style={[
            styles.txnCard,
            {
              backgroundColor: isDark ? (Colors.surface || '#1C1F3B') : '#FFFFFF',
              borderColor: isDark ? (Colors.border || 'rgba(255,255,255,0.06)') : '#E2E8F0',
            },
          ]}
          onPress={() => navigation.navigate('TransactionDetail', { id: item._id })}
          activeOpacity={0.7}>
          <View style={styles.txnLeft}>
            <View style={[styles.iconBg, { backgroundColor: catColor + '15' }]}>
              <Icon name={getCategoryIcon(item.category)} size={22} color={catColor} />
            </View>
            <View style={styles.txnMeta}>
              <Text style={[styles.txnTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                {item.description || 'Transaction'}
              </Text>
              <View style={styles.txnSubRow}>
                <Text style={[styles.txnCategory, { color: catColor }]}>{item.category}</Text>
                <Text style={[styles.txnDot, { color: isDark ? '#6B6E8A' : '#94A3B8' }]}>•</Text>
                <Text style={[styles.txnPayment, { color: isDark ? '#A0A3BD' : '#64748B' }]}>{item.paymentMethod}</Text>
              </View>
            </View>
          </View>
          <View style={styles.txnRight}>
            <Text
              style={[
                styles.txnAmount,
                { color: isExpense ? (Colors.expense || '#EF4444') : (Colors.income || '#22C55E') },
              ]}>
              {isExpense ? '-' : '+'}{currency}
              {Number(item.amount).toLocaleString('en-IN')}
            </Text>
            <Text style={[styles.txnDate, { color: isDark ? '#6B6E8A' : '#94A3B8' }]}>
              {new Date(item.transactionDate).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
              })}
            </Text>
          </View>
        </TouchableOpacity>
      </Swipeable>
    );
  };

  if (isLoading && !transactions) {
    return <Loader message="Opening transaction registry..." />;
  }

  return (
    <GestureHandlerRootView style={styles.flex}>
      <GradientBackground style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>Transactions</Text>
            <View style={{ flexDirection: 'row', gap: Spacing.sm || 8 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate('CalendarView')}
                style={[styles.filterSheetBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                activeOpacity={0.7}>
                <Icon name="calendar-outline" size={20} color={Colors.primary || '#2563EB'} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setFilterSheetVisible(true)}
                style={[styles.filterSheetBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)' }]}
                activeOpacity={0.7}>
                <Icon name="funnel-outline" size={20} color={Colors.primary || '#2563EB'} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Search Bar */}
          <View style={styles.searchSection}>
            <SearchBar value={search} onChangeText={setSearch} />
          </View>

          {/* Quick Filter Tabs */}
          <View style={styles.quickFilters}>
            {[
              { label: 'All', value: 'all' },
              { label: 'Income', value: 'income' },
              { label: 'Expense', value: 'expense' },
            ].map((tab) => {
              const active = filterType === tab.value;
              return (
                <TouchableOpacity
                  key={tab.value}
                  onPress={() => setFilterType(tab.value)}
                  style={[
                    styles.quickFilterTab,
                    active && { backgroundColor: Colors.primary || '#2563EB', borderColor: Colors.primary || '#2563EB' },
                    !active && { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF' },
                    { borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E2E8F0' },
                  ]}
                  activeOpacity={0.75}>
                  <Text
                    style={[
                      styles.quickFilterText,
                      { color: active ? '#FFFFFF' : (isDark ? '#A0A3BD' : '#64748B') },
                    ]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Transactions List */}
          <FlatList
            data={processedTransactions}
            keyExtractor={(item) => item._id}
            renderItem={renderTransactionItem}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={Colors.primary || '#2563EB'}
                colors={[Colors.primary || '#2563EB']}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="receipt-outline" size={54} color={isDark ? '#6B6E8A' : '#94A3B8'} />
                <Text style={[styles.emptyText, { color: isDark ? '#FFFFFF' : '#111827' }]}>No matching records</Text>
                <Text style={styles.emptySub}>Try adjusting search criteria or quick filters</Text>
              </View>
            }
          />

          {/* Filter / Sort Sheet */}
          <BottomSheet
            visible={filterSheetVisible}
            onClose={() => setFilterSheetVisible(false)}
            title="Sort and Filter">
            
            {/* Sorting Section */}
            <Text style={[styles.sheetSectionTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>Sort By</Text>
            <View style={styles.sheetOptions}>
              {[
                { label: 'Newest First', value: 'newest' },
                { label: 'Oldest First', value: 'oldest' },
                { label: 'Amount: High to Low', value: 'amount_desc' },
                { label: 'Amount: Low to High', value: 'amount_asc' },
              ].map((opt) => {
                const selected = sortBy === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.sheetOptionBtn,
                      {
                        backgroundColor: selected ? (Colors.primary || '#2563EB') : (isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9'),
                      },
                    ]}
                    onPress={() => setSortBy(opt.value)}
                    activeOpacity={0.7}>
                    <Text style={{ color: selected ? '#FFFFFF' : (isDark ? '#A0A3BD' : '#64748B'), fontWeight: '600' }}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Category Filter Section */}
            <Text style={[styles.sheetSectionTitle, { color: isDark ? '#FFFFFF' : '#111827', marginTop: 24 }]}>
              Filter by Category
            </Text>
            <View style={styles.sheetOptions}>
              {categories.map((cat) => {
                const selected = selectedCategory === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.sheetOptionBtn,
                      {
                        backgroundColor: selected ? (Colors.primary || '#2563EB') : (isDark ? 'rgba(255,255,255,0.04)' : '#F1F5F9'),
                        textTransform: 'capitalize',
                      },
                    ]}
                    onPress={() => setSelectedCategory(cat)}
                    activeOpacity={0.7}>
                    <Text
                      style={{
                        color: selected ? '#FFFFFF' : (isDark ? '#A0A3BD' : '#64748B'),
                        fontWeight: '600',
                        textTransform: 'capitalize',
                      }}>
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </BottomSheet>

          {/* Delete Dialog */}
          <ConfirmationDialog
            visible={deleteDialogVisible}
            onClose={() => setDeleteDialogVisible(false)}
            onConfirm={handleConfirmDelete}
            title="Delete Record?"
            description={`Are you sure you want to permanently delete "${selectedTxn?.description || 'this transaction'}"?`}
            confirmTitle="Delete"
            loading={deleteTxnMutation.isPending}
          />
        </SafeAreaView>
      </GradientBackground>
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingTop: Spacing.md || 12,
  },
  title: {
    ...Typography.h2,
    fontWeight: '800',
  },
  filterSheetBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSection: {
    paddingHorizontal: Spacing.screenPadding || 20,
    marginTop: Spacing.sm || 8,
  },
  quickFilters: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.screenPadding || 20,
    gap: 8,
    marginBottom: Spacing.md || 12,
  },
  quickFilterTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  quickFilterText: {
    ...Typography.caption,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: Spacing.screenPadding || 20,
    paddingBottom: 40,
    gap: 10,
  },
  txnCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  txnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBg: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  txnMeta: {
    flex: 1,
  },
  txnTitle: {
    ...Typography.bodySmall,
    fontWeight: '700',
  },
  txnSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  txnCategory: {
    ...Typography.caption,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  txnDot: {
    fontSize: 10,
    marginHorizontal: 4,
  },
  txnPayment: {
    ...Typography.caption,
    fontSize: 11,
  },
  txnRight: {
    alignItems: 'flex-end',
  },
  txnAmount: {
    ...Typography.body,
    fontWeight: '800',
  },
  txnDate: {
    ...Typography.caption,
    fontSize: 10,
    marginTop: 2,
  },
  swipeActionsContainer: {
    flexDirection: 'row',
    width: 140,
    height: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    marginLeft: 10,
  },
  swipeActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: Spacing.sm || 8,
  },
  emptyText: {
    ...Typography.subtitle,
    fontWeight: '700',
  },
  emptySub: {
    ...Typography.bodySmall,
    color: '#6B6E8A',
    textAlign: 'center',
  },
  sheetSectionTitle: {
    ...Typography.body,
    fontWeight: '700',
    marginBottom: 12,
  },
  sheetOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sheetOptionBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
});

export default TransactionsScreen;

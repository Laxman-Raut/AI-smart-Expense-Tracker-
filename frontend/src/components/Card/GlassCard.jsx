import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Colors, Spacing } from '../../theme';
import useAppStore from '../../store/useAppStore';

const GlassCard = ({ children, style, variant = 'default' }) => {
  const theme = useAppStore((state) => state.theme);
  const isDark = theme === 'dark';

  const getVariantStyle = () => {
    if (isDark) {
      switch (variant) {
        case 'elevated':
          return { backgroundColor: Colors.surfaceLight || '#2A2D4E', borderColor: 'rgba(255, 255, 255, 0.12)' };
        case 'income':
          return {
            backgroundColor: Colors.incomeBg || 'rgba(0, 230, 118, 0.12)',
            borderColor: 'rgba(0, 230, 118, 0.2)',
          };
        case 'expense':
          return {
            backgroundColor: Colors.expenseBg || 'rgba(255, 82, 82, 0.12)',
            borderColor: 'rgba(255, 82, 82, 0.2)',
          };
        default:
          return { backgroundColor: Colors.glass || 'rgba(255, 255, 255, 0.05)', borderColor: Colors.border || 'rgba(255, 255, 255, 0.08)' };
      }
    } else {
      // Light theme colors
      switch (variant) {
        case 'elevated':
          return { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 };
        case 'income':
          return {
            backgroundColor: 'rgba(34, 197, 94, 0.12)',
            borderColor: 'rgba(34, 197, 94, 0.2)',
          };
        case 'expense':
          return {
            backgroundColor: 'rgba(239, 68, 68, 0.12)',
            borderColor: 'rgba(239, 68, 68, 0.2)',
          };
        default:
          return { backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 2 };
      }
    }
  };

  return (
    <View style={[styles.card, getVariantStyle(), style]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.borderRadius || 16,
    borderWidth: 1,
    padding: Spacing.cardPadding || 16,
    overflow: 'hidden',
  },
});

export default GlassCard;

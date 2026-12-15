
import React from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { COLORS } from '../../theme/colors';
import { Category, getAvailableBalance } from '../../types/Category';

interface Props {
  category: Category;
  onPay: (categoryId: string) => void;
  onDelete: (categoryId: string) => void;
  onSetBudget: (categoryId: string) => void;
}

const formatMoney = (paise: number) => {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  })}`;
};

const CategoryCard: React.FC<Props> = ({
  category,
  onPay,
  onDelete,
  onSetBudget,
}) => {
  const available = getAvailableBalance(category);
  const hasBudget = category.budgetPaise > 0;

  const progress = hasBudget
    ? Math.min(category.spentPaise / category.budgetPaise, 1)
    : 0;

  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.categoryName} numberOfLines={1}>
          {category.name}
        </Text>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDelete(category.id)}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${category.name} category`}
        >
          <Text style={styles.deleteIcon}>🗑</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.budgetLabel}>TOTAL BUDGET</Text>

      <Text style={styles.budget}>
        {formatMoney(category.budgetPaise)}
      </Text>

      <View style={styles.divider} />

      <View style={styles.amountRow}>
        <Text style={styles.smallLabel}>Spent</Text>
        <Text style={styles.spent}>
          {formatMoney(category.spentPaise)}
        </Text>
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.smallLabel}>Available</Text>
        <Text style={styles.available}>
          {formatMoney(available)}
        </Text>
      </View>

      <View style={styles.progressBackground}>
        <View
          style={[
            styles.progressFill,
            { width: `${progress * 100}%` },
          ]}
        />
      </View>

      {!hasBudget ? (
        <TouchableOpacity
          style={styles.setBudgetButton}
          onPress={() => onSetBudget(category.id)}
          activeOpacity={0.8}
        >
          <Text style={styles.setBudgetText}>
            + Set Budget
          </Text>
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.payButton}
          onPress={() => onPay(category.id)}
          activeOpacity={0.8}
        >
          <Text style={styles.payText}>Pay →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 14,
    elevation: 4,
    shadowColor: COLORS.shadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 7,
  },

  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 5,
  },

  categoryName: {
    flex: 1,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },

  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },

  deleteIcon: {
    fontSize: 15,
    color: COLORS.danger,
  },

  budgetLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
  },

  budget: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.accent,
    marginTop: 5,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },

  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
    alignItems: 'center',
  },

  smallLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },

  spent: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.danger,
  },

  available: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.success,
  },

  progressBackground: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 5,
  },

  progressFill: {
    height: 6,
    backgroundColor: COLORS.danger,
    borderRadius: 5,
  },

  payButton: {
    backgroundColor: COLORS.accentLight,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },

  payText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.accent,
  },

  setBudgetButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 14,
  },

  setBudgetText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
  },
});

export default CategoryCard;

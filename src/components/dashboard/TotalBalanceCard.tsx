import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

interface TotalBalanceCardProps {
  totalBalance?: number;
}

const TotalBalanceCard: React.FC<TotalBalanceCardProps> = ({
  totalBalance = 0,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>TOTAL WALLET BALANCE</Text>

      <Text style={styles.balance}>
        ₹{totalBalance.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </Text>

      <Text style={styles.description}>
        Your money, organized your way.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.balanceCard,
    borderRadius: 22,
    padding: 24,
    marginHorizontal: 18,
    marginTop: 22,

    elevation: 6,

    shadowColor: COLORS.shadow,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },

  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.5,
    color: COLORS.textSecondary,
  },

  balance: {
    fontSize: 34,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 12,
    letterSpacing: 0.5,
  },

  description: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 10,
  },
});

export default TotalBalanceCard;
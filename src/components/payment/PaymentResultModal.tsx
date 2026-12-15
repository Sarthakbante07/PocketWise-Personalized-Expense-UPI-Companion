
import React from 'react';

import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import { COLORS } from '../../theme/colors';

interface Props {
  visible: boolean;
  amountPaise: number;
  payeeName: string;
  upiId: string;
  categoryName: string;
  onSuccess: () => void;
  onFailed: () => void;
}

const formatMoney = (paise: number) => {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const PaymentResultModal: React.FC<Props> = ({
  visible,
  amountPaise,
  payeeName,
  upiId,
  categoryName,
  onSuccess,
  onFailed,
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {}}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Payment Result</Text>

          <Text style={styles.subtitle}>
            Did your payment complete successfully?
          </Text>

          <View style={styles.amountContainer}>
            <Text style={styles.amountLabel}>
              PAYMENT AMOUNT
            </Text>

            <Text style={styles.amount}>
              {formatMoney(amountPaise)}
            </Text>
          </View>

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.label}>Payee</Text>
              <Text style={styles.value}>
                {payeeName || 'Unknown'}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.label}>UPI ID</Text>
              <Text style={styles.value}>
                {upiId}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={styles.label}>Category</Text>
              <Text style={styles.value}>
                {categoryName}
              </Text>
            </View>
          </View>

          <Text style={styles.warning}>
            Please check your UPI app before confirming.
            MyWallet does not independently verify bank transactions.
          </Text>

          <TouchableOpacity
            style={styles.successButton}
            onPress={onSuccess}
            activeOpacity={0.8}
          >
            <Text style={styles.successText}>
              ✓ Payment Successful
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.failedButton}
            onPress={onFailed}
            activeOpacity={0.8}
          >
            <Text style={styles.failedText}>
              ✕ Payment Failed
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  container: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 22,
  },

  title: {
    fontSize: 23,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },

  amountContainer: {
    backgroundColor: COLORS.accentLight,
    borderRadius: 15,
    padding: 18,
    alignItems: 'center',
    marginTop: 22,
  },

  amountLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  amount: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.accent,
    marginTop: 5,
  },

  detailsContainer: {
    marginTop: 22,
    gap: 15,
  },

  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  label: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  value: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'right',
  },

  warning: {
    fontSize: 11,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 22,
    marginBottom: 18,
    textAlign: 'center',
  },

  successButton: {
    backgroundColor: COLORS.success,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },

  successText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },

  failedButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 12,
  },

  failedText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '800',
  },
});

export default PaymentResultModal;

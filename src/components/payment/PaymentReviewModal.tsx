
import React, { useEffect, useState } from 'react';

import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { UPIPayment } from '../../types/UPIPayment';
import { COLORS } from '../../theme/colors';

interface Props {
  visible: boolean;
  payment: UPIPayment | null;
  categoryName: string;
  availableBalancePaise: number;
  onClose: () => void;
  onContinue: (amountPaise: number) => void;
}

const formatMoney = (paise: number) => {
  return `₹${(paise / 100).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const PaymentReviewModal: React.FC<Props> = ({
  visible,
  payment,
  categoryName,
  availableBalancePaise,
  onClose,
  onContinue,
}) => {
  const [amountInput, setAmountInput] = useState('');
  const [error, setError] = useState('');

  // Reset amount whenever a new review is opened.
  useEffect(() => {
    if (visible && payment) {
      setAmountInput(
        payment.amount !== null
          ? payment.amount.toString()
          : '',
      );
      setError('');
    }
  }, [visible, payment]);

  if (!payment) return null;

  const hasQRAmount = payment.amount !== null;

  const handleContinue = () => {
    setError('');

    const amountString = amountInput.trim();

    if (!/^\d+(\.\d{1,2})?$/.test(amountString)) {
      setError('Enter a valid amount (maximum 2 decimal places).');
      return;
    }

    const amount = Number(amountString);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Amount must be greater than ₹0.');
      return;
    }

    const amountPaise = Math.round(amount * 100);

    if (!Number.isSafeInteger(amountPaise)) {
      setError('Amount is too large.');
      return;
    }

    if (amountPaise > availableBalancePaise) {
      setError(
        `Insufficient balance. Available: ${formatMoney(availableBalancePaise)}`,
      );
      return;
    }

    onContinue(amountPaise);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onClose}
          >
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.heading}>
            Review Payment
          </Text>

          <Text style={styles.subtitle}>
            Verify the payment details before continuing.
          </Text>

          {/* Payee details */}
          <View style={styles.card}>
            <Text style={styles.label}>PAYING TO</Text>

            <Text style={styles.payeeName}>
              {payment.payeeName || 'Unknown Payee'}
            </Text>

            <Text style={styles.upiId}>
              {payment.upiId}
            </Text>
          </View>

          {/* Amount */}
          <View style={styles.card}>
            <Text style={styles.label}>
              PAYMENT AMOUNT
            </Text>

            <View style={styles.amountRow}>
              <Text style={styles.currencySymbol}>₹</Text>

              <TextInput
                style={[
                  styles.amountInput,
                  hasQRAmount && styles.lockedAmount,
                ]}
                value={amountInput}
                onChangeText={setAmountInput}
                editable={!hasQRAmount}
                keyboardType="decimal-pad"
                placeholder="0.00"
                placeholderTextColor={COLORS.textSecondary}
              />
            </View>

            {hasQRAmount && (
              <Text style={styles.helperText}>
                Amount specified by QR code. Editing is disabled.
              </Text>
            )}

            {!hasQRAmount && (
              <Text style={styles.helperText}>
                Enter the amount you want to pay.
              </Text>
            )}
          </View>

          {/* Category */}
          <View style={styles.card}>
            <Text style={styles.label}>
              WALLET CATEGORY
            </Text>

            <Text style={styles.categoryName}>
              {categoryName}
            </Text>

            <View style={styles.balanceRow}>
              <Text style={styles.balanceLabel}>
                Available Balance
              </Text>

              <Text style={styles.balanceValue}>
                {formatMoney(availableBalancePaise)}
              </Text>
            </View>
          </View>

          {error !== '' && (
            <Text style={styles.errorText}>
              {error}
            </Text>
          )}

          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueText}>
              Continue to Pay →
            </Text>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            No money is deducted from MyWallet at this stage.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 22,
    paddingTop: 55,
    paddingBottom: 35,
  },

  closeButton: {
    alignSelf: 'flex-start',
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeText: {
    fontSize: 20,
    color: COLORS.textPrimary,
  },

  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 25,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 7,
    marginBottom: 25,
  },

  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    marginBottom: 15,
  },

  label: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
  },

  payeeName: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 10,
  },

  upiId: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 5,
  },

  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },

  currencySymbol: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.accent,
  },

  amountInput: {
    flex: 1,
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textPrimary,
    padding: 5,
    marginLeft: 5,
  },

  lockedAmount: {
    opacity: 0.85,
  },

  helperText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 5,
  },

  categoryName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 10,
  },

  balanceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  balanceLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  balanceValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.success,
  },

  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 15,
  },

  continueButton: {
    backgroundColor: COLORS.accent,
    paddingVertical: 16,
    borderRadius: 13,
    alignItems: 'center',
    marginTop: 10,
  },

  continueText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '800',
  },

  disclaimer: {
    color: COLORS.textSecondary,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15,
  },
});

export default PaymentReviewModal;

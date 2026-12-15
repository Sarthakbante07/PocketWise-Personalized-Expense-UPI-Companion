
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
} from 'react-native';

import { COLORS } from '../../theme/colors';

interface Props {
  visible: boolean;
  categoryName: string;
  onClose: () => void;
  onSave: (budgetPaise: number) => void;
}

const SetCategoryBudgetModal: React.FC<Props> = ({
  visible,
  categoryName,
  onClose,
  onSave,
}) => {
  const [budget, setBudget] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setBudget('');
      setError('');
    }
  }, [visible, categoryName]);

  const handleSave = () => {
    const amountText = budget.trim();

    if (!/^\d+(\.\d{1,2})?$/.test(amountText)) {
      setError('Please enter a valid budget amount.');
      return;
    }

    const amount = Number(amountText);
    const budgetPaise = Math.round(amount * 100);

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Budget must be greater than zero.');
      return;
    }

    if (!Number.isSafeInteger(budgetPaise)) {
      setError('Budget amount is too large.');
      return;
    }

    onSave(budgetPaise);
    setBudget('');
    setError('');
  };

  const handleClose = () => {
    setBudget('');
    setError('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalContainer}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Set Monthly Budget</Text>
              <Text style={styles.subtitle}>
                Assign a budget to {categoryName}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Category</Text>

          <View style={styles.categoryBox}>
            <Text style={styles.categoryText}>{categoryName}</Text>
          </View>

          <Text style={styles.label}>Monthly Budget (₹)</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter budget amount"
            placeholderTextColor="#94A3B8"
            keyboardType="decimal-pad"
            value={budget}
            onChangeText={value => {
              setBudget(value);
              setError('');
            }}
          />

          {error !== '' && (
            <Text style={styles.error}>{error}</Text>
          )}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.8}
          >
            <Text style={styles.saveButtonText}>Save Budget</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 22,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  subtitle: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 5,
  },
  closeButton: {
    width: 34,
    height: 34,
    backgroundColor: '#F1F5F9',
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 25,
    color: COLORS.textPrimary,
    lineHeight: 28,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 9,
    marginTop: 12,
  },
  categoryBox: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    justifyContent: 'center',
    backgroundColor: '#F1F5F9',
  },
  categoryText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: COLORS.textPrimary,
    backgroundColor: '#FAFCFF',
  },
  error: {
    color: COLORS.danger,
    fontSize: 12,
    marginTop: 12,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: COLORS.accent,
    height: 52,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default SetCategoryBudgetModal;

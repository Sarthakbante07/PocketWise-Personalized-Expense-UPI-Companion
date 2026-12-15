import React, { useState } from 'react';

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
  existingCategories: string[];
  onClose: () => void;
  onAdd: (name: string, budgetPaise: number) => void;
}

const AddBudgetModal: React.FC<Props> = ({
  visible,
  existingCategories,
  onClose,
  onAdd,
}) => {
  const [categoryName, setCategoryName] = useState('');
  const [budget, setBudget] = useState('');
  const [error, setError] = useState('');

  const handleAdd = () => {
    const name = categoryName.trim();
    const amount = Number(budget);

    if (!name) {
      setError('Please enter category name.');
      return;
    }

    if (existingCategories.some(
      item => item.toLowerCase() === name.toLowerCase()
    )) {
      setError('Category already exists.');
      return;
    }

    if (!budget.trim() || !/^\d+(\.\d{1,2})?$/.test(budget.trim())) {
      setError('Please enter a valid numeric budget.');
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError('Budget must be greater than zero.');
      return;
    }

    const budgetPaise = Math.round(amount * 100);

    if (!Number.isSafeInteger(budgetPaise)) {
      setError('Budget amount is too large.');
      return;
    }

    onAdd(name, budgetPaise);

    setCategoryName('');
    setBudget('');
    setError('');
  };

  const handleClose = () => {
    setCategoryName('');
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

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Create Budget</Text>
              <Text style={styles.subtitle}>
                Organize your money by category
              </Text>
            </View>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>
          </View>

          {/* Category Input */}
          <Text style={styles.label}>Category Name</Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Food, Shopping, Travel"
            placeholderTextColor="#94A3B8"
            value={categoryName}
            onChangeText={value => {
              setCategoryName(value);
              setError('');
            }}
          />

          {/* Budget Input */}
          <Text style={styles.label}>Allow Budget (₹)</Text>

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

          {/* Error */}
          {error !== '' && (
            <Text style={styles.error}>{error}</Text>
          )}

          {/* Add Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAdd}
            activeOpacity={0.8}
          >
            <Text style={styles.addButtonText}>Add Category</Text>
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
    marginBottom: 26,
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

  addButton: {
    backgroundColor: COLORS.accent,
    height: 52,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },

  addButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AddBudgetModal;
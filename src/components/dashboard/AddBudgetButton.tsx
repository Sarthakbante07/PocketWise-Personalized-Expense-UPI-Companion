
import React from 'react';

import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
} from 'react-native';

import { COLORS } from '../../theme/colors';

interface Props {
  onPress: () => void;
  onReset: () => void;
}

const AddBudgetButton: React.FC<Props> = ({
  onPress,
  onReset,
}) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.button}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Text style={styles.plus}>＋</Text>
        <Text style={styles.buttonText}>Add Budget</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.resetButton}
        onPress={onReset}
        activeOpacity={0.8}
        accessibilityRole="button"
        accessibilityLabel="Reset all monthly budgets"
      >
        <Text style={styles.resetIcon}>↻</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 18,
    marginTop: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  button: {
    flex: 1,
    backgroundColor: COLORS.accent,
    paddingVertical: 17,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  plus: {
    color: COLORS.white,
    fontSize: 23,
    fontWeight: '700',
    marginRight: 9,
  },

  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  resetButton: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  resetIcon: {
    fontSize: 30,
    color: COLORS.accent,
    fontWeight: '600',
  },
});

export default AddBudgetButton;

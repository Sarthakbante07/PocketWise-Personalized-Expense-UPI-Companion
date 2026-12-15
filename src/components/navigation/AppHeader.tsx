import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

const AppHeader = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Wallet</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 65,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
});

export default AppHeader;
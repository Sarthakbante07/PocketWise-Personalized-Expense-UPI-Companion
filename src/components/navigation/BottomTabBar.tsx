
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

export type AppTab = 'DASHBOARD' | 'ANALYTICS';

interface BottomTabBarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <View style={styles.container}>
      <Pressable
        style={styles.tab}
        onPress={() => onTabChange('DASHBOARD')}
      >
        <Text style={[
          styles.tabText,
          activeTab === 'DASHBOARD' && styles.activeTabText,
        ]}>
          Dashboard
        </Text>
      </Pressable>

      <Pressable
        style={styles.tab}
        onPress={() => onTabChange('ANALYTICS')}
      >
        <Text style={[
          styles.tabText,
          activeTab === 'ANALYTICS' && styles.activeTabText,
        ]}>
          Analytics
        </Text>
      </Pressable>
    </View>
  );
};

export default BottomTabBar;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  activeTabText: {
    color: COLORS.accent,
    fontWeight: '800',
  },
});

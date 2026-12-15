import React from "react";

import { SafeAreaView, StyleSheet, View, Text, FlatList } from "react-native";

import { Category } from "../types/Category";
import { COLORS } from "../theme/colors";

import AppHeader from "../components/navigation/AppHeader";
import TotalBalanceCard from "../components/dashboard/TotalBalanceCard";
import AddBudgetButton from "../components/dashboard/AddBudgetButton";
import CategoryCard from "../components/dashboard/CategoryCard";

interface DashboardScreenProps {
  categories: Category[];
  totalBalancePaise: number;
  onAddBudget: () => void;
  onPay: (categoryId: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onSetBudget: (categoryId: string) => void;
  onResetBudgets: () => void;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  categories,
  totalBalancePaise,
  onAddBudget,
  onPay,
  onDeleteCategory,
  onSetBudget,
  onResetBudgets,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View>
            <AppHeader />

            <TotalBalanceCard totalBalance={totalBalancePaise / 100} />

            <AddBudgetButton onPress={onAddBudget} onReset={onResetBudgets} />

            <Text style={styles.sectionTitle}>My Categories</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>＋</Text>
            <Text style={styles.emptyTitle}>No Categories Yet</Text>
            <Text style={styles.emptyDescription}>
              Start by adding your first budget category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <CategoryCard
            category={item}
            onPay={onPay}
            onDelete={onDeleteCategory}
            onSetBudget={onSetBudget}
          />
        )}
      />
    </SafeAreaView>
  );
};

export default DashboardScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 25,
  },
  columnWrapper: {
    paddingHorizontal: 18,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginHorizontal: 18,
    marginTop: 28,
    marginBottom: 16,
  },
  emptyContainer: {
    alignItems: "center",
    paddingHorizontal: 35,
    paddingVertical: 30,
  },
  emptyIcon: {
    fontSize: 35,
    color: COLORS.accent,
    backgroundColor: COLORS.accentLight,
    width: 65,
    height: 65,
    borderRadius: 33,
    textAlign: "center",
    textAlignVertical: "center",
    overflow: "hidden",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: COLORS.textPrimary,
    marginTop: 15,
  },
  emptyDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 7,
    lineHeight: 20,
  },
});

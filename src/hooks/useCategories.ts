import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";
import { useSQLiteContext } from "expo-sqlite";

import { Category } from "../types/Category";

import {
  saveCategory,
  getCategories,
  deleteCategory as deleteCategoryFromDB,
  ensureCurrentBudgetMonth,
  updateCategoryBudget,
  resetAllCategoryBudgets,
} from "../database/repositories/categoryRepository";

const useCategories = () => {
  const db = useSQLiteContext();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCategories = useCallback(async () => {
    try {
      setLoading(true);

      // Step 1: Check and reset monthly budgets if required.
      await ensureCurrentBudgetMonth(db);

      // Step 2: Load categories after reset completes.
      const data = await getCategories(db);
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
      Alert.alert("Error", "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }, [db]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const addCategory = async (name: string, budgetPaise: number) => {
    const newCategory: Category = {
      id: Date.now().toString(),
      name,
      budgetPaise,
      spentPaise: 0,
    };

    try {
      await saveCategory(db, newCategory);

      setCategories((previous) => [newCategory, ...previous]);
    } catch (error) {
      console.error("Failed to save category:", error);
      Alert.alert("Error", "Unable to save category.");
    }
  };

  const setCategoryBudget = async (
    categoryId: string,
    budgetPaise: number,
  ): Promise<void> => {
    try {
      const updated = await updateCategoryBudget(db, categoryId, budgetPaise);

      if (!updated) {
        Alert.alert(
          "Unable to Set Budget",
          "Category not found or budget has already been assigned.",
        );
        return;
      }

      await loadCategories();

      Alert.alert("Success", "Monthly budget assigned successfully.");
    } catch (error) {
      console.error("Error setting category budget:", error);
      Alert.alert("Error", "Unable to update category budget.");
    }
  };

  const resetBudgets = async (): Promise<void> => {
    try {
      await resetAllCategoryBudgets(db);
      await loadCategories();

      Alert.alert(
        "Reset Successful",
        "All category budgets have been reset. Your transaction history and analytics are safe.",
      );
    } catch (error) {
      console.error("Error resetting budgets:", error);
      Alert.alert("Error", "Unable to reset budgets.");
    }
  };

  const deleteCategory = (categoryId: string) => {
    Alert.alert(
      "Delete Category",
      "Are you sure you want to delete this category?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteCategoryFromDB(db, categoryId);

              setCategories((previous) =>
                previous.filter((item) => item.id !== categoryId),
              );
            } catch (error) {
              console.error("Failed to delete category:", error);
              Alert.alert("Error", "Unable to delete category.");
            }
          },
        },
      ],
    );
  };

  const totalBalancePaise = categories.reduce(
    (total, category) => total + category.budgetPaise - category.spentPaise,
    0,
  );

  return {
    categories,
    loading,
    totalBalancePaise,
    addCategory,
    deleteCategory,
    setCategoryBudget,
    resetBudgets,
    refreshCategories: loadCategories,
  };
};

export default useCategories;

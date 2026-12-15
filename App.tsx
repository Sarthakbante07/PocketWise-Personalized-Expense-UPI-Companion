import React, { useState } from "react";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { View, StyleSheet, ActivityIndicator, Alert } from "react-native";

import SetCategoryBudgetModal from "./src/components/dashboard/SetCategoryBudgetModal";
import { SQLiteProvider } from "expo-sqlite";

import { COLORS } from "./src/theme/colors";

import { initializeDatabase } from "./src/database/database";

import DashboardScreen from "./src/screens/DashboardScreen";
import AnalyticsScreen from "./src/screens/AnalyticsScreen";

import BottomTabBar, { AppTab } from "./src/components/navigation/BottomTabBar";

import AddBudgetModal from "./src/components/dashboard/AddBudgetModal";
import QRScannerModal from "./src/components/payment/QRScannerModal";
import PaymentReviewModal from "./src/components/payment/PaymentReviewModal";
import PaymentResultModal from "./src/components/payment/PaymentResultModal";

import useCategories from "./src/hooks/useCategories";
import usePayment from "./src/hooks/usePayment";

const AppContent = () => {
  const [activeTab, setActiveTab] = useState<AppTab>("DASHBOARD");

  const [budgetCategoryId, setBudgetCategoryId] = useState<string | null>(null);
  const [addBudgetVisible, setAddBudgetVisible] = useState(false);

  // Category management
const {
  categories,
  loading,
  totalBalancePaise,
  addCategory,
  deleteCategory,
  setCategoryBudget,
  resetBudgets,
  refreshCategories,
} = useCategories();

  // Payment management
  const payment = usePayment({
    categories,
    refreshCategories,
  });

  const selectedCategory = payment.selectedCategory;

  const availableBalancePaise = selectedCategory
    ? selectedCategory.budgetPaise - selectedCategory.spentPaise
    : 0;

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      {/* Main Screens */}
      <View style={styles.screenContainer}>
        {activeTab === "DASHBOARD" ? (
          <DashboardScreen
  categories={categories}
  totalBalancePaise={totalBalancePaise}
  onAddBudget={() => setAddBudgetVisible(true)}
  onPay={payment.startPayment}
  onDeleteCategory={deleteCategory}
  onSetBudget={setBudgetCategoryId}
  onResetBudgets={() => {
    Alert.alert(
      'Reset All Budgets?',
      'All category budgets and spent amounts will become ₹0. Your transaction history and analytics will remain unchanged.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: resetBudgets,
        },
      ],
    );
  }}
/>
        ) : (
          <AnalyticsScreen />
        )}
      </View>

      {/* Bottom Navigation */}
      <BottomTabBar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Add Budget */}
      <AddBudgetModal
        visible={addBudgetVisible}
        existingCategories={categories.map((category) => category.name)}
        onClose={() => setAddBudgetVisible(false)}
        onAdd={addCategory}
      />

      <SetCategoryBudgetModal
        visible={budgetCategoryId !== null}
        categoryName={
          categories.find((c) => c.id === budgetCategoryId)?.name ?? ""
        }
        onClose={() => setBudgetCategoryId(null)}
        onSave={async (budgetPaise) => {
          if (!budgetCategoryId) return;

          await setCategoryBudget(budgetCategoryId, budgetPaise);
          setBudgetCategoryId(null);
        }}
      />

      {/* QR Scanner */}
      <QRScannerModal
        visible={payment.scannerVisible}
        onClose={payment.closeScanner}
        onCodeScanned={payment.handleCodeScanned}
      />

      {/* Payment Review */}
      <PaymentReviewModal
        visible={payment.reviewVisible}
        payment={payment.decodedPayment}
        categoryName={selectedCategory?.name ?? ""}
        availableBalancePaise={availableBalancePaise}
        onClose={payment.closeReview}
        onContinue={payment.continuePayment}
      />

      {/* Payment Result */}
      <PaymentResultModal
        visible={payment.resultVisible}
        amountPaise={payment.paymentAmountPaise}
        payeeName={payment.decodedPayment?.payeeName ?? ""}
        upiId={payment.decodedPayment?.upiId ?? ""}
        categoryName={selectedCategory?.name ?? ""}
        onSuccess={payment.confirmPaymentSuccess}
        onFailed={payment.confirmPaymentFailed}
      />
    </SafeAreaView>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <SQLiteProvider databaseName="mywallet.db" onInit={initializeDatabase}>
        <AppContent />
      </SQLiteProvider>
    </SafeAreaProvider>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  screenContainer: {
    flex: 1,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
});

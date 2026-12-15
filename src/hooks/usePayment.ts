
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';

import { Category } from '../types/Category';
import { Transaction } from '../types/Transaction';
import { UPIPayment } from '../types/UPIPayment';

import { parseUPIQR } from '../utils/upiParser';

import {
  buildUPIPaymentURI,
  launchUPIPayment,
} from '../services/upiPaymentService';

import { recordPayment } from '../database/repositories/transactionRepository';

interface UsePaymentProps {
  categories: Category[];
  refreshCategories: () => Promise<void>;
}

const usePayment = ({
  categories,
  refreshCategories,
}: UsePaymentProps) => {
  const db = useSQLiteContext();

  const [scannerVisible, setScannerVisible] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [resultVisible, setResultVisible] = useState(false);

  const [selectedCategoryId, setSelectedCategoryId] =
    useState<string | null>(null);

  const [decodedPayment, setDecodedPayment] =
    useState<UPIPayment | null>(null);

  const [paymentAmountPaise, setPaymentAmountPaise] = useState(0);

  const paymentAttemptId = useRef<string | null>(null);
  const paymentLaunchStarted = useRef(false);
  const paymentResultProcessed = useRef(false);
  const previousAppState = useRef(AppState.currentState);

  const selectedCategory = categories.find(
    category => category.id === selectedCategoryId,
  ) ?? null;

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      nextAppState => {
        if (
          (previousAppState.current === 'inactive' ||
            previousAppState.current === 'background') &&
          nextAppState === 'active' &&
          paymentLaunchStarted.current
        ) {
          setResultVisible(true);
        }

        previousAppState.current = nextAppState;
      },
    );

    return () => subscription.remove();
  }, []);

  const startPayment = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setDecodedPayment(null);
    setPaymentAmountPaise(0);
    setScannerVisible(true);
  };

  const closeScanner = () => {
    setScannerVisible(false);
    setSelectedCategoryId(null);
  };

  const handleCodeScanned = (qrData: string) => {
    try {
      const payment = parseUPIQR(qrData);

      setDecodedPayment(payment);
      setScannerVisible(false);
      setReviewVisible(true);
    } catch (error) {
      console.error('Invalid UPI QR:', error);
      Alert.alert('Invalid QR', 'Unable to read this UPI QR code.');
    }
  };

  const closeReview = () => {
    setReviewVisible(false);
    setDecodedPayment(null);
    setSelectedCategoryId(null);
  };

  const continuePayment = async (amountPaise: number) => {
    try {
      if (!decodedPayment || !selectedCategory) {
        throw new Error('Payment details are missing.');
      }

      if (
        !Number.isSafeInteger(amountPaise) ||
        amountPaise <= 0 ||
        amountPaise > selectedCategory.budgetPaise - selectedCategory.spentPaise
      ) {
        throw new Error('Invalid amount or insufficient category balance.');
      }

      const paymentURI = buildUPIPaymentURI(
        decodedPayment,
        amountPaise,
      );

      paymentAttemptId.current =
        `${Date.now()}-${Math.random().toString(36).slice(2)}`;

      setPaymentAmountPaise(amountPaise);
      paymentResultProcessed.current = false;
      setReviewVisible(false);
      paymentLaunchStarted.current = true;

      await launchUPIPayment(paymentURI);
    } catch (error) {
      paymentLaunchStarted.current = false;
      paymentAttemptId.current = null;

      console.error('Unable to launch UPI payment:', error);

      Alert.alert(
        'Payment Error',
        'Unable to open a UPI payment app. Please try again.',
      );
    }
  };

  const confirmPaymentSuccess = async () => {
    if (paymentResultProcessed.current) return;

    if (!selectedCategory || !decodedPayment || paymentAmountPaise <= 0) {
      Alert.alert('Error', 'Payment details are invalid.');
      return;
    }

    const attemptId = paymentAttemptId.current;

    if (!attemptId) {
      Alert.alert('Error', 'Payment attempt not found.');
      return;
    }

    paymentResultProcessed.current = true;

    const transaction: Transaction = {
      id: attemptId,
      categoryId: selectedCategory.id,
      categoryName: selectedCategory.name,
      amountPaise: paymentAmountPaise,
      payeeName: decodedPayment.payeeName ?? null,
      upiId: decodedPayment.upiId ?? null,
      createdAt: new Date().toISOString(),
    };

    try {
      await recordPayment(db, transaction);

      setResultVisible(false);
      paymentAttemptId.current = null;
      paymentLaunchStarted.current = false;

      await refreshCategories();

      setDecodedPayment(null);
      setSelectedCategoryId(null);

      Alert.alert(
        'Payment Successful',
        'Transaction saved successfully.',
      );
    } catch (error) {
      paymentResultProcessed.current = false;

      console.error('Failed to record payment:', error);

      Alert.alert(
        'Unable to Save',
        'Your transaction could not be recorded. Please retry.',
      );
    }
  };

  const confirmPaymentFailed = () => {
    if (paymentResultProcessed.current) return;

    paymentResultProcessed.current = true;

    paymentAttemptId.current = null;
    paymentLaunchStarted.current = false;

    setResultVisible(false);
    setDecodedPayment(null);
    setSelectedCategoryId(null);
    setPaymentAmountPaise(0);

    Alert.alert(
      'Payment Failed',
      'No transaction was saved and your category balance remains unchanged.',
    );
  };

  return {
    scannerVisible,
    reviewVisible,
    resultVisible,

    selectedCategory,
    decodedPayment,
    paymentAmountPaise,

    startPayment,
    closeScanner,
    handleCodeScanned,
    closeReview,
    continuePayment,
    confirmPaymentSuccess,
    confirmPaymentFailed,
  };
};

export default usePayment;


import { Linking, Platform } from 'react-native';
import { UPIPayment } from '../types/UPIPayment';

// Google Pay's Android package name
const GOOGLE_PAY_PACKAGE = 'com.google.android.apps.nbu.paisa.user';

/**
 * Builds a standard UPI payment URI.
 */
export const buildUPIPaymentURI = (
  payment: UPIPayment,
  amountPaise: number,
): string => {
  if (!payment.upiId || !payment.upiId.includes('@')) {
    throw new Error('Invalid payee UPI ID.');
  }

  if (!Number.isSafeInteger(amountPaise) || amountPaise <= 0) {
    throw new Error('Invalid payment amount.');
  }

  const params = new URLSearchParams();

  params.append('pa', payment.upiId);
  
  if (payment.payeeName) {
    params.append('pn', payment.payeeName);
  }

  params.append('am', (amountPaise / 100).toFixed(2));
  params.append('cu', 'INR');

  if (payment.transactionNote) {
    params.append('tn', payment.transactionNote);
  }

  // Preserve additional QR parameters without overriding core fields.
  if (payment.additionalParams) {
    Object.entries(payment.additionalParams).forEach(([key, value]) => {
      if (!['pa', 'pn', 'am', 'cu', 'tn'].includes(key)) {
        params.append(key, value);
      }
    });
  }

  return `upi://pay?${params.toString()}`;
};

/**
 * Opens the payment request in Google Pay first.
 * If unavailable, falls back to the generic UPI handler.
 */
export const launchUPIPayment = async (
  paymentURI: string,
): Promise<void> => {
  if (Platform.OS === 'android') {
    try {
      const queryString = paymentURI.split('?')[1];

      const googlePayIntent =
        `intent://pay?${queryString}` +
        `#Intent;scheme=upi;package=${GOOGLE_PAY_PACKAGE};end`;

      await Linking.openURL(googlePayIntent);
      return;
    } catch {
      // Google Pay unavailable or unable to open.
      // Try the generic UPI payment request below.
    }
  }

  try {
    await Linking.openURL(paymentURI);
  } catch {
    throw new Error(
      'No compatible UPI application could be opened. Please install or check a UPI app.',
    );
  }
};

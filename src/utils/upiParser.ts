
import { UPIPayment } from '../types/UPIPayment';

export const parseUPIQR = (qrData: string): UPIPayment => {
  const trimmedData = qrData.trim();

  // Validate UPI payment URL
  if (!trimmedData.toLowerCase().startsWith('upi://pay?')) {
    throw new Error('Invalid UPI QR code.');
  }

  const queryString = trimmedData.split('?')[1];

  const params = new URLSearchParams(queryString);

  const upiId = params.get('pa')?.trim() ?? '';
  const payeeName = params.get('pn')?.trim() ?? '';

  const amountString = params.get('am');
  const amount = amountString ? Number(amountString) : null;

  const currency = params.get('cu')?.trim() || 'INR';
  const transactionNote = params.get('tn')?.trim() || undefined;

  // Validate required UPI ID
  if (!upiId || !upiId.includes('@')) {
    throw new Error('Invalid or missing UPI ID.');
  }

  // Validate payee amount if present
  if (
    amountString !== null &&
    (!Number.isFinite(amount) || amount! <= 0)
  ) {
    throw new Error('Invalid payment amount in QR code.');
  }

  if (currency !== 'INR') {
    throw new Error('Only INR payments are supported.');
  }

  // Preserve other QR parameters
  const additionalParams: Record<string, string> = {};

  params.forEach((value, key) => {
    if (!['pa', 'pn', 'am', 'cu', 'tn'].includes(key)) {
      additionalParams[key] = value;
    }
  });

  return {
    payeeName,
    upiId,
    amount,
    currency,
    transactionNote,
    additionalParams,
  };
};

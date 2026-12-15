
export interface UPIPayment {
  payeeName: string;
  upiId: string;
  amount: number | null;
  currency: string;
  transactionNote?: string;

  // Preserve additional QR parameters
  additionalParams?: Record<string, string>;
}

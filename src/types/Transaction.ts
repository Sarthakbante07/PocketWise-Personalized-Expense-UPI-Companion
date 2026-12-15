
export interface Transaction {
  id: string;
  categoryId: string;
  categoryName: string;
  amountPaise: number;
  payeeName: string | null;
  upiId: string | null;
  createdAt: string;
}

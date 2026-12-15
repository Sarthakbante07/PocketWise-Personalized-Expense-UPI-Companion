
export interface CategorySpending {
  categoryId: string;
  categoryName: string;
  totalSpentPaise: number;
}

export interface CategorySpendingComparison {
  categoryId: string;
  categoryName: string;
  currentSpentPaise: number;
  previousSpentPaise: number;
  differencePaise: number;
  changePercentage: number | null;
}

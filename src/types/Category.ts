export interface Category {
  id: string;
  name: string;
  budgetPaise: number;
  spentPaise: number;
}

export const getAvailableBalance = (category: Category): number => {
  return category.budgetPaise - category.spentPaise;
};

import { SQLiteDatabase } from 'expo-sqlite';
import {
  CategorySpending,
  CategorySpendingComparison,
} from '../../types/Analytics';
import { DateRange } from '../../utils/analyticsDateUtils';

export const getCategorySpending = async (
  db: SQLiteDatabase,
  startDate: string,
  endDate: string,
): Promise<CategorySpending[]> => {
  return await db.getAllAsync<CategorySpending>(
    `SELECT
       categoryId,
       categoryName,
       SUM(amountPaise) AS totalSpentPaise
     FROM transactions
     WHERE createdAt >= ?
       AND createdAt < ?
     GROUP BY categoryId, categoryName
     ORDER BY totalSpentPaise DESC`,
    startDate,
    endDate,
  );
};

export const getCategorySpendingComparison = async (
  db: SQLiteDatabase,
  currentRange: DateRange,
  previousRange: DateRange,
): Promise<CategorySpendingComparison[]> => {
  const [current, previous] = await Promise.all([
    getCategorySpending(
      db,
      currentRange.startDate,
      currentRange.endDate,
    ),
    getCategorySpending(
      db,
      previousRange.startDate,
      previousRange.endDate,
    ),
  ]);

  const categoryMap = new Map<string, CategorySpendingComparison>();

  for (const item of previous) {
    categoryMap.set(item.categoryId, {
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      currentSpentPaise: 0,
      previousSpentPaise: item.totalSpentPaise,
      differencePaise: -item.totalSpentPaise,
      changePercentage: null,
    });
  }

  for (const item of current) {
    const existing = categoryMap.get(item.categoryId);

    const previousSpent = existing?.previousSpentPaise ?? 0;
    const difference = item.totalSpentPaise - previousSpent;

    categoryMap.set(item.categoryId, {
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      currentSpentPaise: item.totalSpentPaise,
      previousSpentPaise: previousSpent,
      differencePaise: difference,
      changePercentage:
        previousSpent === 0
          ? null
          : (difference / previousSpent) * 100,
    });
  }

  return Array.from(categoryMap.values()).sort(
    (a, b) => b.currentSpentPaise - a.currentSpentPaise,
  );
};

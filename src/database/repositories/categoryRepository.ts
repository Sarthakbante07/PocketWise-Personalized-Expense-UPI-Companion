
import { SQLiteDatabase } from 'expo-sqlite';
import { Category } from '../../types/Category';

// Get current month in local time (YYYY-MM).
const getCurrentMonthKey = (): string => {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');

  return `${year}-${month}`;
};

// Check month and reset budgets if a new month has started.
export const ensureCurrentBudgetMonth = async (
  db: SQLiteDatabase,
): Promise<void> => {
  const currentMonth = getCurrentMonthKey();

  await db.withTransactionAsync(async () => {
    const metadata = await db.getFirstAsync<{ value: string }>(
      `SELECT value
       FROM app_metadata
       WHERE key = ?`,
      'active_budget_month',
    );

    // Initialize metadata if it is missing.
    if (!metadata) {
      await db.runAsync(
        `INSERT INTO app_metadata (key, value)
         VALUES (?, ?)`,
        'active_budget_month',
        currentMonth,
      );

      return;
    }

    // No reset required if the month has not changed.
    if (metadata.value === currentMonth) {
      return;
    }

    // Reset all category budgets and spending.
    await db.runAsync(`
      UPDATE categories
      SET budgetPaise = 0,
          spentPaise = 0
    `);

    // Save the new active month.
    await db.runAsync(
      `UPDATE app_metadata
       SET value = ?
       WHERE key = ?`,
      currentMonth,
      'active_budget_month',
    );
  });
};

// Save a new category.
export const saveCategory = async (
  db: SQLiteDatabase,
  category: Category,
): Promise<void> => {
  await db.runAsync(
    `INSERT INTO categories
      (id, name, budgetPaise, spentPaise)
     VALUES (?, ?, ?, ?)`,
    category.id,
    category.name,
    category.budgetPaise,
    category.spentPaise,
  );
};

// Get all categories.
export const getCategories = async (
  db: SQLiteDatabase,
): Promise<Category[]> => {
  return await db.getAllAsync<Category>(
    `SELECT id, name, budgetPaise, spentPaise
     FROM categories
     ORDER BY rowid DESC`,
  );
};

// Delete a category.
export const deleteCategory = async (
  db: SQLiteDatabase,
  categoryId: string,
): Promise<void> => {
  await db.runAsync(
    'DELETE FROM categories WHERE id = ?',
    categoryId,
  );
};


export const updateCategoryBudget = async (
  db: SQLiteDatabase,
  categoryId: string,
  budgetPaise: number,
): Promise<boolean> => {
  if (!Number.isSafeInteger(budgetPaise) || budgetPaise <= 0) {
    return false;
  }

  const result = await db.runAsync(
    `UPDATE categories
     SET budgetPaise = ?, spentPaise = 0
     WHERE id = ? AND budgetPaise = 0`,
    budgetPaise,
    categoryId,
  );

  return result.changes > 0;
};


// Update spending only if sufficient budget is available.
export const recordCategorySpending = async (
  db: SQLiteDatabase,
  categoryId: string,
  amountPaise: number,
): Promise<boolean> => {
  const result = await db.runAsync(
    `UPDATE categories
     SET spentPaise = spentPaise + ?
     WHERE id = ?
       AND budgetPaise - spentPaise >= ?`,
    amountPaise,
    categoryId,
    amountPaise,
  );

  return result.changes > 0;
};

export const resetAllCategoryBudgets = async (
  db: SQLiteDatabase,
): Promise<void> => {
  const currentMonth = getCurrentMonthKey();

  await db.withTransactionAsync(async () => {
    await db.runAsync(`
      UPDATE categories
      SET budgetPaise = 0,
          spentPaise = 0
    `);

    await db.runAsync(
      `INSERT INTO app_metadata (key, value)
       VALUES (?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
      'active_budget_month',
      currentMonth,
    );
  });
};
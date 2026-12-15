
import { SQLiteDatabase } from 'expo-sqlite';
import { Transaction } from '../../types/Transaction';

export const recordPayment = async (
  db: SQLiteDatabase,
  transaction: Transaction,
): Promise<void> => {
  await db.withTransactionAsync(async () => {
    // First, update category spending.
    const result = await db.runAsync(
      `UPDATE categories
       SET spentPaise = spentPaise + ?
       WHERE id = ?
         AND budgetPaise - spentPaise >= ?`,
      transaction.amountPaise,
      transaction.categoryId,
      transaction.amountPaise,
    );

    if (result.changes === 0) {
      throw new Error(
        'Category not found or insufficient available balance.',
      );
    }

    // Save the successful transaction.
    await db.runAsync(
      `INSERT INTO transactions (
        id,
        categoryId,
        categoryName,
        amountPaise,
        payeeName,
        upiId,
        createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      transaction.id,
      transaction.categoryId,
      transaction.categoryName,
      transaction.amountPaise,
      transaction.payeeName,
      transaction.upiId,
      transaction.createdAt,
    );
  });
};

export const getTransactions = async (
  db: SQLiteDatabase,
): Promise<Transaction[]> => {
  return await db.getAllAsync<Transaction>(
    `SELECT *
     FROM transactions
     ORDER BY createdAt DESC`,
  );
};

export const getCategoryTransactions = async (
  db: SQLiteDatabase,
  categoryId: string,
): Promise<Transaction[]> => {
  return await db.getAllAsync<Transaction>(
    `SELECT *
     FROM transactions
     WHERE categoryId = ?
     ORDER BY createdAt DESC`,
    categoryId,
  );
};

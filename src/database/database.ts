
import { SQLiteDatabase } from 'expo-sqlite';

export const initializeDatabase = async (
  db: SQLiteDatabase,
): Promise<void> => {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      budgetPaise INTEGER NOT NULL,
      spentPaise INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS app_metadata (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);

  // Check whether the transactions table already exists.
  const columns = await db.getAllAsync<{ name: string }>(
    'PRAGMA table_info(transactions)',
  );

  if (columns.length === 0) {
    // Fresh installation.
    await db.execAsync(`
      CREATE TABLE transactions (
        id TEXT PRIMARY KEY NOT NULL,
        categoryId TEXT NOT NULL,
        categoryName TEXT NOT NULL,
        amountPaise INTEGER NOT NULL CHECK (amountPaise > 0),
        payeeName TEXT,
        upiId TEXT,
        createdAt TEXT NOT NULL
      );
    `);
  } else if (columns.some(column => column.name === 'status')) {
    // Migrate old table: preserve only successful transactions.
    await db.execAsync(`
      BEGIN TRANSACTION;

      CREATE TABLE transactions_new (
        id TEXT PRIMARY KEY NOT NULL,
        categoryId TEXT NOT NULL,
        categoryName TEXT NOT NULL,
        amountPaise INTEGER NOT NULL CHECK (amountPaise > 0),
        payeeName TEXT,
        upiId TEXT,
        createdAt TEXT NOT NULL
      );

      INSERT INTO transactions_new (
        id, categoryId, categoryName, amountPaise,
        payeeName, upiId, createdAt
      )
      SELECT
        id, categoryId, categoryName, amountPaise,
        payeeName, upiId, createdAt
      FROM transactions
      WHERE status = 'SUCCESS';

      DROP TABLE transactions;

      ALTER TABLE transactions_new RENAME TO transactions;

      COMMIT;
    `);
  }

  await db.execAsync(`
    CREATE INDEX IF NOT EXISTS idx_transactions_createdAt
    ON transactions(createdAt);

    CREATE INDEX IF NOT EXISTS idx_transactions_category_date
    ON transactions(categoryId, createdAt);
  `);

  // Initialize the active budget month only if it doesn't exist.
const now = new Date();

const currentMonth =
  `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  
  await db.runAsync(
    `INSERT OR IGNORE INTO app_metadata (key, value)
     VALUES (?, ?)`,
    'active_budget_month',
    currentMonth,
  );

  console.log('MyWallet database initialized successfully');
};

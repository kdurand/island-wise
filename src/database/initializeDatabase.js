import { DATABASE_VERSION } from '../constants/database';
import { CREATE_TABLES_SQL } from './schema';

export async function initializeDatabase(db) {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
  `);

  const result = await db.getFirstAsync(
    'PRAGMA user_version'
  );

  const currentVersion = result.user_version;

  console.log(
    'Current database version:',
    currentVersion
  );

  if (currentVersion > DATABASE_VERSION) {
    throw new Error(
      'Database version is newer than supported.'
    );
  }

  if (currentVersion < 1) {
    await db.withExclusiveTransactionAsync(
      async (transaction) => {
        await transaction.execAsync(CREATE_TABLES_SQL);
        await transaction.execAsync(
          'PRAGMA user_version = 1'
        );
      }
    );
  }

  console.log('Database initialised successfully');
}
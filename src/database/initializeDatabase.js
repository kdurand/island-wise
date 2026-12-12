import { DATABASE_VERSION } from '../constants/database';
import { seedDatabase } from './seedDatabase';

import {
  CREATE_TABLES_SQL,
  CREATE_VIEWS_SQL,
} from './schema';

import { migrateToVersion2 } from './migrations';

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

  if (currentVersion === 0) {
    await db.withExclusiveTransactionAsync(
      async (transaction) => {
        await transaction.execAsync(CREATE_TABLES_SQL);
        await transaction.execAsync(CREATE_VIEWS_SQL);

        await transaction.execAsync(
          `PRAGMA user_version = ${DATABASE_VERSION}`
        );
      }
    );

    console.log(
      `Database created at version ${DATABASE_VERSION}`
    );
  } else if (currentVersion < 2) {
    await db.withExclusiveTransactionAsync(
      async (transaction) => {
        await migrateToVersion2(transaction);

        await transaction.execAsync(
          'PRAGMA user_version = 2'
        );
      }
    );

    console.log('Database migrated to version 2');
  }

  await seedDatabase(db);
  console.log('Database initialised successfully');
}
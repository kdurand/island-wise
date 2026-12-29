import { CREATE_VIEWS_SQL } from './schema';

export async function migrateToVersion2(db) {
  await db.execAsync(`
    ALTER TABLE module_progress
    RENAME TO module_progress_v1;

    CREATE TABLE module_progress (
        module_id TEXT PRIMARY KEY NOT NULL,
        started_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        last_accessed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (module_id) REFERENCES learning_modules(id)
    );

    INSERT INTO module_progress (
        module_id,
        started_at,
        last_accessed_at
    )
    SELECT
        module_id,
        COALESCE(completed_at, updated_at),
        updated_at
    FROM module_progress_v1;

    DROP TABLE module_progress_v1;
  `);

  await db.execAsync(CREATE_VIEWS_SQL);
}

export const MIGRATIONS = {
  2: migrateToVersion2,
};
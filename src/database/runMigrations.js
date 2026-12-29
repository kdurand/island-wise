export async function runMigrations(db, currentVersion, targetVersion, migrationsRegistry) {

  if (
    !Number.isInteger(currentVersion) || !Number.isInteger(targetVersion) ||
    currentVersion < 0 || targetVersion < 0
  ) {
    throw new Error("Invalid version argument provided.");
  }

  if (currentVersion === targetVersion) {
    console.log('Current database version is already at the target version.');
    return;
  }

  if (currentVersion > targetVersion) {
    throw new Error("Database downgrades not supported");
  }

  await db.withExclusiveTransactionAsync(
    async (transaction) => {
      let upgradeVersion = currentVersion + 1;
      while (upgradeVersion <= targetVersion) {
        const migration = migrationsRegistry[upgradeVersion];
        if (typeof migration === 'function') {
          await migration(transaction);
        } else {
          throw new Error(`Migration version ${upgradeVersion} function does not exist `);
        }
        upgradeVersion++;
      }

      await transaction.execAsync(
        `PRAGMA user_version = ${targetVersion}`
      );
    }
  );

  console.log(`Database migrated to version ${targetVersion}`);
}
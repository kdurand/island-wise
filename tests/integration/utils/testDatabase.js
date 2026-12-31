import * as SQLite from "expo-sqlite";

let counter = 0;
const DB_PREFIX = 'islandwise-test-';

export async function createTestDatabase(databaseName) {
  if (!validateTestIdentifier(databaseName))
    throw new Error("Invalid database name provided");

  const uniqueId = Date.now().toString() + "-" + counter++;
  const filename = `${DB_PREFIX}${databaseName}-${uniqueId}.db`;
  const db = await SQLite.openDatabaseAsync(filename);

  return { db: db, databaseName: filename };
}

export async function deleteTestDatabase(db, databaseName) {
  if (!db || !validateTestDatabaseName(databaseName))
    throw new Error("Invalid parameter passed to deleteTestDatabase");

  await db.closeAsync();
  await SQLite.deleteDatabaseAsync(databaseName);
}

function validateTestIdentifier(value) {
  if (typeof value !== 'string') return false;

  return /^[A-Za-z0-9_\-]+$/.test(value);
}

function validateTestDatabaseName(name) {
  if (typeof name !== 'string') return false;

  return /^islandwise-test-[A-Za-z0-9_-]+-\d+-\d+\.db$/.test(name);
}

export async function withTestDatabase(testIdentifier, testCallback) {
  if (typeof testCallback !== 'function')
    throw new Error("Invalid callback function");

  const errors = [];

  const testDBObject = await createTestDatabase(testIdentifier);
  try {
    return await testCallback(testDBObject.db, testDBObject.databaseName);
  } catch (err) {
    errors.push(err);
  } finally {
    try {
      await deleteTestDatabase(testDBObject.db, testDBObject.databaseName);
    } catch (err) {
      errors.push(err);
    }

    if (errors.length === 1) throw errors[0];
    if (errors.length > 1) throw new AggregateError(errors, "Both test execution and database cleanup failed.");
  }
}


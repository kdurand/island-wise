import { runMigrations } from "../../src/database/runMigrations";

describe('Database migration tests', () => {
  let db;
  
  beforeEach(() => {
    db = {
      withExclusiveTransactionAsync: jest.fn()
    };
  })

  test('Test migration with same version', async () => {
    await runMigrations(db, 2, 2, {});
    expect(db.withExclusiveTransactionAsync).not.toHaveBeenCalled();
  });

  test('Test migration with downgrade', async () => {
    await expect(runMigrations(db, 3, 2, {})).rejects.toThrow("Database downgrades not supported");
    expect(db.withExclusiveTransactionAsync).not.toHaveBeenCalled();
  });

  test.each([
    [-1, 2],
    [1, -2],
    [1.5, 2],
    [1, 2.5],
    ["1", 2],
    [1, "2"],
    [undefined, 2],
    [1, null],
    [NaN, 2],
    [1, Infinity]
  ])('Test migration from %p to %p', async (a, b) => {
    await expect(runMigrations(db, a, b, {})).rejects.toThrow("Invalid version argument provided.");
    expect(db.withExclusiveTransactionAsync).not.toHaveBeenCalled();
  });
});

describe('Migration execution tests', () => {
  let db;
  let transaction;
  let migrations;

  const migrationError = new Error("Simulated migration error");

  beforeEach(() => {
    migrations = {
      2: jest.fn().mockResolvedValue(undefined),
      3: jest.fn().mockResolvedValue(undefined),
      4: jest.fn().mockResolvedValue(undefined)
    }

    transaction = {
      execAsync: jest.fn().mockResolvedValue(undefined)
    };

    db = {
      withExclusiveTransactionAsync: jest.fn(async (callback) => {
        await callback(transaction);
      })
    }
  });

  test('Test migration from version 1 to 2', async () => {
    await runMigrations(db, 1, 2, migrations);
    expect(db.withExclusiveTransactionAsync).toHaveBeenCalledTimes(1);
    expect(migrations[2]).toHaveBeenCalledTimes(1);
    expect(migrations[2]).toHaveBeenCalledWith(transaction);
    expect(migrations[3]).not.toHaveBeenCalled();
    expect(migrations[4]).not.toHaveBeenCalled();
    expect(transaction.execAsync).toHaveBeenCalledTimes(1);
    expect(transaction.execAsync).toHaveBeenCalledWith("PRAGMA user_version = 2");
    expect(migrations[2].mock.invocationCallOrder[0])
      .toBeLessThan(transaction.execAsync.mock.invocationCallOrder[0]);
  });

  test('Test migration from version 1 to 4', async () => {
    await runMigrations(db, 1, 4, migrations);
    expect(db.withExclusiveTransactionAsync).toHaveBeenCalledTimes(1);
    expect(migrations[2]).toHaveBeenCalledTimes(1);
    expect(migrations[2]).toHaveBeenCalledWith(transaction);
    expect(migrations[3]).toHaveBeenCalledTimes(1);
    expect(migrations[3]).toHaveBeenCalledWith(transaction);
    expect(migrations[4]).toHaveBeenCalledTimes(1);
    expect(migrations[4]).toHaveBeenCalledWith(transaction);
    expect(transaction.execAsync).toHaveBeenCalledTimes(1);
    expect(transaction.execAsync).toHaveBeenCalledWith("PRAGMA user_version = 4");
    expect(migrations[2].mock.invocationCallOrder[0]).toBeLessThan(migrations[3].mock.invocationCallOrder[0]);
    expect(migrations[3].mock.invocationCallOrder[0]).toBeLessThan(migrations[4].mock.invocationCallOrder[0]);
    expect(migrations[4].mock.invocationCallOrder[0])
      .toBeLessThan(transaction.execAsync.mock.invocationCallOrder[0]);
  });

  test('Test missing migration function',async () => {
    delete migrations[3];
    await expect(runMigrations(db, 1, 4, migrations)).rejects.toThrow("Migration version 3 function does not exist");
    expect(migrations[2]).toHaveBeenCalledTimes(1);
    expect(migrations[4]).not.toHaveBeenCalled();
    expect(transaction.execAsync).not.toHaveBeenCalled();
    expect(db.withExclusiveTransactionAsync).toHaveBeenCalledTimes(1);
  });

  test('Test invalid migration function', async () => {
    migrations[3] = "Function";
    await expect(runMigrations(db, 1, 4, migrations)).rejects.toThrow("Migration version 3 function does not exist");
    expect(migrations[2]).toHaveBeenCalledTimes(1);
    expect(migrations[4]).not.toHaveBeenCalled();
    expect(transaction.execAsync).not.toHaveBeenCalled();
    expect(db.withExclusiveTransactionAsync).toHaveBeenCalledTimes(1);
  });

  test('Test migration function failure',async () => {
    migrations[3].mockRejectedValueOnce(migrationError);
    await expect(runMigrations(db, 1, 4, migrations)).rejects.toBe(migrationError);
    expect(migrations[2]).toHaveBeenCalledTimes(1);
    expect(migrations[3]).toHaveBeenCalledTimes(1);
    expect(migrations[4]).not.toHaveBeenCalled();
    expect(transaction.execAsync).not.toHaveBeenCalled();
    expect(db.withExclusiveTransactionAsync).toHaveBeenCalledTimes(1);
  });

  test('Test migration sequential completion', async () => {
    let completeMigration;

    const pendingMigration = new Promise((resolve) => {
      completeMigration = resolve;
    });

    migrations[2].mockReturnValueOnce(pendingMigration);
    const result = runMigrations(db, 1, 4, migrations);
    try {
      expect(migrations[2]).toHaveBeenCalled();
      expect(migrations[3]).not.toHaveBeenCalled();
      expect(migrations[4]).not.toHaveBeenCalled();
      expect(transaction.execAsync).not.toHaveBeenCalled();
    } finally {
      completeMigration();
      await result;
    }
    expect(migrations[3]).toHaveBeenCalledTimes(1);
    expect(migrations[4]).toHaveBeenCalledTimes(1);
    expect(transaction.execAsync).toHaveBeenCalledTimes(1);
    expect(transaction.execAsync).toHaveBeenCalledWith("PRAGMA user_version = 4");
  });
});
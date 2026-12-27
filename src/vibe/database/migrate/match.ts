/**
 * Which journaled migrations a database has applied, matched by identity.
 * No server imports here: the ops-deploy definition reaches this module
 * through the pair rollback, so it ships to the browser. Reading files and
 * running SQL stays in journal.ts.
 */

export interface JournaledMigration {
  tag: string;
  hash: string;
  folderMillis: number;
  sql: string[];
}

export interface AppliedMigrationRow {
  hash: string;
  createdAt: number;
}

export interface MigrationMatch<T> {
  /** Journal entries without an applied row. */
  missing: T[];
  /** Applied rows without a journal entry: another release applied them. */
  unknown: AppliedMigrationRow[];
}

/**
 * Pairs journal entries with applied rows. Each row proves one entry, matched
 * from the strongest identity to the weakest:
 * 1. content hash, which survives a re-dated entry;
 * 2. tag, which early databases stored in the hash column;
 * 3. timestamp, for a file edited after it was applied.
 */
export function matchMigrations<
  T extends Pick<JournaledMigration, "tag" | "hash" | "folderMillis">,
>(
  migrations: readonly T[],
  applied: readonly AppliedMigrationRow[],
): MigrationMatch<T> {
  const matchers: ((migration: T, row: AppliedMigrationRow) => boolean)[] = [
    (migration, row): boolean => row.hash === migration.hash,
    (migration, row): boolean => row.hash === migration.tag,
    (migration, row): boolean => row.createdAt === migration.folderMillis,
  ];
  let rows = [...applied];
  let missing = [...migrations];
  for (const matches of matchers) {
    missing = missing.filter((migration) => {
      const index = rows.findIndex((row) => matches(migration, row));
      if (index === -1) {
        return true;
      }
      rows = rows.toSpliced(index, 1);
      return false;
    });
  }
  return { missing, unknown: rows };
}

/** Plan pending work against the database's actual migration order. */
export function planMigrations<
  T extends Pick<JournaledMigration, "tag" | "hash" | "folderMillis">,
>(
  migrations: readonly T[],
  applied: readonly AppliedMigrationRow[],
): {
  missing: T[];
  unknown: AppliedMigrationRow[];
  orderErrors: string[];
} {
  const match = matchMigrations(migrations, applied);
  let newest = Math.max(0, ...applied.map((row) => row.createdAt));
  const orderErrors: string[] = [];
  for (const migration of match.missing) {
    if (migration.folderMillis <= newest) {
      orderErrors.push(
        `drizzle/${migration.tag}.sql (${migration.folderMillis}) must be dated after ${newest}.`,
      );
    } else {
      newest = migration.folderMillis;
    }
  }
  return { ...match, orderErrors };
}

import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { z } from "zod";

import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";

const receiptSchema = z.uuid();

/** Reuse completion only for the same container, image revision and database. */
export async function runStartupSeeds(
  database: NodePgDatabase,
  receiptPath: string,
  revision: string,
  migrationsApplied: boolean,
  logger: EndpointLogger,
  seed: (logger: EndpointLogger, incomplete: () => void) => Promise<boolean>,
): Promise<void> {
  let attempted = false;
  try {
    await database.transaction(async (tx) => {
      await tx.execute(sql`SET LOCAL idle_in_transaction_session_timeout = 0`);
      await tx.execute(sql`SELECT pg_advisory_xact_lock(864122, 3)`);
      // This journal is owned by startup, alongside the migration journal.
      await database.execute(sql`
        CREATE TABLE IF NOT EXISTS public.__vibe_startup_seeds (
          singleton boolean PRIMARY KEY CHECK (singleton),
          revision text NOT NULL,
          receipt uuid NOT NULL
        )
      `);
      const localReceipt = receiptSchema.safeParse(
        await readFile(receiptPath, "utf8").catch(() => undefined),
      ).data;
      if (localReceipt && !migrationsApplied) {
        const { rows } = await tx.execute(sql`
          SELECT 1 FROM public.__vibe_startup_seeds
          WHERE singleton AND revision = ${revision} AND receipt = ${localReceipt}
        `);
        if (rows.length === 1) {
          logger.info(
            "Production seeds already completed for this image and database",
            {
              revision,
            },
          );
          return;
        }
      }

      // Invalidate the previous receipt after a partial run as its writes may
      // have changed data that an older image would otherwise assume is seeded.
      // Commit invalidation before calling seeds, which write through their
      // own connections and can be interrupted before this transaction ends.
      await database.execute(
        sql`DELETE FROM public.__vibe_startup_seeds WHERE singleton`,
      );
      let completed = true;
      const incomplete = (): void => {
        completed = false;
      };
      const seedLogger: EndpointLogger = {
        ...logger,
        error(message, error, ...metadata) {
          incomplete();
          logger.error(message, error, ...metadata);
        },
      };
      attempted = true;
      if ((await seed(seedLogger, incomplete)) && completed) {
        const receipt = randomUUID();
        await writeFile(receiptPath, receipt, { mode: 0o600 });
        await tx.execute(sql`
          INSERT INTO public.__vibe_startup_seeds (singleton, revision, receipt)
          VALUES (true, ${revision}, ${receipt})
        `);
      }
    });
  } catch (error) {
    logger.error(
      "Could not verify or store production seed completion",
      parseError(error),
    );
    if (!attempted) {
      await seed(logger, () => undefined);
    }
  }
}

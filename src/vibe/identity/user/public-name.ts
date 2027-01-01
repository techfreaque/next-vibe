/**
 * Public names are unique, private names are not.
 *
 * `users.public_name_key` holds the compared form of a public name and its
 * unique index decides. It is empty for accounts that shared a name before the
 * rule existed, and for rows the version before wrote.
 */

import "server-only";

import { randomInt } from "node:crypto";

import { and, eq, ne, type SQL, sql } from "drizzle-orm";

import { parseError } from "../../core/utils/parse-error";
import type { db } from "../../database";
import { uniqueViolation } from "../../database/error-diagnostics";
import { PUBLIC_NAME_KEY_INDEX, users } from "./db";

type Reader = Pick<typeof db, "select">;

/** Names we make stay below the shortest limit of a form (50 in the profile). */
const MAX_BASE_LENGTH = 40;
/** For a person who chose none. Never made from the private name. */
const NEUTRAL_BASE = "user";
const RACE_RETRIES = 3;

/**
 * The compared form: width and accents in one spelling, no invisible
 * characters, single spaces, lower case. The same expression as in the
 * migration that filled the column. Lookalike letters of other scripts stay
 * different, and the embedded database lowers ASCII letters only. No ICU
 * collation: PostgreSQL warns in every session once its library moves on.
 */
function publicNameKey(name: string | SQL): SQL<string> {
  return sql<string>`lower(btrim(regexp_replace(regexp_replace(normalize(${name}::text, NFKC), '[\\u00AD\\u200B-\\u200F\\u2028-\\u202E\\u2060-\\u2069\\uFEFF]', '', 'g'), '\\s+', ' ', 'g')))`;
}

/** What gets stored: no invisible or control characters, single spaces. */
export function cleanPublicName(name: string | undefined): string {
  const clean = (name ?? "")
    .normalize("NFC")
    .replaceAll(/\s+/gu, " ")
    .replaceAll(
      /[\p{Cc}\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/gu,
      "",
    )
    .trim();
  return /[\p{L}\p{N}\p{P}\p{S}]/u.test(clean) ? clean : "";
}

/** The two columns that only change together. */
export function publicNameColumns(name: string): {
  publicName: string;
  publicNameKey: SQL<string>;
} {
  return { publicName: name, publicNameKey: publicNameKey(name) };
}

export async function isPublicNameTaken(
  reader: Reader,
  name: string,
  ownUserId?: string,
): Promise<boolean> {
  const holders = await reader
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.publicNameKey, publicNameKey(name)),
        ownUserId ? ne(users.id, ownUserId) : undefined,
      ),
    )
    .limit(1);
  return holders.length > 0;
}

/** Free names close to the wanted one: "alex" gives "alex_27". */
export async function suggestPublicNames(
  reader: Reader,
  wanted: string,
  count: number,
): Promise<string[]> {
  const clean = cleanPublicName(wanted);
  // A cut must not leave half an emoji.
  const base =
    clean
      .slice(0, MAX_BASE_LENGTH)
      .replace(/[\uD800-\uDBFF]$/, "")
      .trim() || NEUTRAL_BASE;
  const gap = base.includes(" ") ? " " : "_";
  const free: string[] = [];
  for (const digits of clean ? [2, 3, 4, 6, 9] : [5, 6, 9]) {
    const candidates = new Set<string>();
    while (candidates.size < count * 4) {
      candidates.add(
        `${base}${gap}${randomInt(10 ** (digits - 1), 10 ** digits)}`,
      );
    }
    const rows = await reader.select({ name: sql<string>`c.name` }).from(
      sql`(VALUES ${sql.join(
        [...candidates].map((name) => sql`(${name}::text)`),
        sql`, `,
      )}) AS c(name)`,
    ).where(sql`NOT EXISTS (
        SELECT 1 FROM ${users}
        WHERE ${users.publicNameKey} = ${publicNameKey(sql`c.name`)}
      )`);
    free.push(...rows.map(({ name }) => name));
    if (free.length >= count) {
      break;
    }
  }
  return free.slice(0, count);
}

/** The wanted name, or a free one close to it. Never a refusal. */
export async function freePublicName(
  reader: Reader,
  wanted: string | undefined,
): Promise<string> {
  const clean = cleanPublicName(wanted);
  if (clean && !(await isPublicNameTaken(reader, clean))) {
    return clean;
  }
  const [suggested] = await suggestPublicNames(reader, clean, 1);
  return suggested ?? `${NEUTRAL_BASE}_${crypto.randomUUID()}`;
}

/**
 * What a person's own change of name writes, null for a name somebody else
 * has. An account that already shared its name can keep it and change case.
 */
export async function changedPublicName(
  reader: Reader,
  userId: string,
  wanted: string,
): Promise<{ publicName: string; publicNameKey?: SQL<string> } | null> {
  const clean = cleanPublicName(wanted);
  if (!clean) {
    return publicNameColumns(await freePublicName(reader, clean));
  }
  if (!(await isPublicNameTaken(reader, clean, userId))) {
    return publicNameColumns(clean);
  }
  const [unchanged] = await reader
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.id, userId),
        eq(publicNameKey(sql`${users.publicName}`), publicNameKey(clean)),
      ),
    );
  return unchanged ? { publicName: clean } : null;
}

/** Whether a write lost the name to somebody who saved it a moment earlier. */
export function isPublicNameCollision(error: Error): boolean {
  return uniqueViolation(error, PUBLIC_NAME_KEY_INDEX) !== undefined;
}

/** Runs a write that picks a free name itself again when it lost that name. */
export async function retryPublicNameRace<T>(
  write: () => Promise<T>,
): Promise<T> {
  for (let attempt = 0; attempt < RACE_RETRIES; attempt++) {
    try {
      return await write();
    } catch (error) {
      if (!isPublicNameCollision(parseError(error))) {
        return Promise.reject(error);
      }
    }
  }
  return write();
}

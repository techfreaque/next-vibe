/**
 * One-time code for the first administrator. Only somebody who can read the
 * server log or this folder has it, so a visitor who finds a fresh
 * installation first cannot take it. The visitor's address or headers never
 * decide: behind a proxy or a tunnel everybody looks local.
 *
 * The file holds the hash and one character per try. It is shared by the
 * server, its renderers and the command line of the installation.
 */
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";

import { TEMP_DIR } from "../working-paths";

/** Without 0, 1, I, L, O and U: easy to read from a terminal and to type. */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
const CODE_LENGTH = 12;
const HASH_LENGTH = 64;
export const SETUP_CODE_MAX_TRIES = 10;

function codeFile(root: string): string {
  return path.join(root, TEMP_DIR, "setup-code");
}

function hashCode(code: string): Buffer {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return createHash("sha256").update(normalized).digest();
}

/** Makes a new code. The one before it ends. */
export function issueSetupCode(root: string = process.cwd()): string {
  const code = Array.from(
    { length: CODE_LENGTH },
    () => ALPHABET[randomInt(ALPHABET.length)],
  ).join("");
  const file = codeFile(root);
  mkdirSync(path.dirname(file), { recursive: true });
  const next = `${file}.${String(process.pid)}`;
  writeFileSync(next, hashCode(code).toString("hex"), { mode: 0o600 });
  renameSync(next, file);
  return code.replace(/(.{4})(?=.)/g, "$1-");
}

/** False when no code was made yet, it was used, or its tries are gone. */
export function hasSetupCode(root: string = process.cwd()): boolean {
  const file = codeFile(root);
  return (
    existsSync(file) &&
    readFileSync(file, "utf8").length < HASH_LENGTH + SETUP_CODE_MAX_TRIES
  );
}

/** Counts the try before it compares, so parallel guesses share one limit. */
export function checkSetupCode(
  code: string,
  root: string = process.cwd(),
): boolean {
  if (!hasSetupCode(root)) {
    return false;
  }
  const file = codeFile(root);
  appendFileSync(file, ".");
  const content = readFileSync(file, "utf8");
  if (content.length > HASH_LENGTH + SETUP_CODE_MAX_TRIES) {
    return false;
  }
  const expected = Buffer.from(content.slice(0, HASH_LENGTH), "hex");
  const actual = hashCode(code);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function endSetupCode(root: string = process.cwd()): void {
  rmSync(codeFile(root), { force: true });
}

import { createHash, randomBytes } from "node:crypto";
import {
  lstatSync,
  mkdirSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { lstat, unlink } from "node:fs/promises";
import path from "node:path";

import { INSTALLER_GRANT_PATTERN } from "./protocol";

export const INSTALLER_GRANT_TTL_MS = 60_000;

function grantDirectory(installDir: string): string {
  return path.join(installDir, ".tmp", "installer-sign-in");
}

function grantFile(
  directory: string,
  origin: string,
  email: string,
  token: string,
): string {
  const digest = createHash("sha256")
    .update(JSON.stringify([origin, email.trim().toLowerCase(), token]))
    .digest("hex");
  return path.join(directory, digest);
}

function isPrivateDirectory(directory: string): boolean {
  const stat = lstatSync(directory);
  return (
    stat.isDirectory() &&
    (process.platform === "win32" ||
      ((stat.mode & 0o077) === 0 && stat.uid === process.getuid?.()))
  );
}

/** The installer and the server share a checkout owned by the local OS user. */
export function issueInstallerGrant(
  installDir: string,
  origin: string,
  email: string,
): string | null {
  const directory = grantDirectory(installDir);
  try {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    if (!isPrivateDirectory(directory)) {
      return null;
    }
    const now = Date.now();
    for (const name of readdirSync(directory)) {
      if (!INSTALLER_GRANT_PATTERN.test(name)) {
        continue;
      }
      const filename = path.join(directory, name);
      try {
        if (lstatSync(filename).mtimeMs <= now - INSTALLER_GRANT_TTL_MS) {
          unlinkSync(filename);
        }
      } catch {
        // A concurrent redemption or issuer may already have removed it.
      }
    }
    const token = randomBytes(32).toString("hex");
    writeFileSync(grantFile(directory, origin, email, token), "", {
      flag: "wx",
      mode: 0o600,
    });
    return token;
  } catch {
    return null;
  }
}

/** Only the process that successfully unlinks the grant may use it. */
export async function claimInstallerGrant(
  installDir: string,
  origin: string,
  email: string,
  token: string,
): Promise<boolean> {
  if (!INSTALLER_GRANT_PATTERN.test(token)) {
    return false;
  }
  const directory = grantDirectory(installDir);
  const filename = grantFile(directory, origin, email, token);
  try {
    if (!isPrivateDirectory(directory)) {
      return false;
    }
    const file = await lstat(filename);
    await unlink(filename);
    return file.isFile() && file.mtimeMs + INSTALLER_GRANT_TTL_MS > Date.now();
  } catch {
    return false;
  }
}

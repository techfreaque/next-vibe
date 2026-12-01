/**
 * Password utility functions
 * Uses @node-rs/argon2 — Rust-based, ships prebuilt binaries for all platforms
 * (Windows/Linux/macOS), no node-gyp compilation needed.
 */

import "server-only";

export async function hashPassword(password: string): Promise<string> {
  // JWT verification also imports the user repository. Load the native
  // password implementation only when a request uses a password.
  const { hash } = await import("@node-rs/argon2");
  return hash(password, {
    algorithm: 2, // Argon2id
    memoryCost: 65_536,
    timeCost: 3,
    parallelism: 4,
  });
}

export async function verifyPassword(
  password: string,
  hashedPassword: string,
): Promise<boolean> {
  const { verify } = await import("@node-rs/argon2");
  try {
    return await verify(hashedPassword, password);
  } catch {
    return false;
  }
}

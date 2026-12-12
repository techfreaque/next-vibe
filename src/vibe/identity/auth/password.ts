/**
 * Password utility functions
 * Uses @node-rs/argon2 — Rust-based, ships prebuilt binaries for all platforms
 * (Windows/Linux/macOS), no node-gyp compilation needed.
 */

import "server-only";

import type { EndpointLogger } from "../../logger/types";

export async function hashPassword(password: string): Promise<string> {
  // JWT verification also imports the user repository. Load the native
  // password implementation only when a request uses a password.
  const { hash } = await import("@node-rs/argon2");
  // The binding defaults to Argon2id.
  return hash(password, {
    memoryCost: 65_536,
    timeCost: 3,
    parallelism: 4,
  });
}

export async function verifyPassword(
  password: string,
  hashedPassword: string,
  logger?: Pick<EndpointLogger, "error">,
): Promise<boolean> {
  const { verify } = await import("@node-rs/argon2");
  try {
    return await verify(hashedPassword, password);
  } catch (error) {
    const sink =
      logger ??
      (await import("../../logger/server")).createEndpointLogger(
        false,
        (await import("../../core/i18n/core/config")).defaultLocale,
      );
    // Only the failure class is safe here. A verifier exception may quote its inputs.
    sink.error("Stored password verification failed", {
      verifier: "argon2",
      errorType: error instanceof Error ? error.name : "VerifierError",
    });
    return false;
  }
}

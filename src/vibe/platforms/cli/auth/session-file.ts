import { promises as fs } from "node:fs";
import { dirname, join } from "node:path";

import { z } from "zod";

import { coreEnv } from "../../../core/env";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { ResponseType } from "../../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../../core/route/response.schema";
import { parseError } from "../../../core/utils/parse-error";
import type { SessionData } from "../../../identity/auth/base-auth-handler";
import type { EndpointLogger } from "../../../logger/types";
import {
  CLI_SESSION_PATH,
  LEGACY_CLI_SESSION_PATH,
} from "../../../working-paths";
import { scopedTranslation as cliScopedTranslation } from "../i18n";

/**
 * Get project root directory
 * This is more reliable than process.cwd() which depends on where the process was started
 */
function getProjectRoot(): string {
  // Try environment variable first (can be set by CLI or MCP config)
  if (coreEnv.PROJECT_ROOT) {
    return coreEnv.PROJECT_ROOT;
  }

  // Fall back to process.cwd() - this will work when MCP server runs from project root
  return process.cwd();
}

function getSessionFilePath(): string {
  return join(getProjectRoot(), CLI_SESSION_PATH);
}

function legacySessionFilePath(): string {
  return join(getProjectRoot(), LEGACY_CLI_SESSION_PATH);
}

function isMissing(error: Error): boolean {
  return "code" in error && error.code === "ENOENT";
}

async function unlinkIfPresent(path: string): Promise<void> {
  try {
    await fs.unlink(path);
  } catch (error) {
    if (!isMissing(parseError(error))) {
      return await Promise.reject(error);
    }
  }
  return undefined;
}

async function sessionFileContent(): Promise<string> {
  try {
    return await fs.readFile(getSessionFilePath(), "utf8");
  } catch (error) {
    if (!isMissing(parseError(error))) {
      return await Promise.reject(error);
    }
    return await fs.readFile(legacySessionFilePath(), "utf8");
  }
}

/**
 * Read and parse the session file without checking expiry.
 * Returns null if the file is missing or malformed.
 * Callers are responsible for deciding whether the session is still valid.
 */
const SessionDataSchema = z.object({
  token: z.string().min(1),
  userId: z.string().min(1),
  leadId: z.string().min(1),
  expiresAt: z.string().min(1),
  createdAt: z.string().default(""),
});

async function readSessionFileRaw(
  logger: EndpointLogger,
): Promise<SessionData | null> {
  try {
    const fileContent = await sessionFileContent();
    const parsed = SessionDataSchema.safeParse(JSON.parse(fileContent));

    if (!parsed.success) {
      logger.debug("[SESSION FILE] Session file malformed, ignoring");
      return null;
    }

    return parsed.data;
  } catch (error) {
    const parsedError = parseError(error);
    if (!isMissing(parsedError)) {
      logger.error(
        `[SESSION FILE] Error reading session file: ${parsedError.message} (path: ${getSessionFilePath()}, projectRoot: ${getProjectRoot()}, cwd: ${process.cwd()})`,
      );
    }
    return null;
  }
}

/**
 * Read the local session
 */
export async function readSessionFile(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<SessionData>> {
  const sessionData = await readSessionFileRaw(logger);

  if (!sessionData) {
    const { t } = cliScopedTranslation.scopedT(locale);
    return fail({
      message: t("vibe.errors.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }

  return success(sessionData);
}

/**
 * Read session token from file even if locally expired.
 * Used when the DB should be the authoritative expiry check.
 * Returns null if the file is missing or malformed.
 */
export async function readSessionToken(
  logger: EndpointLogger,
): Promise<SessionData | null> {
  return readSessionFileRaw(logger);
}

/**
 * Write the local session
 */
export async function writeSessionFile(
  sessionData: SessionData,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  try {
    const sessionPath = getSessionFilePath();

    logger.debug(
      `[SESSION FILE] Writing session file (path: ${sessionPath}, userId: ${sessionData.userId})`,
    );

    // Validate session data
    if (
      !sessionData.token ||
      !sessionData.userId ||
      !sessionData.leadId ||
      !sessionData.expiresAt
    ) {
      const { t } = cliScopedTranslation.scopedT(locale);
      return fail({
        message: t("vibe.errors.invalidData"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const fileContent = JSON.stringify(sessionData, null, 2);
    await fs.mkdir(dirname(sessionPath), { recursive: true, mode: 0o700 });
    const pending = `${sessionPath}.${crypto.randomUUID()}.tmp`;
    try {
      await fs.writeFile(pending, fileContent, {
        encoding: "utf8",
        flag: "wx",
        mode: 0o600,
      });
      await fs.rename(pending, sessionPath);
    } finally {
      await unlinkIfPresent(pending);
    }
    await unlinkIfPresent(legacySessionFilePath());

    logger.debug(
      `[SESSION FILE] Written successfully (path: ${sessionPath}, userId: ${sessionData.userId})`,
    );

    return success();
  } catch (error) {
    const parsedError = parseError(error);

    logger.error(
      `[SESSION FILE] Error writing session file: ${parsedError.message}`,
    );
    const { t } = cliScopedTranslation.scopedT(locale);
    return fail({
      message: t("vibe.errors.writeFailed", { error: parsedError.message }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

/**
 * Delete session file
 */
export async function deleteSessionFile(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  try {
    const sessionPath = getSessionFilePath();

    logger.debug(`[SESSION FILE] Deleting session file (path: ${sessionPath})`);

    await unlinkIfPresent(legacySessionFilePath());
    await unlinkIfPresent(sessionPath);

    logger.debug(`[SESSION FILE] Deleted successfully (path: ${sessionPath})`);
    return success();
  } catch (error) {
    const parsedError = parseError(error);

    logger.error(
      `[SESSION FILE] Error deleting session file: ${parsedError.message}`,
    );
    const { t } = cliScopedTranslation.scopedT(locale);
    return fail({
      message: t("vibe.errors.deleteFailed", { error: parsedError.message }),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

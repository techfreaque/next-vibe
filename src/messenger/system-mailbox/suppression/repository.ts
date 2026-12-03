import "server-only";

import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { SystemMailboxT } from "../i18n";
import { systemMailboxSuppressionRules } from "./db";
import type { SuppressionImportResponseOutput } from "./definition";

export class SystemMailboxSuppressionRepository {
  static async importRules(
    digests: string[],
    logger: EndpointLogger,
    t: SystemMailboxT,
  ): Promise<ResponseType<SuppressionImportResponseOutput>> {
    const rules = [...new Set(digests)].map((digest) => ({ digest }));
    try {
      const added = await db
        .insert(systemMailboxSuppressionRules)
        .values(rules)
        .onConflictDoNothing()
        .returning({ createdAt: systemMailboxSuppressionRules.createdAt });
      return success({ accepted: rules.length, added: added.length });
    } catch {
      // Database errors can include query parameters. Keep import failures generic.
      logger.error("System mailbox suppression import failed");
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

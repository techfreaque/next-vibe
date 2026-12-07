/**
 * Supplier Credit Note Line Remove Repository
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { vendorCreditNoteLines } from "../../../db";
import { VendorCreditStatus } from "../../../enum";
import {
  failWith,
  readNoteState,
  refreshNoteTotals,
  withNoteForWrite,
} from "../../../shared";
import type {
  VendorCreditLineRemoveRequestOutput,
  VendorCreditLineRemoveResponseOutput,
} from "./definition";

export class VendorCreditLineRemoveRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    data: VendorCreditLineRemoveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditLineRemoveResponseOutput>> {
    try {
      return await withNoteForWrite(
        creditNoteId,
        userId,
        logger,
        locale,
        async (tx, note) => {
          if (note.status !== VendorCreditStatus.DRAFT) {
            return failWith(
              locale,
              "errors.notDraft",
              ErrorResponseTypes.CONFLICT,
            );
          }
          const removed = await tx
            .delete(vendorCreditNoteLines)
            .where(
              and(
                eq(vendorCreditNoteLines.id, data.lineId),
                eq(vendorCreditNoteLines.creditNoteId, note.id),
              ),
            )
            .returning({ id: vendorCreditNoteLines.id });
          if (removed.length === 0) {
            return failWith(
              locale,
              "errors.lineNotFound",
              ErrorResponseTypes.NOT_FOUND,
            );
          }
          await refreshNoteTotals(tx, note.id);
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error(
        "Failed to remove supplier credit note line",
        parseError(error),
      );
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

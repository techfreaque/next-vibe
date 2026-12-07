/**
 * Supplier Credit Note Line Add Repository
 * One line on a draft, capped like every other line of the bill.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { VendorCreditStatus } from "../../../enum";
import {
  failWith,
  insertLines,
  readNoteState,
  refreshNoteTotals,
  withNoteForWrite,
} from "../../../shared";
import type {
  VendorCreditLineAddRequestOutput,
  VendorCreditLineAddResponseOutput,
} from "./definition";

export class VendorCreditLineAddRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    data: VendorCreditLineAddRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditLineAddResponseOutput>> {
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
          const lineError = await insertLines(tx, note, [data]);
          if (lineError) {
            // A refused line is never inserted.
            return failWith(
              locale,
              lineError,
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          await refreshNoteTotals(tx, note.id);
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error(
        "Failed to add supplier credit note line",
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

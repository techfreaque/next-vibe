/**
 * Supplier Credit Note Update Repository
 * Header fields of a draft; amounts change only through lines.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { vendorCreditNotes } from "../../db";
import { VendorCreditStatus } from "../../enum";
import { failWith, readNoteState, withNoteForWrite } from "../../shared";
import type {
  VendorCreditUpdateRequestOutput,
  VendorCreditUpdateResponseOutput,
} from "./definition";

export class VendorCreditUpdateRepository {
  static async run(
    creditNoteId: string,
    userId: string,
    data: VendorCreditUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditUpdateResponseOutput>> {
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
          await tx
            .update(vendorCreditNotes)
            .set({
              creditNoteNumber: data.creditNoteNumber ?? note.creditNoteNumber,
              issueDate: data.issueDate ?? note.issueDate,
              supplierVatNumber:
                data.supplierVatNumber === undefined
                  ? note.supplierVatNumber
                  : data.supplierVatNumber || null,
              reason:
                data.reason === undefined ? note.reason : data.reason || null,
              updatedAt: new Date(),
            })
            .where(eq(vendorCreditNotes.id, note.id));
          return success({ note: await readNoteState(tx, note.id) });
        },
      );
    } catch (error) {
      logger.error("Failed to update supplier credit note", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

import "server-only";

import { eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { CompanyAuthRepository } from "@/companies/repository";

import { filingHistoryColumns, statutoryFilings } from "../db";
import { scopedTranslation } from "../i18n";
import { filingEntry } from "../shared/entry";
import type { FilingRecord } from "./definition";

export class FilingRepository {
  static async get(
    filingId: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FilingRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.missing"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (user.isPublic) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const [filing] = await db
        .select(filingHistoryColumns)
        .from(statutoryFilings)
        .where(eq(statutoryFilings.id, filingId))
        .limit(1);
      if (!filing) {
        return missing;
      }
      const auth = await CompanyAuthRepository.requireMember(
        user.id,
        filing.companyId,
        null,
        logger,
        locale,
      );
      if (!auth.success) {
        // A stranger learns nothing about the filing, not even that it exists.
        return missing;
      }
      const people = [
        filing.createdBy,
        filing.downloadedBy,
        filing.resolvedBy,
      ].filter((id) => id !== null);
      const [[successor], names] = await Promise.all([
        db
          .select({ id: statutoryFilings.id })
          .from(statutoryFilings)
          .where(eq(statutoryFilings.previousId, filing.id))
          .limit(1),
        db
          .select({ id: users.id, name: users.publicName })
          .from(users)
          .where(inArray(users.id, people)),
      ]);
      const nameOf = (id: string | null): string | null =>
        names.find((person) => person.id === id)?.name ?? null;
      return success({
        ...filingEntry(filing, successor?.id ?? null, locale),
        canOperate: canWriteJournal(auth.data.role),
        createdByName: nameOf(filing.createdBy),
        downloadedByName: nameOf(filing.downloadedBy),
        resolvedByName: nameOf(filing.resolvedBy),
      });
    } catch (error) {
      logger.error("Statutory filing could not be read", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

import "server-only";

import { and, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import {
  isValidBic,
  isValidIban,
  normalizeBic,
  normalizeIban,
  sanitizeSepaId,
} from "@/payment/bill/payment-batch/sepa-pain001";

import { sepaMandates } from "../db";
import { MandateAction, MandateStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  effectiveMandateStatus,
  loadDirectDebitContext,
  loadMandates,
  todayIso,
} from "../shared/load";
import { notAvailableReason } from "../shared/not-available";
import type { MandateRequest, MandateResponse } from "./definition";

function invalid(message: TranslatedKeyType): ErrorResponseType {
  return fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });
}

export class DirectDebitMandateRepository {
  static async save(
    data: MandateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MandateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const context = await loadDirectDebitContext(db, data.companyId);
      if (!context) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (!context.profile.available) {
        return invalid(notAvailableReason(context.profile, locale));
      }
      const today = todayIso();

      let mandateId = data.mandateId ?? null;
      const existing = mandateId
        ? (
            await db
              .select()
              .from(sepaMandates)
              .where(
                and(
                  eq(sepaMandates.id, mandateId),
                  eq(sepaMandates.companyId, data.companyId),
                ),
              )
              .limit(1)
          )[0]
        : undefined;
      if (mandateId && !existing) {
        return fail({
          message: t("mandate.errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (data.action === MandateAction.REVOKE) {
        if (!existing) {
          return invalid(t("mandate.errors.pickMandate"));
        }
        if (existing.status !== MandateStatus.ACTIVE) {
          return fail({
            message: t("mandate.errors.notActive"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        await db
          .update(sepaMandates)
          .set({
            status: MandateStatus.REVOKED,
            revokedAt: new Date(),
            revokeReason: data.revokeReason?.trim() || null,
            updatedAt: new Date(),
          })
          .where(eq(sepaMandates.id, existing.id));
      } else {
        const partnerId = existing?.partnerId ?? data.partnerId;
        if (!partnerId) {
          return invalid(t("mandate.errors.pickCustomer"));
        }
        const [partner] = await db
          .select({
            id: contactPartners.id,
            name: contactPartners.name,
            code: contactPartners.code,
            iban: contactPartners.iban,
            bic: contactPartners.bic,
          })
          .from(contactPartners)
          .where(
            and(
              eq(contactPartners.id, partnerId),
              eq(contactPartners.companyId, data.companyId),
            ),
          )
          .limit(1);
        if (!partner) {
          return fail({
            message: t("mandate.errors.customerNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (existing && existing.status !== MandateStatus.ACTIVE) {
          return fail({
            message: t("mandate.errors.notActive"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        const rawIban = data.iban?.trim() || existing?.iban || partner.iban;
        if (!rawIban || !isValidIban(rawIban)) {
          return invalid(t("mandate.errors.badIban"));
        }
        const iban = normalizeIban(rawIban);
        const bic = normalizeBic(data.bic ?? existing?.bic ?? partner.bic);
        if (bic && !isValidBic(bic)) {
          return invalid(t("mandate.errors.badBic"));
        }
        const signedOn = data.signedOn ?? existing?.signedOn ?? today;
        if (signedOn > today) {
          return invalid(t("mandate.errors.signedInFuture"));
        }
        const debtorName =
          data.debtorName?.trim() || existing?.debtorName || partner.name;
        const reference = sanitizeSepaId(
          data.reference?.trim() ||
            existing?.reference ||
            `M-${partner.code ?? partner.id.slice(0, 8)}-${signedOn.replaceAll("-", "")}`,
          35,
          "MANDATE",
        );
        const [clash] = await db
          .select({ id: sepaMandates.id })
          .from(sepaMandates)
          .where(
            and(
              eq(sepaMandates.companyId, data.companyId),
              eq(sepaMandates.reference, reference),
              existing ? sql`${sepaMandates.id} <> ${existing.id}` : sql`true`,
            ),
          )
          .limit(1);
        if (clash) {
          return fail({
            message: t("mandate.errors.referenceTaken", { reference }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (existing) {
          await db
            .update(sepaMandates)
            .set({
              reference,
              signedOn,
              iban,
              bic,
              debtorName,
              note:
                data.note === undefined
                  ? existing.note
                  : data.note.trim() || null,
              updatedAt: new Date(),
            })
            .where(eq(sepaMandates.id, existing.id));
        } else {
          const created = await db.transaction(async (tx) => {
            const [active] = await tx
              .select({
                id: sepaMandates.id,
                status: sepaMandates.status,
                signedOn: sepaMandates.signedOn,
                lastCollectionOn: sepaMandates.lastCollectionOn,
              })
              .from(sepaMandates)
              .where(
                and(
                  eq(sepaMandates.partnerId, partner.id),
                  eq(sepaMandates.scheme, data.scheme),
                  eq(sepaMandates.status, MandateStatus.ACTIVE),
                ),
              )
              .for("update")
              .limit(1);
            if (active) {
              if (
                effectiveMandateStatus(active, today, context.profile) ===
                MandateStatus.ACTIVE
              ) {
                return null;
              }
              // A lapsed mandate makes room for the new signature.
              await tx
                .update(sepaMandates)
                .set({ status: MandateStatus.EXPIRED, updatedAt: new Date() })
                .where(eq(sepaMandates.id, active.id));
            }
            const [row] = await tx
              .insert(sepaMandates)
              .values({
                companyId: data.companyId,
                partnerId: partner.id,
                reference,
                scheme: data.scheme,
                signedOn,
                debtorName,
                iban,
                bic,
                status: MandateStatus.ACTIVE,
                note: data.note?.trim() || null,
                createdByUserId: userId,
              })
              .returning({ id: sepaMandates.id });
            return row ?? null;
          });
          if (!created) {
            return fail({
              message: t("mandate.errors.alreadyActive"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          mandateId = created.id;
        }
      }

      const [mandate] = mandateId
        ? await loadMandates(
            db,
            data.companyId,
            today,
            context.profile,
            mandateId,
          )
        : [];
      if (!mandate) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ mandate });
    } catch (error) {
      logger.error("Failed to save a SEPA mandate", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

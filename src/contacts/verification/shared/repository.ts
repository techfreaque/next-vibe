/**
 * Contact verification: shared server-side logic for the check, list and
 * recheck endpoints. Runs the country-profile checks for a contact, saves
 * every result that reached a register, and renders rows as DTOs.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";

import { type ContactPartner, contactPartners } from "../../db";
import {
  type ContactPartnerVerificationRow,
  contactPartnerVerifications,
} from "../db";
import { type VerificationCheckKindValue, VerificationStatus } from "../enum";
import { liveRegisterTransport, memoizedTransport } from "../providers/http";
import type { HttpTransport } from "../providers/types";
import { isStaleVerification, partnerVerificationCountry } from "./profile";
import { type PartnerCheckResult, runPartnerChecks } from "./runner";
import {
  type VerificationDetails,
  verificationDetailsSchema,
  type VerificationResultDto,
} from "./schema";

type DbClient = Pick<typeof db, "select" | "insert">;

export type VerifiablePartner = Pick<
  ContactPartner,
  | "id"
  | "name"
  | "country"
  | "vatNumber"
  | "taxId"
  | "registrationNumber"
  | "iban"
  | "postalCode"
>;

export const verifiablePartnerColumns = {
  id: contactPartners.id,
  name: contactPartners.name,
  country: contactPartners.country,
  vatNumber: contactPartners.vatNumber,
  taxId: contactPartners.taxId,
  registrationNumber: contactPartners.registrationNumber,
  iban: contactPartners.iban,
  postalCode: contactPartners.postalCode,
};

export function parseVerificationDetails(
  value: ContactPartnerVerificationRow["details"],
): VerificationDetails {
  const parsed = verificationDetailsSchema.safeParse(value);
  return parsed.success ? parsed.data : {};
}

export function verificationRowToDto(
  row: ContactPartnerVerificationRow,
  partner: Pick<VerifiablePartner, "name" | "country" | "vatNumber">,
  now: Date,
): VerificationResultDto {
  return {
    id: row.id,
    partnerId: row.partnerId,
    partnerName: partner.name,
    country: partnerVerificationCountry(partner.country, partner.vatNumber),
    checkKind: row.checkKind,
    provider: row.provider,
    status: row.status,
    subject: row.subject,
    checkedAt: row.checkedAt.toISOString(),
    sourceDate: row.sourceDate,
    stale: isStaleVerification(row.checkedAt, now),
    details: parseVerificationDetails(row.details),
  };
}

function logOutcome(
  logger: EndpointLogger,
  partnerId: string,
  result: PartnerCheckResult,
): void {
  if (result.outcome.status !== VerificationStatus.UNAVAILABLE) {
    return;
  }
  const context = {
    partnerId,
    provider: result.provider,
    checkKind: result.kind,
    errorCode: result.outcome.details.errorCode ?? null,
  };
  if (result.outcome.unexpectedResponse) {
    logger.error(
      "Contact verification: register answer does not match its documented contract",
      {
        ...context,
        operation: result.outcome.unexpectedResponseOperation ?? null,
      },
    );
  } else {
    logger.warn(
      "Contact verification: public register did not answer",
      context,
    );
  }
}

/**
 * Runs and saves the checks for one contact. Checks without a source are
 * returned (so the user sees why) but not saved.
 */
export async function verifyPartner(input: {
  client: DbClient;
  companyId: string;
  partner: VerifiablePartner;
  companyVatNumber: string | null;
  kinds: readonly (typeof VerificationCheckKindValue)[] | null;
  userId: string;
  logger: EndpointLogger;
  transport?: HttpTransport;
  now?: Date;
}): Promise<VerificationResultDto[]> {
  const now = input.now ?? new Date();
  const results = await runPartnerChecks({
    partner: input.partner,
    company: { vatNumber: input.companyVatNumber },
    kinds: input.kinds,
    transport: memoizedTransport(input.transport ?? liveRegisterTransport),
    now,
  });

  const dtos: VerificationResultDto[] = [];
  for (const result of results) {
    logOutcome(input.logger, input.partner.id, result);
    const { outcome } = result;
    if (!result.ran) {
      dtos.push({
        id: null,
        partnerId: input.partner.id,
        partnerName: input.partner.name,
        country: partnerVerificationCountry(
          input.partner.country,
          input.partner.vatNumber,
        ),
        checkKind: result.kind,
        provider: result.provider,
        status: outcome.status,
        subject: outcome.subject,
        checkedAt: now.toISOString(),
        sourceDate: outcome.sourceDate,
        stale: false,
        details: outcome.details,
      });
      continue;
    }
    const [row] = await input.client
      .insert(contactPartnerVerifications)
      .values({
        companyId: input.companyId,
        partnerId: input.partner.id,
        checkKind: result.kind,
        provider: result.provider,
        status: outcome.status,
        subject: outcome.subject,
        sourceDate: outcome.sourceDate,
        details: outcome.details,
        checkedAt: now,
        checkedByUserId: input.userId,
      })
      .returning();
    if (row) {
      dtos.push(verificationRowToDto(row, input.partner, now));
    }
  }
  return dtos;
}

/** The company's own VAT id (sent to VIES as requester) and active state. */
export async function loadVerifyingCompany(
  client: Pick<typeof db, "select">,
  companyId: string,
): Promise<{ id: string; vatNumber: string | null } | null> {
  const [company] = await client
    .select({ id: companies.id, vatNumber: companies.vatNumber })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  return company ?? null;
}

export async function loadVerifiablePartner(
  client: Pick<typeof db, "select">,
  companyId: string,
  partnerId: string,
): Promise<VerifiablePartner | null> {
  const [partner] = await client
    .select(verifiablePartnerColumns)
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    );
  return partner ?? null;
}

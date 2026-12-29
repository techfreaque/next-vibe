import "server-only";

import { and, eq, inArray, isNull } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { CompanyMemberRole } from "@/companies/enum";
import { paymentInvoices } from "@/payment/db";
import { InvoiceCreateRepository } from "@/payment/invoice/create/repository";
import { defaultTaxRate } from "@/projects/project/[projectId]/invoice/repository";

import { contractDocuments, contractMilestones } from "../../../db";
import {
  ContractDocumentType,
  ContractKind,
  ContractStatus,
  MilestoneAction,
  MilestoneStatus,
} from "../../../enum";
import { contractAccess, contractFail } from "../../../shared/server";
import type {
  MilestoneActionRequest,
  MilestoneActionResponse,
} from "./definition";

export class MilestoneActionRepository {
  static async act(
    contractId: string,
    milestoneId: string,
    data: MilestoneActionRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MilestoneActionResponse>> {
    try {
      const access = await contractAccess(
        contractId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { contract } = access.data;
      const [milestone] = await db
        .select()
        .from(contractMilestones)
        .where(
          and(
            eq(contractMilestones.id, milestoneId),
            eq(contractMilestones.contractId, contractId),
          ),
        )
        .limit(1);
      if (!milestone) {
        return contractFail(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const now = new Date();
      const note = data.note ?? milestone.note;

      if (data.action === MilestoneAction.INVOICE) {
        if (contract.kind !== ContractKind.CUSTOMER) {
          return contractFail(
            locale,
            "errors.vendorMilestoneBill",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        if (contract.status !== ContractStatus.ACTIVE) {
          return contractFail(
            locale,
            "errors.invoiceNeedsActive",
            ErrorResponseTypes.CONFLICT,
          );
        }
        if (!milestone.amount || Number(milestone.amount) <= 0) {
          return contractFail(
            locale,
            "errors.milestoneNeedsAmount",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        const currency = z.enum(CurrenciesArr).safeParse(contract.currency);
        if (!currency.success) {
          return contractFail(
            locale,
            "errors.currencyNotInvoiceable",
            ErrorResponseTypes.VALIDATION_ERROR,
          );
        }
        // Claim the milestone first, so two clicks never bill it twice.
        const claimed = await db
          .update(contractMilestones)
          .set({ status: MilestoneStatus.INVOICED, updatedAt: now })
          .where(
            and(
              eq(contractMilestones.id, milestoneId),
              inArray(contractMilestones.status, [
                MilestoneStatus.OPEN,
                MilestoneStatus.DONE,
              ]),
              isNull(contractMilestones.documentId),
            ),
          )
          .returning({ id: contractMilestones.id });
        if (claimed.length === 0) {
          return contractFail(
            locale,
            "errors.milestoneNotOpen",
            ErrorResponseTypes.CONFLICT,
          );
        }
        const created = await InvoiceCreateRepository.createInvoice(
          userId,
          {
            companyId: contract.companyId,
            partnerId: contract.partnerId,
            currency: currency.data,
            notes: `${contract.contractNumber} · ${contract.title}`,
            lineItems: [
              {
                description:
                  `${contract.contractNumber}: ${milestone.title}`.slice(
                    0,
                    500,
                  ),
                quantity: 1,
                unitPrice: Number(milestone.amount),
                taxRate:
                  data.taxRate ?? (await defaultTaxRate(contract.companyId)),
              },
            ],
          },
          logger,
          locale,
        );
        if (!created.success) {
          await db
            .update(contractMilestones)
            .set({ status: milestone.status, updatedAt: new Date() })
            .where(eq(contractMilestones.id, milestoneId));
          return created;
        }
        const invoiceId = created.data.invoice.id;
        await db.transaction(async (tx) => {
          await tx
            .update(contractMilestones)
            .set({
              documentId: invoiceId,
              completedAt: milestone.completedAt ?? now,
              completedByUserId: milestone.completedByUserId ?? userId,
              note,
              updatedAt: now,
            })
            .where(eq(contractMilestones.id, milestoneId));
          await tx
            .insert(contractDocuments)
            .values({
              contractId,
              companyId: contract.companyId,
              documentType: ContractDocumentType.INVOICE,
              documentId: invoiceId,
              linkedByUserId: userId,
            })
            .onConflictDoNothing();
        });
        const [invoice] = await db
          .select({ number: paymentInvoices.invoiceNumber })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, invoiceId))
          .limit(1);
        logger.info("Contract milestone invoiced", {
          contractId,
          milestoneId,
          invoiceId,
        });
        return success({
          status: MilestoneStatus.INVOICED,
          invoiceId,
          invoiceNumber: invoice?.number ?? null,
        });
      }

      let next: (typeof MilestoneStatus)[keyof typeof MilestoneStatus];
      switch (data.action) {
        case MilestoneAction.COMPLETE:
          if (milestone.status !== MilestoneStatus.OPEN) {
            return contractFail(
              locale,
              "errors.milestoneNotOpen",
              ErrorResponseTypes.CONFLICT,
            );
          }
          next = MilestoneStatus.DONE;
          break;
        case MilestoneAction.CANCEL:
          if (milestone.status === MilestoneStatus.INVOICED) {
            return contractFail(
              locale,
              "errors.milestoneInvoiced",
              ErrorResponseTypes.CONFLICT,
            );
          }
          next = MilestoneStatus.CANCELLED;
          break;
        default:
          if (milestone.status === MilestoneStatus.INVOICED) {
            return contractFail(
              locale,
              "errors.milestoneInvoiced",
              ErrorResponseTypes.CONFLICT,
            );
          }
          next = MilestoneStatus.OPEN;
      }
      await db
        .update(contractMilestones)
        .set({
          status: next,
          completedAt: next === MilestoneStatus.DONE ? now : null,
          completedByUserId: next === MilestoneStatus.DONE ? userId : null,
          note,
          updatedAt: now,
        })
        .where(eq(contractMilestones.id, milestoneId));
      return success({ status: next, invoiceId: null, invoiceNumber: null });
    } catch (error) {
      logger.error("Failed to update contract milestone", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

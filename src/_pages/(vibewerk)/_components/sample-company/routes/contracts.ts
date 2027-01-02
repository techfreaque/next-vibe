import get from "@/contracts/[contractId]/definition";
import changeStatus from "@/contracts/[contractId]/status/definition";
import {
  ContractAction,
  ContractKind,
  ContractStatus,
  ExpiryState,
} from "@/contracts/enum";
import list from "@/contracts/list/definition";

import { PHONE_CONTRACT_ID } from "../../samples/app-samples";
import type { SampleCompany } from "../company";
import { found, ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";

const NOTICE_DAYS = 90;
const REMINDER_DAYS = 30;
const YEAR = 12;

/** What the visitor cancelled: until when it still runs, and why. */
const cancelled = new WeakMap<
  SampleCompany,
  Map<string, { until: string; reason: string }>
>();

export const contractAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const contracts = records.contracts.contracts.filter(
      (row) =>
        found(data.search, row.title, row.partnerName, row.contractNumber) &&
        (!data.kind || row.kind === data.kind) &&
        (!data.status || row.status === data.status) &&
        !data.needsAction,
    );
    const { CUSTOMER, VENDOR } = ContractKind;
    const all = records.contracts.contracts;
    return {
      ...records.contracts,
      active: all.filter(({ status }) => status === ContractStatus.ACTIVE)
        .length,
      kindCounts: {
        customer: all.filter(({ kind }) => kind === CUSTOMER).length,
        vendor: all.filter(({ kind }) => kind === VENDOR).length,
      },
      contracts,
    };
  }),

  sampleAnswer(changeStatus.POST, (company, { data, urlPathParams }) => {
    const { contracts } = company.records;
    const contract = contracts.contracts.find(
      ({ id, status }) =>
        id === urlPathParams.contractId && status === ContractStatus.ACTIVE,
    );
    if (!contract) {
      return undefined;
    }
    const until = data.effectiveDate ?? contract.endDate;
    if (data.action !== ContractAction.TERMINATE || !data.note || !until) {
      return ONLY_IN_PROGRAM;
    }
    const notes =
      cancelled.get(company) ??
      new Map<string, { until: string; reason: string }>();
    cancelled.set(
      company,
      notes.set(contract.id, { until, reason: data.note }),
    );
    company.change({
      contracts: {
        ...contracts,
        contracts: contracts.contracts.map((row) =>
          row === contract
            ? {
                ...contract,
                status: ContractStatus.TERMINATED,
                expiry: ExpiryState.ENDED,
              }
            : row,
        ),
      },
    });
    if (contract.id === PHONE_CONTRACT_ID) {
      company.finish("cancel");
    }
    return {
      contractNumber: contract.contractNumber,
      title: contract.title,
      status: ContractStatus.TERMINATED,
      endDate: contract.endDate,
      version: contract.version,
    };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const { records, companyId, t } = company;
      const contract = records.contracts.contracts.find(
        ({ id }) => id === urlPathParams.contractId,
      );
      if (!contract) {
        return undefined;
      }
      const monthly = Number(contract.monthlyAmount);
      const end = cancelled.get(company)?.get(contract.id);
      return {
        contract: {
          ...contract,
          companyId,
          noticeDays: NOTICE_DAYS,
          reminderDays: REMINDER_DAYS,
          renewalMonths: YEAR,
          priceTolerancePercent: "0.00",
          terms: null,
          owner: t("names.lang"),
          signedAt: `${contract.startDate}T09:00:00.000Z`,
          signedBy: t("names.weidner"),
          terminatedAt: end ? `${end.until}T00:00:00.000Z` : null,
          terminationReason: end?.reason ?? null,
        },
        prices: [
          {
            id: `${contract.id.slice(0, -5)}5${contract.id.slice(-4)}`,
            productId: null,
            description: contract.title,
            unit: t("units.month"),
            unitPrice: monthly.toFixed(2),
          },
        ],
        milestones: [],
        documents: [],
        profitability: {
          currency: contract.currency,
          revenue: 0,
          billCost: 0,
          labourCost: 0,
          totalCost: 0,
          margin: 0,
          marginRate: null,
          remainingValue: null,
          unconvertedDocuments: 0,
          labourHoursWithoutCost: 0,
        },
        priceIssues: [],
        revisions: [],
        canManage: false,
        canSign: false,
      };
    }),
  ),
];

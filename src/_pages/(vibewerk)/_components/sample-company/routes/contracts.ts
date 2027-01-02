import get from "@/contracts/[contractId]/definition";
import list from "@/contracts/list/definition";

import { found, sampleAnswer, toLookAt } from "./answer";

const NOTICE_DAYS = 90;
const REMINDER_DAYS = 30;
const YEAR = 12;

export const contractAnswers = [
  sampleAnswer(list.GET, ({ records }, { data }) => {
    const contracts = records.contracts.contracts.filter(
      (row) =>
        found(data.search, row.title, row.partnerName, row.contractNumber) &&
        (!data.kind || row.kind === data.kind) &&
        (!data.status || row.status === data.status) &&
        !data.needsAction,
    );
    return { ...records.contracts, contracts };
  }),

  toLookAt(
    sampleAnswer(get.GET, ({ records, companyId, t }, { urlPathParams }) => {
      const contract = records.contracts.contracts.find(
        ({ id }) => id === urlPathParams.contractId,
      );
      if (!contract) {
        return undefined;
      }
      const monthly = Number(contract.monthlyAmount);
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
          terminatedAt: null,
          terminationReason: null,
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

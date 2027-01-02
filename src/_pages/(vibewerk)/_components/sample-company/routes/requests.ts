import { CrmActivityKind } from "@/crm/enum";
import get from "@/crm/opportunity/[opportunityId]/get/definition";
import list from "@/crm/opportunity/list/definition";

import { sampleCalendar } from "../../samples/calendar";
import { found, sampleAnswer, toLookAt } from "./answer";

/** Days ago that somebody asked. */
const ASKED = -12;

export const requestAnswers = [
  sampleAnswer(list.GET, ({ records: { crm } }, { data }) => {
    const opportunities = crm.opportunities.filter(
      (row) =>
        found(data.search, row.title, row.customer, row.ownerName) &&
        (!data.status || row.status === data.status) &&
        (!data.stageId || row.stageId === data.stageId),
    );
    return { ...crm, total: opportunities.length, opportunities };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const { crm, contacts, quotes } = company.records;
      const request = crm.opportunities.find(
        ({ id }) => id === urlPathParams.opportunityId,
      );
      if (!request) {
        return undefined;
      }
      const partner = contacts.partners.find(
        ({ id }) => id === request.partnerId,
      );
      const quote = quotes?.estimates.find(
        ({ id }) => id === request.estimateId,
      );
      return {
        id: request.id,
        companyId: company.companyId,
        title: request.title,
        status: request.status,
        stageId: request.stageId,
        stageName: request.stageName,
        customer: request.customer,
        partnerId: request.partnerId,
        contactName: null,
        companyName: request.customer,
        email: partner?.email ?? null,
        phone: null,
        expectedRevenue: request.expectedRevenue,
        weightedRevenue: request.weightedRevenue,
        currency: request.currency,
        probability: request.probability,
        expectedCloseDate: request.expectedCloseDate,
        ownerUserId: request.ownerUserId,
        ownerName: request.ownerName,
        source: null,
        tags: [],
        description: null,
        lostReason: null,
        wonAt: null,
        lostAt: null,
        createdAt: `${sampleCalendar().day(ASKED)}T09:20:00.000Z`,
        canWrite: false,
        estimate: quote
          ? {
              id: quote.id,
              estimateNumber: quote.estimateNumber,
              status: quote.status,
              total: quote.total,
              currency: quote.currency,
            }
          : null,
        stages: crm.stages.map(({ id, name, probability, isWonStage }) => ({
          id,
          name,
          probability,
          isWonStage,
        })),
        supportTickets: [],
        activities: [
          {
            id: `${request.id.slice(0, -5)}8${request.id.slice(-4)}`,
            kind: CrmActivityKind.CALL,
            summary: company.t("call"),
            note: null,
            dueDate: request.nextActivityDate,
            assignedName: request.ownerName,
            doneAt: null,
            overdue: false,
          },
        ],
      };
    }),
  ),
];

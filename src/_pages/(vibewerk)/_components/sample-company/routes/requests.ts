import members from "@/companies/[companyId]/members/list/definition";
import { CompanyMemberRole } from "@/companies/enum";
import record from "@/crm/activity/create/definition";
import { CrmActivityKind } from "@/crm/enum";
import get from "@/crm/opportunity/[opportunityId]/get/definition";
import list, {
  type CrmPipelineResponseOutput,
} from "@/crm/opportunity/list/definition";

import { CALLED_REQUEST_ID, noon } from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import type { SampleCompany } from "../company";
import { found, ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";
import { newId } from "./tasks";

type Opportunity = CrmPipelineResponseOutput["opportunities"][number];
type Activity = (typeof get.GET.types.ResponseOutput)["activities"][number];
/** What happened with each request, and what comes next, newest first. */
const activities = new WeakMap<SampleCompany, Map<string, Activity[]>>();

/** Days ago that somebody asked. */
const ASKED = -12;

export function plannedCallId({ id }: Pick<Opportunity, "id">): string {
  return `${id.slice(0, -5)}8${id.slice(-4)}`;
}

function activitiesOf(
  company: SampleCompany,
  request: Opportunity,
): Activity[] {
  return (
    activities.get(company)?.get(request.id) ?? [
      {
        id: plannedCallId(request),
        kind: CrmActivityKind.CALL,
        summary: company.t("call"),
        note: null,
        dueDate: request.nextActivityDate,
        assignedName: request.ownerName,
        doneAt: null,
        overdue: false,
      },
    ]
  );
}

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

  /** Who can take over a call: everybody with a login of their own. */
  sampleAnswer(members.GET, ({ records, companyId }) => {
    const people = records.employees.employees.filter(
      ({ hasLogin }) => hasLogin,
    );
    return {
      total: people.length,
      pageSizeApplied: people.length,
      members: people.map(({ id, name, workEmail, startDate }) => ({
        id,
        companyId,
        userId: id,
        email: workEmail,
        name,
        role: CompanyMemberRole.MEMBER,
        isActive: true,
        joinedAt: noon(startDate ?? sampleCalendar().yearsAgo(1, "01-02")),
      })),
    };
  }),

  /** Somebody called, wrote down what was said, and when to call again. */
  sampleAnswer(record.POST, (company, { data }) => {
    const { crm } = company.records;
    const request = crm.opportunities.find(
      ({ id }) => id === data.opportunityId,
    );
    if (!request) {
      return undefined;
    }
    if (!data.completedCallNote) {
      return ONLY_IN_PROGRAM;
    }
    const before = activitiesOf(company, request);
    const waits = before.find(({ id }) => id === data.completedActivityId);
    const done: Activity = {
      ...(waits ?? {
        id: newId(),
        kind: CrmActivityKind.CALL,
        summary: data.summary,
        dueDate: null,
        assignedName: request.ownerName,
        overdue: false,
      }),
      note: data.completedCallNote,
      doneAt: new Date().toISOString(),
    };
    const dueDate = data.dueDate?.toISOString().slice(0, 10) ?? null;
    const next: Activity | undefined = dueDate
      ? {
          id: newId(),
          kind: CrmActivityKind.CALL,
          summary: data.summary,
          note: data.note ?? null,
          dueDate,
          assignedName: request.ownerName,
          doneAt: null,
          overdue: false,
        }
      : undefined;
    const all = [
      ...(next ? [next] : []),
      done,
      ...before.filter((activity) => activity !== waits),
    ];
    const own = activities.get(company) ?? new Map<string, Activity[]>();
    activities.set(company, own.set(request.id, all));
    company.change({
      crm: {
        ...crm,
        opportunities: crm.opportunities.map((row) =>
          row === request
            ? {
                ...request,
                nextActivityDate:
                  all
                    .filter(({ doneAt }) => !doneAt)
                    .flatMap((activity) => activity.dueDate ?? [])
                    .toSorted()[0] ?? null,
              }
            : row,
        ),
      },
    });
    if (request.id === CALLED_REQUEST_ID) {
      company.finish("nextCall");
    }
    const shown = next ?? done;
    return {
      activity: {
        id: shown.id,
        opportunityId: request.id,
        kind: shown.kind,
        summary: shown.summary,
        dueDate: shown.dueDate,
        assignedUserId: request.ownerUserId,
        doneAt: shown.doneAt,
      },
      recordedCall: true,
    };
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
        contactName:
          contacts.partners.find(({ parentId }) => parentId === partner?.id)
            ?.name ?? null,
        companyName: request.customer,
        email: partner?.email ?? null,
        phone: partner?.phone ?? null,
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
        activities: activitiesOf(company, request),
      };
    }),
  ),
];

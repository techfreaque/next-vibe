import { TimeOffRequestScope, TimeOffRequestStatus } from "@/hr/enum";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import refuse from "@/hr/time-off/request/[requestId]/refuse/definition";
import list, {
  type TimeOffRequestListResponseOutput,
} from "@/hr/time-off/request/list/definition";

import type { SampleCompany } from "../company";
import { found, sampleAnswer } from "./answer";

type TimeOffRequest = TimeOffRequestListResponseOutput["requests"][number];

function waits({ status }: TimeOffRequest): boolean {
  return status === TimeOffRequestStatus.SUBMITTED;
}

/** Says yes or no to what somebody asked for. */
function decide(
  company: SampleCompany,
  requestId: string,
  status: TimeOffRequest["status"],
  decisionNote: string | undefined,
): typeof approve.POST.types.ResponseOutput | undefined {
  const { timeOff } = company.records;
  const asked = timeOff?.requests.find(({ id }) => id === requestId);
  if (!timeOff || asked?.status !== TimeOffRequestStatus.SUBMITTED) {
    return undefined;
  }
  const request = { ...asked, status, decisionNote: decisionNote || null };
  company.change({
    timeOff: {
      ...timeOff,
      requests: timeOff.requests.map((row) =>
        row.id === requestId ? request : row,
      ),
    },
  });
  return { request: { ...request, companyId: company.companyId } };
}

export const timeOffAnswers = [
  sampleAnswer(list.GET, ({ records: { timeOff } }, { data }) => {
    const requests = (timeOff?.requests ?? [])
      .filter(
        (request) =>
          found(data.search, request.employeeName, request.typeName) &&
          (!data.requestId || request.id === data.requestId) &&
          (!data.employeeId || request.employeeId === data.employeeId) &&
          (!data.status || request.status === data.status) &&
          (data.scope !== TimeOffRequestScope.TO_APPROVE || waits(request)),
      )
      .map((request) => ({ ...request, canDecide: waits(request) }));
    return timeOff && { ...timeOff, total: requests.length, requests };
  }),

  sampleAnswer(approve.POST, (company, { data, urlPathParams }) => {
    const decided = decide(
      company,
      urlPathParams.requestId,
      TimeOffRequestStatus.APPROVED,
      data.decisionNote,
    );
    if (decided) {
      company.finish("leave");
    }
    return decided;
  }),

  sampleAnswer(refuse.POST, (company, { data, urlPathParams }) =>
    decide(
      company,
      urlPathParams.requestId,
      TimeOffRequestStatus.REFUSED,
      data.decisionNote,
    ),
  ),
];

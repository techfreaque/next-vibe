import {
  TimeOffRequestScope,
  TimeOffRequestStatus,
  TimeOffUnit,
} from "@/hr/enum";
import { scopedTranslation } from "@/hr/i18n";
import { formatAmount } from "@/hr/shared/format";
import balance, {
  type TimeOffBalanceResponseOutput,
} from "@/hr/time-off/balance/definition";
import approve from "@/hr/time-off/request/[requestId]/approve/definition";
import refuse from "@/hr/time-off/request/[requestId]/refuse/definition";
import list, {
  type TimeOffRequestListResponseOutput,
} from "@/hr/time-off/request/list/definition";

import { sumOf } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, sampleAnswer } from "./answer";

type TimeOffRequest = TimeOffRequestListResponseOutput["requests"][number];

/** Days of holiday everybody has in a year. */
const HOLIDAY = 28;
const HOLIDAY_TYPE_ID = "00000000-0000-4000-8000-000000001901";

function waits({ status }: TimeOffRequest): boolean {
  return status === TimeOffRequestStatus.SUBMITTED;
}

/** What is left of the holiday of a year, after all that was asked for. */
export function balancesOf(
  { records, locale, t }: SampleCompany,
  year: number,
  employeeId?: string,
): TimeOffBalanceResponseOutput["balances"] {
  const { t: words } = scopedTranslation.scopedT(locale);
  const typeName = t("timeOff.holiday");
  const unit = TimeOffUnit.DAYS;
  return records.employees.employees
    .filter(({ id }) => !employeeId || id === employeeId)
    .map(({ id, name }) => {
      const days = (status: TimeOffRequest["status"]): number =>
        sumOf(
          (records.timeOff?.requests ?? [])
            .filter(
              (request) =>
                request.employeeId === id &&
                request.typeName === typeName &&
                request.status === status &&
                request.startDate.startsWith(String(year)),
            )
            .map(({ amount }) => amount),
        );
      const taken = days(TimeOffRequestStatus.APPROVED);
      const pending = days(TimeOffRequestStatus.SUBMITTED);
      const remaining = HOLIDAY - taken - pending;
      return {
        employeeId: id,
        employeeName: name,
        typeId: HOLIDAY_TYPE_ID,
        typeName,
        unit,
        allocated: HOLIDAY,
        carriedIn: 0,
        carriedOut: 0,
        taken,
        pending,
        remaining,
        left: formatAmount(remaining, unit, locale),
        allowanceEntered: true,
        lastYearLeft: 0,
        why: words("balance.why.allowance", {
          amount: formatAmount(HOLIDAY, unit, locale),
        }),
      };
    });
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
  sampleAnswer(balance.GET, (company, { data }) => {
    const year = data.year ?? new Date().getUTCFullYear();
    return {
      selectedCompanyId: company.companyId,
      yearApplied: year,
      balances: balancesOf(company, year, data.employeeId),
    };
  }),

  sampleAnswer(list.GET, ({ records: { timeOff } }, { data }) => {
    const requests = (timeOff?.requests ?? [])
      .filter(
        (request) =>
          found(data.search, request.employeeName, request.typeName) &&
          (!data.requestId || request.id === data.requestId) &&
          (!data.employeeId || request.employeeId === data.employeeId) &&
          (!data.status || request.status === data.status) &&
          (!data.fromDate ||
            new Date(request.endDate) >= new Date(data.fromDate)) &&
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

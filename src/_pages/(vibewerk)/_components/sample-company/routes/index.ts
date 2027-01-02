import { endpointToToolName } from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { GetBrowserRoute } from "next-vibe/unified-ui/hooks/browser-routes";

import type { SampleCompany } from "../company";
import type { RecordParams } from "./answer";
import { bankAnswers } from "./bank";
import { billAnswers } from "./bills";
import { contactAnswers } from "./contacts";
import { contractAnswers } from "./contracts";
import { documentAnswers } from "./documents";
import { goodsAnswers } from "./goods";
import { invoiceAnswers } from "./invoices";
import { messageAnswers } from "./messages";
import { peopleAnswers } from "./people";
import { projectAnswers } from "./projects";
import { purchasingAnswers } from "./purchasing";
import { reportAnswers } from "./reports";
import { requestAnswers } from "./requests";
import { salesAnswers } from "./sales";
import { taskAnswers } from "./tasks";
import { timeOffAnswers } from "./time-off";

const answers = new Map(
  [
    ...bankAnswers,
    ...billAnswers,
    ...contactAnswers,
    ...contractAnswers,
    ...documentAnswers,
    ...goodsAnswers,
    ...invoiceAnswers,
    ...messageAnswers,
    ...peopleAnswers,
    ...projectAnswers,
    ...purchasingAnswers,
    ...reportAnswers,
    ...requestAnswers,
    ...salesAnswers,
    ...taskAnswers,
    ...timeOffAnswers,
  ].map((answer) => [endpointToToolName(answer.endpoint), answer]),
);

/** Whether the sample company can open this screen. */
export function isAnswered(endpoint: CreateApiEndpointAny): boolean {
  return answers.has(endpointToToolName(endpoint));
}

/** Whether its buttons lead nowhere, because the sample only shows it. */
export function isToLookAt(
  endpoint: CreateApiEndpointAny,
  company: SampleCompany,
  params: RecordParams = {},
): boolean {
  return (
    answers.get(endpointToToolName(endpoint))?.toLookAt?.(company, params) ===
    true
  );
}

/** Every endpoint the sample answers, to forget its answers afterwards. */
export const answeredEndpoints = [...answers.values()].map(
  ({ endpoint }) => endpoint,
);

export function routesOf(company: SampleCompany): GetBrowserRoute {
  return (toolName) =>
    Promise.resolve(answers.get(toolName)?.routeFor(company) ?? null);
}

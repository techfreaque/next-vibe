import { endpointToToolName } from "next-vibe/core/core-utils/path";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { GetBrowserRoute } from "next-vibe/unified-ui/hooks/browser-routes";

import type { SampleCompany } from "../company";
import { bankAnswers } from "./bank";
import { invoiceAnswers } from "./invoices";
import { purchasingAnswers } from "./purchasing";
import { timeOffAnswers } from "./time-off";

const answers = new Map(
  [
    ...bankAnswers,
    ...invoiceAnswers,
    ...purchasingAnswers,
    ...timeOffAnswers,
  ].map((answer) => [endpointToToolName(answer.endpoint), answer]),
);

/** Whether the sample company can open this screen. */
export function isAnswered(endpoint: CreateApiEndpointAny): boolean {
  return answers.has(endpointToToolName(endpoint));
}

/** Whether its buttons lead nowhere, because the sample only shows it. */
export function isToLookAt(endpoint: CreateApiEndpointAny): boolean {
  return answers.get(endpointToToolName(endpoint))?.toLookAt === true;
}

/** Every endpoint the sample answers, to forget its answers afterwards. */
export const answeredEndpoints = [...answers.values()].map(
  ({ endpoint }) => endpoint,
);

export function routesOf(company: SampleCompany): GetBrowserRoute {
  return (toolName) =>
    Promise.resolve(answers.get(toolName)?.routeFor(company) ?? null);
}

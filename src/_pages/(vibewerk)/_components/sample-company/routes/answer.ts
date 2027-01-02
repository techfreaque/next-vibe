import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { BrowserRoute } from "next-vibe/unified-ui/hooks/browser-routes";

import type { SampleCompany } from "../company";

/** What the server would do with one call, on the records of a company. */
export interface SampleAnswer {
  endpoint: CreateApiEndpointAny;
  routeFor: (company: SampleCompany) => BrowserRoute;
  /** A record whose buttons the sample does not answer. */
  toLookAt?: boolean;
}

interface Call<T extends CreateApiEndpointAny> {
  data: T["types"]["RequestOutput"];
  urlPathParams: T["types"]["UrlVariablesOutput"];
}

/** `answer` returns undefined for a record the company does not have. */
export function sampleAnswer<T extends CreateApiEndpointAny>(
  endpoint: T,
  answer: (
    company: SampleCompany,
    call: Call<T>,
  ) => T["types"]["ResponseOutput"] | undefined,
): SampleAnswer {
  return {
    endpoint,
    routeFor: (company) => ({
      handler: ({
        data,
        urlPathParams,
        locale,
      }: Call<T> & { locale: CountryLanguage }): ResponseType<
        T["types"]["ResponseOutput"]
      > => {
        const response: T["types"]["ResponseOutput"] | undefined = answer(
          company,
          { data, urlPathParams },
        );
        return response === undefined
          ? fail({
              message: endpoint.scopedTranslation
                .scopedT(locale)
                .t(endpoint.errorTypes.not_found.title),
              errorType: ErrorResponseTypes.NOT_FOUND,
            })
          : success(response);
      },
    }),
  };
}

/** A record somebody can open and read, but not change. */
export function toLookAt(answer: SampleAnswer): SampleAnswer {
  return { ...answer, toLookAt: true };
}

/** Whether one of these texts contains what somebody searches for. */
export function found(
  search: string | undefined,
  ...texts: readonly (string | null | undefined)[]
): boolean {
  const wanted = search?.trim().toLowerCase();
  return !wanted || texts.some((text) => text?.toLowerCase().includes(wanted));
}

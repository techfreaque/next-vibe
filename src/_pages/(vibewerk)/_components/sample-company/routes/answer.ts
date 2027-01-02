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

/** Names the record in the address of a call. */
export type RecordParams = Readonly<Record<string, string | undefined>>;

/** What the server would do with one call, on the records of a company. */
export interface SampleAnswer {
  endpoint: CreateApiEndpointAny;
  routeFor: (company: SampleCompany) => BrowserRoute;
  /** A record whose buttons the sample does not answer. */
  toLookAt?: (company: SampleCompany, params: RecordParams) => boolean;
}

type Answer<T extends CreateApiEndpointAny> =
  | T["types"]["ResponseOutput"]
  | typeof ONLY_IN_PROGRAM
  | undefined;

interface Call<T extends CreateApiEndpointAny> {
  data: T["types"]["RequestOutput"];
  urlPathParams: T["types"]["UrlVariablesOutput"];
}

/** For a choice of the real program the sample does not go into. */
export const ONLY_IN_PROGRAM = Symbol("only in the program");

/** `answer` returns undefined for a record the company does not have. */
export function sampleAnswer<T extends CreateApiEndpointAny>(
  endpoint: T,
  answer: (
    company: SampleCompany,
    call: Call<T>,
  ) => Answer<T> | Promise<Answer<T>>,
): SampleAnswer {
  return {
    endpoint,
    routeFor: (company) => ({
      endpoint,
      handler: async ({
        data,
        urlPathParams,
        locale,
      }: Call<T> & { locale: CountryLanguage }): Promise<
        ResponseType<T["types"]["ResponseOutput"]>
      > => {
        const response = await answer(company, { data, urlPathParams });
        if (response === ONLY_IN_PROGRAM) {
          return fail({
            message: company.t("onlyInProgram"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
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

/** A record somebody can open and read, but not change, unless `when` says no. */
export function toLookAt(
  answer: SampleAnswer,
  when: SampleAnswer["toLookAt"] = () => true,
): SampleAnswer {
  return { ...answer, toLookAt: when };
}

/** One page of a list, and where it is. */
export function pageOf<T>(
  rows: readonly T[],
  { page, pageSize = 20 }: { page?: number; pageSize?: number },
): {
  rows: T[];
  at: { currentPage: number; pageSizeApplied: number; pageCount: number };
} {
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page ?? 1, pageCount);
  return {
    rows: rows.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    at: { currentPage, pageSizeApplied: pageSize, pageCount },
  };
}

/** Whether one of these texts contains what somebody searches for. */
export function found(
  search: string | undefined,
  ...texts: readonly (string | null | undefined)[]
): boolean {
  const wanted = search?.trim().toLowerCase();
  return !wanted || texts.some((text) => text?.toLowerCase().includes(wanted));
}

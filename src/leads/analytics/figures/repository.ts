/** The lead reports as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ABUSE_FIGURES, abuseFigures } from "./abuse";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";
import { funnelFigures } from "./funnels";
import { landingPageFigures } from "./landing-pages";

export class LeadFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
    }: {
      data: LeadFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
    }) => LeadFiguresRepository.load(data, logger, locale),
  );

  private static async load(
    data: LeadFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LeadFiguresResponseOutput>> {
    const [funnels, landingPages, abuse] = await Promise.all([
      wantsFigure(data.figures, "leadFunnel", "signupFunnel")
        ? funnelFigures(data, logger, locale)
        : success({}),
      wantsFigure(
        data.figures,
        "landingPages",
        "landingSignups",
        "landingPaidSignups",
        "landingFirstPurchases",
        "landingCoverage",
      )
        ? landingPageFigures(data, logger, locale)
        : success({}),
      wantsFigure(data.figures, ...ABUSE_FIGURES)
        ? abuseFigures(data, logger, locale)
        : success({}),
    ]);
    if (!funnels.success) {
      return funnels;
    }
    if (!landingPages.success) {
      return landingPages;
    }
    if (!abuse.success) {
      return abuse;
    }
    return success({ ...funnels.data, ...landingPages.data, ...abuse.data });
  }
}

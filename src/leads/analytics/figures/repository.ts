/** The lead reports as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import { sharedFigures } from "next-vibe/dataflow/dashboard/shared-read";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { ACQUISITION_FIGURES } from "../acquisition/sense-results";
import { ABUSE_FIGURES, abuseFigures } from "./abuse";
import { acquisitionFigures } from "./acquisition";
import type {
  LeadFiguresRequestOutput,
  LeadFiguresResponseOutput,
} from "./definition";
import { FUNNEL_FIGURES, funnelFigures } from "./funnels";
import { landingPageFigures } from "./landing-pages";

export class LeadFiguresRepository {
  /** The same for every viewer, so one read serves all of them. */
  static readonly read = sharedFigures(
    ({
      data,
      logger,
      locale,
      user,
      platform,
    }: {
      data: LeadFiguresRequestOutput;
      logger: EndpointLogger;
      locale: CountryLanguage;
      user: JwtPayloadType;
      platform: Platform;
    }) => LeadFiguresRepository.load(data, logger, locale, { user, platform }),
  );

  private static async load(
    data: LeadFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
    actor: { user: JwtPayloadType; platform: Platform },
  ): Promise<ResponseType<LeadFiguresResponseOutput>> {
    const [acquisition, funnels, landingPages, abuse] = await Promise.all([
      wantsFigure(data.figures, ...ACQUISITION_FIGURES)
        ? acquisitionFigures(data, logger, locale, actor)
        : success({}),
      wantsFigure(data.figures, ...FUNNEL_FIGURES)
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
    if (!acquisition.success) {
      return acquisition;
    }
    if (!funnels.success) {
      return funnels;
    }
    if (!landingPages.success) {
      return landingPages;
    }
    if (!abuse.success) {
      return abuse;
    }
    return success({
      ...acquisition.data,
      ...funnels.data,
      ...landingPages.data,
      ...abuse.data,
    });
  }
}

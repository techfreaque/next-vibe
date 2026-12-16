/**
 * IP Match Linking Repository
 * Links anonymous leads that share the same IP address within a time window.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { scopedTranslation as leadsScopedTranslation } from "next-vibe/identity/lead/i18n";
import { LeadsRepository } from "next-vibe/identity/lead/repository";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  IpMatchLinkingPostRequestOutput,
  IpMatchLinkingPostResponseOutput,
} from "./definition";
import type { IpMatchLinkingT } from "./i18n";

export class IpMatchLinkingRepository {
  static async run(
    data: IpMatchLinkingPostRequestOutput,
    logger: EndpointLogger,
    t: IpMatchLinkingT,
    locale: CountryLanguage,
    abortSignal?: AbortSignal,
  ): Promise<ResponseType<IpMatchLinkingPostResponseOutput>> {
    const { t: leadsT } = leadsScopedTranslation.scopedT(locale);
    try {
      const windowDays = data.windowDays ?? 30;
      const dryRun = data.dryRun ?? false;

      logger.info("Starting IP match linking", { windowDays, dryRun });

      // Find candidate pairs: anonymous leads sharing the same IP within the window
      const candidates = await LeadsRepository.findLeadPairsByIp(
        windowDays,
        logger,
        leadsT,
      );
      if (!candidates.success) {
        return candidates;
      }
      const pairs = candidates.data;

      logger.info(`Found ${pairs.length} candidate pairs`);

      if (dryRun || pairs.length === 0 || abortSignal?.aborted) {
        return success({ pairsFound: pairs.length, pairsLinked: 0 });
      }

      const linked = await LeadsRepository.insertIpMatchLinks(
        pairs,
        logger,
        leadsT,
      );
      if (!linked.success) {
        return linked;
      }

      logger.info("IP match linking complete", {
        pairsFound: pairs.length,
        pairsLinked: linked.data,
      });

      return success({ pairsFound: pairs.length, pairsLinked: linked.data });
    } catch (error) {
      logger.error("IP match linking failed", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

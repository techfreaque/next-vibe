/** The task health report as results every dashboard can show. */

import "server-only";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "../../../core/route/response.schema";
import {
  analyticsLink,
  analyticsSourceWindow,
} from "../../../dataflow/dashboard/analytics";
import { wantsFigure } from "../../../dataflow/dashboard/figures";
import type { JwtPayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import { PULSE_FIGURES } from "../../pulse/status/layout";
import { CRON_STATS_ALIAS } from "../stats/constants";
import statsDefinition from "../stats/definition";
import { cronStatsFigures } from "../stats/figures";
import { scopedTranslation } from "../stats/i18n";
import { CronStatsRepository } from "../stats/repository";
import type {
  TaskFiguresRequestOutput,
  TaskFiguresResponseOutput,
} from "./definition";

type Figures = TaskFiguresResponseOutput;

export class TaskFiguresRepository {
  static async read(
    data: TaskFiguresRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const [pulse, cron] = await Promise.all([
      wantsFigure(data.figures, ...PULSE_FIGURES)
        ? this.readPulse(locale, logger)
        : success({}),
      data.figures?.length &&
      data.figures.every((name) =>
        PULSE_FIGURES.some((figure) => figure === name),
      )
        ? success({})
        : this.readCron(data, user, logger, locale),
    ]);
    if (!pulse.success) {
      return pulse;
    }
    return cron.success ? success({ ...pulse.data, ...cron.data }) : cron;
  }

  private static async readPulse(
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<Figures>> {
    const { PulseHealthRepository } = await import("../../pulse/repository");
    const { pulseFigures } = await import("../../pulse/status/figures");
    const snapshot = await PulseHealthRepository.getHealthStatus(
      locale,
      logger,
    );
    return snapshot.success
      ? success(pulseFigures(snapshot.data, locale))
      : snapshot;
  }

  private static async readCron(
    data: TaskFiguresRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const win = analyticsSourceWindow(data);
    const link = analyticsLink(win, data.granularity)(
      CRON_STATS_ALIAS,
      undefined,
      t("get.title"),
    );
    const answer = await CronStatsRepository.getStats(
      statsDefinition.GET.requestSchema.parse(link.data),
      user,
      locale,
      t,
      logger,
    );
    if (!answer.success) {
      return answer;
    }
    const {
      runs,
      failedRuns,
      timedOut,
      successRate,
      slowRuns,
      runsOverTime,
      failuresOverTime,
    } = cronStatsFigures(answer.data, data.figures, t, { reportLink: link });
    return success({
      runs,
      failedRuns,
      timedOut,
      successRate,
      slowRuns,
      runsOverTime,
      failuresByTask: failuresOverTime,
    });
  }
}

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { toIntlLocale } from "../../../core/i18n/core/language-utils";
import {
  countFigure,
  type Scalar,
  textColumn,
} from "../../../dataflow/dashboard/figures";
import type { SenseResult } from "../../../dataflow/views/contracts/schema";
import { PulseHealthStatus, PulseHealthStatusDB } from "../../enum";
import { scopedTranslation as tasksTranslation } from "../../i18n";
import type { PulseStatusResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";

const stateOf = {
  [PulseHealthStatus.HEALTHY]: "ok",
  [PulseHealthStatus.WARNING]: "warning",
  [PulseHealthStatus.CRITICAL]: "critical",
  [PulseHealthStatus.UNKNOWN]: "unknown",
} as const;

type Status = Extract<SenseResult, { kind: "status" }>;

export function pulseFigures(
  snapshot: PulseStatusResponseOutput,
  locale: CountryLanguage,
): {
  pulseExecutions: Scalar;
  pulseSuccessRate: Scalar;
  pulseState: Status;
  pulseLastRun: Extract<SenseResult, { kind: "records" }>;
} {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: taskT } = tasksTranslation.scopedT(locale);
  const status =
    PulseHealthStatusDB.find((value) => value === snapshot.status) ??
    PulseHealthStatus.UNKNOWN;
  const lastPulseAt = snapshot.lastPulseAt
    ? new Date(snapshot.lastPulseAt)
    : null;
  const lastRun =
    lastPulseAt && Number.isFinite(lastPulseAt.getTime())
      ? new Intl.DateTimeFormat(toIntlLocale(locale), {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "UTC",
        }).format(lastPulseAt)
      : null;
  const { successRate } = snapshot;
  return {
    pulseExecutions: countFigure(snapshot.totalExecutions),
    pulseSuccessRate: {
      kind: "scalar",
      current:
        successRate === null
          ? { value: null, state: "missing" }
          : { value: successRate / 10_000, state: "ready" },
      baseline: null,
      unit: { kind: "ratio" },
      note: successRate === null ? t("get.widget.noData") : undefined,
    },
    pulseState: {
      kind: "status",
      items: [{ key: "state", label: taskT(status), state: stateOf[status] }],
    },
    pulseLastRun: {
      kind: "records",
      columns: [textColumn("time", t("get.fields.lastPulseAt.label"))],
      rows: lastRun
        ? [{ key: "last-pulse", cells: { time: `${lastRun} UTC` } }]
        : [],
      filteredTotal: lastRun ? 1 : 0,
      nextCursor: null,
      note: lastRun ? undefined : t("get.widget.noData"),
    },
  };
}

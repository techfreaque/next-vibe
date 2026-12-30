import { expect, test } from "bun:test";

import { defaultLocale } from "../../../core/i18n/core/config";
import endpoints from "./definition";
import { TaskHealth } from "./enum";
import { cronStatsFigures } from "./figures";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT(defaultLocale);
const recorded = endpoints.GET.responseSchema.parse(
  endpoints.GET.examples.responses.default,
);

test("projects a recorded report without a view through the same status figures", () => {
  expect(recorded.view).toBeUndefined();
  const figures = cronStatsFigures(recorded, undefined, t);

  expect(figures.taskStates?.rows.map(({ key, cells }) => [key, cells.count])).toEqual([
    [TaskHealth.FAILING, 1],
    [TaskHealth.DISABLED, 1],
  ]);
  expect(figures.healthyCount?.current.value).toBe(1);
  expect(figures.watchdogStatus?.items).toEqual([]);
  expect(figures.runs?.current.value).toBe(120);
});

test("shows the recorded watchdog verdict and warning without recomputing it", () => {
  const watchdog = { id: "task-watchdog", state: TaskHealth.DISABLED };
  const figures = cronStatsFigures(
    { ...recorded, watchdog },
    ["watchdogStatus"],
    t,
  );

  expect(figures.watchdogStatus?.items).toEqual([{
    key: watchdog.id,
    label: watchdog.id,
    state: "critical",
    detail: t("widget.watchdogBanner", { state: t(watchdog.state).toLowerCase() }),
  }]);
  expect(figures.taskStates).toBeUndefined();
});

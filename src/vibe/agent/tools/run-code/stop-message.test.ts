import { expect, it } from "bun:test";

import { scopedTranslation } from "./i18n";
import { RunCodeRepository } from "./repository";

it("names every run limit and how to split the work when a run is stopped", () => {
  // Prod 12-19: a model resent loop-heavy code 4 times after the CPU stop.
  const { t } = scopedTranslation.scopedT("en-US");
  const message = String(RunCodeRepository["failureMessage"]("cpu-limit", t));
  expect(message).toStartWith(
    "Stopped: this run used 120 CPU seconds, and one run may use 120.",
  );
  expect(message).toContain(
    "Limits per run: 120 CPU seconds, 1536 MB memory, 300 seconds in total",
  );
  expect(message).toContain("no network");
  expect(message).toContain("about half as fast");
  expect(message).toContain("had printed nothing before the stop");
  expect(
    String(
      RunCodeRepository["failureMessage"](
        "cpu-limit",
        t,
        { cpuSeconds: 120.01, peakMemoryMb: 275, wallMs: 126_265 },
        "row 37 done",
      ),
    ),
  ).toEndWith("printed before the stop:\nrow 37 done");
  expect(message).toContain("save their intermediate result under /documents/");
  expect(
    String(
      RunCodeRepository["failureMessage"]("wall-limit", t, {
        cpuSeconds: 2,
        peakMemoryMb: 100,
        wallMs: 300_000,
      }),
    ),
  ).toContain("waiting and sleep count");
});

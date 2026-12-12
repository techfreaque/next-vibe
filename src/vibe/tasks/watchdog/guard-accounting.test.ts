import { expect, mock, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { AbortReason } from "../../agent/ai-stream/repository/core/constants";
import { SpendKind, TaskIncidentType } from "./enum";

const limit = mock<() => Promise<[]>>();
const select = mock(() => ({
  from: () => ({ where: () => ({ limit }) }),
}));
const values = mock<() => Promise<void>>();
mock.module("../../database", () => ({
  db: { select, insert: () => ({ values }) },
}));

const step = {
  taskId: "test-task",
  threadId: null,
  kind: SpendKind.MODEL,
  amount: 25,
};

test.each(["lookup", "ledger"] as const)(
  "stops a billed task when its accounting %s fails",
  async (failure) => {
    const { TaskGuard } = await import("./guard");
    const error = mock<EndpointLogger["error"]>();
    const logger: EndpointLogger = {
      error,
      warn: mock(),
      info: mock(),
      debug: mock(),
      vibe: mock(),
      isDebugEnabled: false,
    };
    select.mockClear();
    values.mockClear();
    limit.mockImplementation(() =>
      failure === "lookup"
        ? Promise.reject(new Error("Fixture lookup failure"))
        : Promise.resolve([]),
    );
    values.mockRejectedValue(new Error("Fixture ledger failure"));

    expect(await TaskGuard.afterBilledStep(step, logger)).toMatchObject({
      ok: false,
      abortReason: AbortReason.TASK_WATCHDOG,
      incidentType: TaskIncidentType.WATCHDOG_CANCEL,
    });
    expect(select).toHaveBeenCalledTimes(1);
    expect(values).toHaveBeenCalledTimes(failure === "ledger" ? 1 : 0);
    expect(error).toHaveBeenCalledTimes(1);
  },
);

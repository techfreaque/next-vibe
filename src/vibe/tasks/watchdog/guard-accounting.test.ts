import { expect, mock, test } from "bun:test";
import type { EndpointLogger } from "next-vibe/logger/types";

import { SpendKind } from "./enum";

const limit = mock<() => Promise<[]>>();
const select = mock(() => ({
  from: () => ({ where: () => ({ limit }) }),
}));
const values = mock<(row: { amount: number }) => Promise<void>>();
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
  "keeps a working task when its accounting %s fails, and says so",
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
    globalThis.__vibeUnrecordedTaskSteps = undefined;
    select.mockClear();
    values.mockClear();
    limit.mockImplementation(() =>
      failure === "lookup"
        ? Promise.reject(new Error("Fixture lookup failure"))
        : Promise.resolve([]),
    );
    values.mockRejectedValue(new Error("Fixture ledger failure"));

    expect(await TaskGuard.afterBilledStep(step, logger)).toEqual({ ok: true });
    expect(error).toHaveBeenCalledTimes(1);

    // The database is back: the step it missed is written with the next one.
    limit.mockImplementation(() => Promise.resolve([]));
    values.mockClear();
    values.mockResolvedValue(undefined);
    await TaskGuard.afterBilledStep({ ...step, amount: 5 }, logger);
    expect(
      values.mock.calls.map(([row]) => row.amount),
    ).toEqual([25, 5]);
  },
);

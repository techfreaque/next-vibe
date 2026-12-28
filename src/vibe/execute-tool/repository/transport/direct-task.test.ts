import { expect, it } from "bun:test";
import { z } from "zod";

import { defaultLocale } from "../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../logger/server";
import { scopedTranslation } from "../../../platforms/ai/i18n";
import { CronTaskStatus } from "../../../tasks/enum";
import { CallbackMode } from "../../constants";
import { callDirectCliTool } from "./direct-task";

it("returns the peer's result or task id over HTTP without a local hub", async () => {
  const request = z.object({
    toolName: z.string(),
    input: z.record(z.string(), z.json()),
    callbackMode: z.string(),
  });
  const result = { downloadUrl: "https://peer.example/api/file" };
  const received: Array<z.infer<typeof request>> = [];
  let reads = 0;
  const peer = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(req) {
      const parsed = request.safeParse(await req.json());
      if (!parsed.success) {
        return new Response(null, { status: 422 });
      }
      received.push(parsed.data);
      const { toolName, callbackMode } = parsed.data;
      if (toolName === "await-task") {
        reads++;
        return Response.json({
          success: true,
          data: {
            result: reads === 1
              ? { status: CronTaskStatus.RUNNING, waiting: true }
              : { status: CronTaskStatus.COMPLETED, waiting: false, result },
          },
        });
      }
      return Response.json({
        success: true,
        data:
          callbackMode === CallbackMode.DETACH ||
          callbackMode === CallbackMode.WAKE_UP
            ? { taskId: "local-bg-test" }
            : { result },
      });
    },
  });
  try {
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const call = {
      remoteUrl: peer.url.origin,
      instanceId: "peer",
      originInstanceId: undefined,
      token: "fixture-token",
      leadId: "fixture-lead",
      toolName: "fixture-tool",
      input: null,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      t,
      confirmed: false,
    };
    for (const callbackMode of [CallbackMode.WAIT, CallbackMode.END_LOOP]) {
      const response = await callDirectCliTool({
        call: { ...call, callbackMode },
        unbounded: false,
      });
      expect(response.success && response.data.result).toEqual(result);
    }
    for (const callbackMode of [CallbackMode.DETACH, CallbackMode.WAKE_UP]) {
      const response = await callDirectCliTool({
        call: { ...call, callbackMode },
        unbounded: false,
      });
      expect(response.success && response.data.taskId).toBe("local-bg-test");
    }
    const response = await callDirectCliTool({
      call: { ...call, callbackMode: CallbackMode.WAIT },
      unbounded: true,
    });
    expect(response.success && response.data.result).toEqual(result);
    expect(received.map(({ callbackMode }) => callbackMode)).toEqual([
      CallbackMode.WAIT,
      CallbackMode.END_LOOP,
      CallbackMode.DETACH,
      CallbackMode.WAKE_UP,
      CallbackMode.DETACH,
      CallbackMode.WAIT,
      CallbackMode.WAIT,
    ]);
    expect(received.slice(-2).map(({ input }) => input)).toEqual([
      { taskId: "local-bg-test", pollOnly: true },
      { taskId: "local-bg-test", pollOnly: true },
    ]);
  } finally {
    await peer.stop(true);
  }
});

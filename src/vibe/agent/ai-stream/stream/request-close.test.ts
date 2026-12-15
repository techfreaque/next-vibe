/**
 * A chat run outlives its HTTP request: the browser tab may close right after
 * the POST, and the run keeps its streaming state, billing and WS delivery.
 * Since the renderer now fires `request.signal` on a real client close, this
 * pins that the stream entry never derives the run's abort signal from the
 * request or from the request-bound tool context.
 */
import { expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { privateJwtPayloadSchema } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { AiStreamRepository } from "../repository";
import { AbortControllerSetup } from "../repository/core/stream";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import { ChatStreamRepository } from "./repository";

it("keeps a chat run alive when its HTTP request closes", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const user = privateJwtPayloadSchema.parse({
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [],
  });
  const client = new AbortController();
  const request = new NextRequest(
    "http://localhost/api/en-US/agent/ai-stream/stream",
    { method: "POST", signal: client.signal },
  );
  const runSignals: AbortSignal[] = [];
  const stream = spyOn(AiStreamRepository, "createAiStream").mockImplementation(
    (params) => {
      // The run's own controller, built the way setup builds it.
      runSignals.push(
        AbortControllerSetup.setupAbortController(params.parentAbortSignal)
          .signal,
      );
      const messageId = crypto.randomUUID();
      return Promise.resolve(
        success({
          success: true,
          messageId,
          responseThreadId: crypto.randomUUID(),
          lastAiMessageId: messageId,
          lastAiMessageContent: "synthetic",
          pinnedToolCount: 0,
        }),
      );
    },
  );
  try {
    const result = await ChatStreamRepository.start({
      data: definitions.POST.requestSchema.parse(
        definitions.POST.examples.requests.default,
      ),
      t,
      locale: defaultLocale,
      logger,
      user,
      request,
      toolExecutionContext: makeHeadlessContext(
        client.signal,
        undefined,
        "UTC",
      ),
    });
    expect(result.success).toBe(true);
    expect(runSignals).toHaveLength(1);
    client.abort();
    expect(request.signal.aborted).toBe(true);
    expect(runSignals[0]?.aborted).toBe(false);
  } finally {
    stream.mockRestore();
  }
});

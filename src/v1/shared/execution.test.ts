import { expect, it, mock, spyOn } from "bun:test";
import {
  ChatModelId,
  chatModelOptionsPool,
} from "next-vibe/agent/ai-stream/models";
import { createOpenUncensored } from "next-vibe/agent/ai-stream/providers/openuncensored";
import { ProviderFactory } from "next-vibe/agent/ai-stream/repository/core/infra";
import { readStepUpstreamCost } from "next-vibe/agent/ai-stream/repository/loop/token-accumulator";
import { ApiProvider } from "next-vibe/agent/models/models";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { runV1Stream, type V1Call, type V1StreamEncoder } from "./execution";
import { aiSdkRunner } from "./inference";
import { openAiErrorResponse } from "./openai";

it.each([false, true])(
  "settles a partial OpenUncensored stream error (stalled: %s)",
  async (stalled) => {
    const model = chatModelOptionsPool.find(
      (route) =>
        route.id === ChatModelId.GLM_5_3_FLASH_UNCENSORED &&
        route.apiProvider === ApiProvider.OPENUNCENSORED,
    );
    if (!model) {
      expect.unreachable("missing OpenUncensored GLM 5.3 Flash route");
    }
    const logger = {
      ...createEndpointLogger(false, defaultLocale),
      error: mock<EndpointLogger["error"]>(),
      warn: mock<EndpointLogger["warn"]>(),
    };
    const upstream = [
      'data: {"id":"req_partial_fixture","choices":[{"index":0,"delta":{"content":"Partial answer"}}]}',
      'data: {"error":{"message":"stream stalled (ReadTimeout)"}}',
    ].join("\n\n");
    const upstreamAborted = mock(() => undefined);
    const provider = createOpenUncensored(
      logger,
      Object.assign(
        (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
          let cancelled = false;
          const body = new ReadableStream<Uint8Array>({
            start(controller): void {
              const encoder = new TextEncoder();
              controller.enqueue(encoder.encode(`${upstream}\n\n`));
              if (!stalled) {
                controller.enqueue(encoder.encode("data: [DONE]\n\n"));
                controller.close();
                return;
              }
              init?.signal?.addEventListener(
                "abort",
                () => {
                  upstreamAborted();
                  if (!cancelled) {
                    controller.enqueue(
                      encoder.encode(
                        'data: {"choices":[],"usage":{"prompt_tokens":300,"completion_tokens":200}}\n\ndata: [DONE]\n\n',
                      ),
                    );
                    controller.close();
                  }
                },
                { once: true },
              );
            },
            cancel(): void {
              cancelled = true;
            },
          });
          return Promise.resolve(
            new Response(body, {
              headers: {
                "content-type": "text/event-stream",
                "x-request-id": "req_partial_fixture",
              },
            }),
          );
        },
        { preconnect: fetch.preconnect },
      ),
      undefined,
      model,
    );
    const providerFactory = spyOn(
      ProviderFactory,
      "getProviderForModel",
    ).mockReturnValue(provider);
    try {
      const bill = mock<V1Call["bill"]>().mockResolvedValue({
        inputTokens: 3,
        outputTokens: 4,
        cachedInputTokens: 0,
        reasoningTokens: 0,
        credits: 0.1,
      });
      const fail = mock<V1StreamEncoder["fail"]>().mockReturnValue("failed");
      const finish = mock<V1StreamEncoder["finish"]>();
      const output = await runV1Stream(
        {
          model,
          inference: {
            model,
            messages: [{ role: "user", content: "Please reply." }],
            logger,
            toolExecutionContext: rootlessToolExecutionContext(),
            temperature: undefined,
            topP: undefined,
            maxOutputTokens: undefined,
            stopSequences: undefined,
            abortSignal: undefined,
            tools: undefined,
            toolChoice: undefined,
          },
          estimatedInputTokens: 3,
          logger,
          logTag: "v1/fixture",
          bill,
        },
        aiSdkRunner,
        {
          start: () => "",
          event: (event) => (event.type === "text" ? event.text : ""),
          finish,
          fail,
          heartbeat: () => "",
        },
        {
          renderError: openAiErrorResponse,
          t: scopedTranslation.scopedT(defaultLocale).t,
        },
      );

      expect(await output.response.text()).toBe("Partial answerfailed");
      expect(fail).toHaveBeenCalledWith(
        expect.stringContaining("ReadTimeout"),
        undefined,
        expect.objectContaining({ credits: 0.1 }),
      );
      expect(finish).not.toHaveBeenCalled();
      expect(bill).toHaveBeenCalledTimes(1);
      if (stalled) {
        expect(upstreamAborted).toHaveBeenCalledTimes(1);
        expect(bill).toHaveBeenCalledWith(undefined, 14, undefined, undefined);
        expect(logger.error).toHaveBeenCalledWith(
          "[v1/fixture] Stream failed",
          expect.objectContaining({
            streamFailureEvidence: expect.objectContaining({
              terminalUsageDrain: "timed-out",
              aborted: false,
            }),
          }),
        );
      } else {
        expect(upstreamAborted).not.toHaveBeenCalled();
        expect(bill.mock.calls[0]?.[3]).toBe("req_partial_fixture");
        expect(bill.mock.calls[0]?.[0]).toMatchObject({ outputTokens: 4 });
        expect(
          readStepUpstreamCost(bill.mock.calls[0]?.[2]).reportedUsage,
        ).toMatchObject({
          usageComplete: false,
          estimatedOutput: true,
          estimatedCost: expect.any(Number),
          streamFailureEvidence: { endKind: "read-timeout" },
        });
      }
    } finally {
      providerFactory.mockRestore();
    }
  },
);

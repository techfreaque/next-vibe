import { describe, expect, it, mock } from "bun:test";

import { ChatModelId } from "../../models";
import { ApiProvider } from "../../../models/models";
import { TurnTiming } from "../../repository/timing/turn-timing";
import {
  createUncensoredAiRejectionRecorder,
  type UncensoredAiAbsorbedCharge,
} from "../uncensored-ai/uncensored-ai";
import {
  describeProviderFailure,
  formatProviderFailureDetail,
  readProviderFailureDetail,
  withProviderFailureDetail,
} from "./provider-failure-detail";
import { waitForProviderStream } from "./stream-transport";

const requestBody = JSON.stringify({
  model: "fixture-model",
  stream: true,
  messages: [
    { role: "system", content: "Fixture system text" },
    {
      role: "user",
      content: [{ type: "text", text: "my secret garden plan for Tuesday" }],
    },
  ],
});
const concurrencyBody = JSON.stringify({
  error: {
    message: `Parasail API error: 429 - ${JSON.stringify({
      error: {
        code: 429,
        type: "rate_limit_exceeded",
        message: "concurrent request limit reached for this model",
      },
    })}`,
    type: "invalid_request_error",
    code: "api_error",
  },
});

function refusing(status: number, body: string): typeof globalThis.fetch {
  return Object.assign(
    mock(() =>
      Promise.resolve(
        new Response(body, {
          status,
          headers: { "content-type": "application/json" },
        }),
      ),
    ),
    { preconnect: fetch.preconnect },
  );
}

describe("describeProviderFailure", () => {
  it("names the upstream refusal a proxy wrapped in its own 400", () => {
    const detail = describeProviderFailure(concurrencyBody, requestBody);
    expect(detail).toEqual({
      upstreamStatus: 429,
      code: "429",
      type: "rate_limit_exceeded",
      message: "concurrent request limit reached for this model",
    });
    expect(formatProviderFailureDetail(detail)).toBe(
      "429 rate_limit_exceeded: concurrent request limit reached for this model",
    );
  });

  it("drops request text, quotes, other scripts and addresses", () => {
    const detail = describeProviderFailure(
      JSON.stringify({
        error: {
          code: "content_policy",
          message:
            'Rejected input: my secret garden plan. Flagged "Tuesday" गुप्त from [2001:db8::1]:443 and 203.0.113.4 for a@example.com',
        },
      }),
      requestBody,
    );
    expect(detail?.code).toBe("content_policy");
    expect(detail?.message).toBe(
      "Rejected input: [request text]. Flagged [quoted] [text] from [address] and [address] for [address]",
    );
  });

  it("reads string errors and plain text, and nothing from an empty body", () => {
    expect(
      describeProviderFailure('{"error":"model overloaded"}', requestBody),
    ).toMatchObject({ message: "model overloaded" });
    expect(
      describeProviderFailure("<h1>502 Bad Gateway</h1>", requestBody),
    ).toMatchObject({ message: "502 Bad Gateway" });
    expect(describeProviderFailure("", requestBody)).toBeUndefined();
  });
});

describe("withProviderFailureDetail", () => {
  const init = { method: "POST", body: requestBody };

  it("keeps the reason on the turn's attempt and on the absorbed row", async () => {
    const timing = new TurnTiming(performance.now());
    timing.startStep(0);
    const send = waitForProviderStream(
      withProviderFailureDetail(refusing(400, concurrencyBody)),
      timing,
      ApiProvider.UNCENSORED_AI,
    );
    const response = await send("https://fixture.test/v1", init);
    expect(await response.clone().text()).toBe(concurrencyBody);
    expect(timing.ledgerSummary().attempts[0]).toMatchObject({
      httpStatus: 400,
      failure: { upstreamStatus: 429, type: "rate_limit_exceeded" },
    });
    // The message's own timing is served to its readers: no provider text.
    expect(JSON.stringify(timing.snapshot())).not.toContain("rate_limit");

    const rows: UncensoredAiAbsorbedCharge[] = [];
    createUncensoredAiRejectionRecorder(
      {
        id: ChatModelId.UNCENSORED_LM_V1_2,
        providerModel: "uncensored-lm",
        creditCost: 5,
      },
      (charge) => {
        rows.push(charge);
        return Promise.resolve();
      },
    )?.(response, new Date(), {});
    expect(rows[0]?.failure).toContain("concurrent request limit reached");
  });

  it("leaves an accepted response untouched", async () => {
    const accepted = new Response("data: ok\n\n");
    const send = withProviderFailureDetail(
      Object.assign(() => Promise.resolve(accepted), {
        preconnect: fetch.preconnect,
      }),
    );
    expect(await send("https://fixture.test/v1", init)).toBe(accepted);
    expect(readProviderFailureDetail(accepted.headers)).toBeUndefined();
  });
});

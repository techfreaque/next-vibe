import { expect, spyOn, test } from "bun:test";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import { imageVisionModelOptions } from "../../vision-models";
import { AbortReason } from "../run-state/constants";
import { runBridgeChain } from "./bridge-call";
import type { BridgeAttemptRecord } from "./bridge-call";

const cases: {
  label: string;
  source: BridgeAttemptRecord["abortSource"];
  upstreamStatus?: number;
  replaced: boolean;
}[] = [
  { label: "verified replacement", source: "replacement", replaced: true },
  { label: "unverified reason", source: undefined, replaced: false },
  { label: "replacement after upstream 502", source: "replacement", upstreamStatus: 502, replaced: false },
];

test.each(cases)("$label stops the bridge with the correct receipt", async ({
  source,
  upstreamStatus,
  replaced,
}) => {
  const [model] = imageVisionModelOptions;
  expect(model).toBeDefined();
  if (!model) {
    return;
  }
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const chain = await runBridgeChain({
    logger,
    model,
    bridgeType: "vision",
    modality: "image",
    errorLabel: "Vision",
    inputContext: {},
    resolveFallback: () => null,
    attempt: async (candidate, attempts) => {
      attempts.push({
        modelId: candidate.id,
        apiProvider: candidate.apiProvider,
        attempt: 1,
        stage: "aborted",
        durationMs: 40,
        endedBy: "parent-stream",
        abortReason: AbortReason.SUPERSEDED,
        abortSource: source,
        upstreamStatus,
      });
      return { kind: "aborted" };
    },
  });
  expect(chain).toEqual({ kind: "aborted" });
  if (replaced) {
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.GAP_FILL_BRIDGE_SUPERSEDED,
      expect.objectContaining({ abortSource: "replacement" }),
    );
    expect(warn).not.toHaveBeenCalled();
  } else {
    expect(info).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[GapFill] Vision bridge call aborted",
      expect.objectContaining({ abortReason: AbortReason.SUPERSEDED }),
    );
  }
});

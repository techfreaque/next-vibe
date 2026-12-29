import { describe, expect, it } from "vitest";

import {
  OCCURRENCE_EVIDENCE_LOG_KEY,
  takeOccurrenceEvidence,
} from "../../db-persist";
import { clientOccurrenceEvidence } from "./occurrence-evidence";

const LOST_SEND = [
  { error: "Load failed", errorName: "TypeError" },
  {
    endpoint: "vibe/agent/ai-stream/stream/POST",
    durationMs: 12780,
    status: null,
    lostWriteSettledBy: "not-resendable",
    keepalive: false,
    fetchTimingCandidate: { transferSize: 1 },
  },
  {
    route: "/en-US/threads/private/:id",
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.3 Mobile/15E148 Safari/604.1",
  },
  { userId: "u-1", leadId: "l-1" },
];

describe("clientOccurrenceEvidence", () => {
  it("keeps what identifies the failure and no person", () => {
    const evidence = clientOccurrenceEvidence(LOST_SEND);
    expect(evidence).toEqual({
      route: "/en-US/threads/private/:id",
      endpoint: "vibe/agent/ai-stream/stream/POST",
      errorName: "TypeError",
      durationMs: 12780,
      keepalive: false,
      lostWriteSettledBy: "not-resendable",
      userAgent: "iPhone; CPU iPhone OS 18_7 like Mac OS X Safari/27.3",
    });
  });

  it("names an embedded browser without its device string", () => {
    expect(
      clientOccurrenceEvidence([
        {
          userAgent:
            "Mozilla/5.0 (Linux; Android 16; en; Infinix X6891 Build/SP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.8154.107 HiBrowser/v3.00.12.02;lang=id;nation=ID UWS/ Mobile Safari/537.36",
        },
      ]),
    ).toEqual({ userAgent: "Linux; Android 16 Chrome/159 HiBrowser/3" });
  });

  it("reaches the row's evidence ring and stays out of its metadata", () => {
    const evidence = clientOccurrenceEvidence(LOST_SEND);
    const taken = takeOccurrenceEvidence([
      ...LOST_SEND,
      { [OCCURRENCE_EVIDENCE_LOG_KEY]: evidence },
    ]);
    expect(taken.evidence).toEqual(evidence);
    expect(JSON.stringify(taken.meta)).not.toContain(
      OCCURRENCE_EVIDENCE_LOG_KEY,
    );
  });

  it("adds nothing for a report without signals", () => {
    expect(clientOccurrenceEvidence([{ tabId: "t" }])).toBeNull();
  });

  it("keeps the time between a failed load and the page leaving", () => {
    const pageExit = {
      pagehideAfterFailureMs: 1_600,
      pagehidePersisted: false,
    };
    expect(clientOccurrenceEvidence([pageExit])).toEqual(pageExit);
  });
});

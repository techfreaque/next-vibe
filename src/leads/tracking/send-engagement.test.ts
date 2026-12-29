import { describe, expect, it, mock } from "bun:test";
import { EngagementTypes } from "next-vibe/identity/lead/enum";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

interface MutationCall {
  endpoint: { path: readonly string[] };
  requestData: {
    engagementType: string;
    metadata?: { customData?: Record<string, string | number | boolean> };
  };
  onRequestId?: (id: string) => void;
  options?: {
    retryIdempotentTransport?: boolean;
    onTransportFailureReported?: (id: string) => void;
  };
}

const calls: MutationCall[] = [];
let outcome: "success" | "admitted" | "reported" | "unreported" = "success";

void mock.module("next-vibe/unified-ui/hooks/mutation-executor", () => ({
  executeMutation: (call: MutationCall) => {
    calls.push(call);
    call.onRequestId?.("req-1");
    call.onRequestId?.("req-2");
    if (outcome === "success") {
      return Promise.resolve({ success: true, data: {} });
    }
    if (outcome === "admitted") {
      return Promise.resolve({ success: false, lostResponseAdmitted: true });
    }
    if (outcome === "reported") {
      call.options?.onTransportFailureReported?.("req-2");
    }
    return Promise.resolve({ success: false, message: "blocked" });
  },
}));

const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
  error: () => undefined,
};
const user: JwtPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-4000-8000-000000000002",
  roles: [],
};

describe("sendEngagement (prod rfFJ34gJCiF60BGP)", () => {
  it("adds a fresh clientRequestId and lets callApi resend a write that never reached our edge", async () => {
    const { sendEngagement } = await import("./send-engagement");
    outcome = "success";
    calls.length = 0;
    const requestData = {
      engagementType: EngagementTypes.FORM_BLOCKED,
      metadata: { customData: { endpoint: "user/public/signup/POST" } },
    };
    expect(await sendEngagement({ requestData, user, locale: "en-GLOBAL", logger })).toBeNull();
    expect(await sendEngagement({ requestData, user, locale: "en-GLOBAL", logger })).toBeNull();
    const [first, second] = calls;
    expect(first?.endpoint.path).toEqual(["leads", "events"]);
    expect(first?.options?.retryIdempotentTransport).toBe(true);
    expect(first?.requestData.metadata?.customData?.["endpoint"]).toBe("user/public/signup/POST");
    const firstId = first?.requestData.metadata?.customData?.["clientRequestId"];
    expect(typeof firstId).toBe("string");
    expect(second?.requestData.metadata?.customData?.["clientRequestId"]).not.toBe(firstId);
  });

  it("returns nothing to report for a confirmed write or an already reported failure", async () => {
    const { sendEngagement } = await import("./send-engagement");
    const requestData = { engagementType: EngagementTypes.CREDIT_WALL };
    outcome = "admitted";
    expect(await sendEngagement({ requestData, user, locale: "en-GLOBAL", logger })).toBeNull();
    outcome = "reported";
    expect(await sendEngagement({ requestData, user, locale: "en-GLOBAL", logger })).toBeNull();
    outcome = "unreported";
    expect(await sendEngagement({ requestData, user, locale: "en-GLOBAL", logger })).toEqual({
      message: "blocked",
      requestId: "req-2",
    });
  });
});

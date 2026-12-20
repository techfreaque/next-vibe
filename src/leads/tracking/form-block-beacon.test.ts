import { describe, expect, it } from "bun:test";
import { EngagementTypes } from "next-vibe/identity/lead/enum";

import eventEndpoints from "../events/definition";
import trackingEndpoints from "./definition";

describe("form block beacon payload", () => {
  it("is accepted by both engagement URLs", () => {
    expect(eventEndpoints.POST.path).toEqual(["leads", "events"]);
    expect(trackingEndpoints.POST.path).toEqual(["leads", "tracking"]);
    expect(trackingEndpoints.GET.path).toEqual(["leads", "tracking"]);

    const payload = {
      engagementType: EngagementTypes.FORM_BLOCKED,
      metadata: {
        url: "/en-US/user/signup",
        customData: {
          endpoint: "user/public/signup/POST",
          field: "acceptTerms",
          rule: "custom",
          rules: "acceptTerms: custom",
          feedback: "first-field-focused",
          consecutive: 1,
          activation: "button:submit",
          who: "guest",
          clientRequestId: "4f6c2a1e-9b0d-4c7e-8a55-1d2e3f405162",
        },
      },
    };
    const legacy = trackingEndpoints.POST.requestSchema.safeParse(payload);
    expect(legacy.success).toBe(true);
    expect(eventEndpoints.POST.requestSchema.safeParse(payload)).toEqual(legacy);
  });
});

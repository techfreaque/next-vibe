import { describe, expect, it } from "bun:test";
import { EngagementTypes } from "next-vibe/identity/lead/enum";

import trackingEndpoints from "./definition";

describe("form block beacon payload", () => {
  it("is accepted by the tracking endpoint", () => {
    const parsed = trackingEndpoints.POST.requestSchema.safeParse({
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
        },
      },
    });
    expect(parsed.success).toBe(true);
  });
});

import { describe, expect, it } from "vitest";

import { lifecycleCopyIdFromUrl } from "./utm";

describe("lifecycleCopyIdFromUrl", () => {
  it("reads the copy id of a lifecycle CTA", () => {
    expect(
      lifecycleCopyIdFromUrl(
        "https://unbottled.ai/en-US/threads?utm_source=lifecycle&utm_medium=email&utm_campaign=signup-day-1",
      ),
    ).toBe("signup-day-1");
    expect(
      lifecycleCopyIdFromUrl(
        "/de-DE/threads?utm_source=lifecycle&utm_campaign=signup-day-3-spicy-prompt",
      ),
    ).toBe("signup-day-3-spicy-prompt");
  });

  it("ignores other links and malformed ids", () => {
    expect(lifecycleCopyIdFromUrl("/en-US/threads")).toBeNull();
    expect(
      lifecycleCopyIdFromUrl("/en-US/threads?utm_source=outreach&utm_campaign=x"),
    ).toBeNull();
    expect(
      lifecycleCopyIdFromUrl(
        "/en-US/threads?utm_source=lifecycle&utm_campaign=%3Cscript%3E",
      ),
    ).toBeNull();
    expect(lifecycleCopyIdFromUrl("http://[bad")).toBeNull();
  });
});

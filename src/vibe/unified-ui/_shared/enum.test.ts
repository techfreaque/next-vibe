import { describe, expect, it } from "bun:test";

import { resolveEnumTone } from "./enum";

describe("resolveEnumTone", () => {
  it("derives the tone from the last key segment", () => {
    expect(resolveEnumTone("enums.invoiceStatus.draft")).toBe("neutral");
    expect(resolveEnumTone("enums.poStatus.sent")).toBe("info");
    expect(resolveEnumTone("enums.poStatus.confirmed")).toBe("info");
    expect(resolveEnumTone("enums.invoiceStatus.paid")).toBe("success");
    expect(resolveEnumTone("enums.poStatus.received")).toBe("success");
    expect(resolveEnumTone("widget.overdue")).toBe("danger");
    expect(resolveEnumTone("enums.x.failed")).toBe("danger");
    expect(resolveEnumTone("enums.poStatus.cancelled")).toBe("muted");
    expect(resolveEnumTone("enums.invoiceStatus.void")).toBe("muted");
  });

  it("ignores case and separators", () => {
    expect(resolveEnumTone("enums.billStatus.PAID")).toBe("success");
    expect(resolveEnumTone("enums.x.PENDING_APPROVAL")).toBe("warning");
    expect(resolveEnumTone("enums.x.inProgress")).toBe("info");
  });

  it("colours partial states amber", () => {
    expect(resolveEnumTone("enums.poStatus.partiallyReceived")).toBe(
      "warning",
    );
    expect(resolveEnumTone("widget.partlyPaid")).toBe("warning");
  });

  it("lets an explicit tone win", () => {
    expect(resolveEnumTone("enums.billStatus.RECEIVED", "info")).toBe("info");
  });

  it("leaves descriptive values uncoloured", () => {
    expect(resolveEnumTone("enums.leadSource.website")).toBeUndefined();
    expect(resolveEnumTone("widget.creditNote")).toBeUndefined();
    // inherited keys never match
    expect(resolveEnumTone("enums.x.constructor")).toBeUndefined();
  });
});

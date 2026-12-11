import { describe, expect, it } from "bun:test";

import { describeNonErrorRejection } from "./global-error-listeners";

describe("describeNonErrorRejection", () => {
  it("extracts non-enumerable name, message, code and stack from DOMException-like objects", () => {
    const domLike: Record<string, string | number> = {};
    Object.defineProperty(domLike, "name", {
      value: "InvalidStateError",
      enumerable: false,
    });
    Object.defineProperty(domLike, "message", {
      value: "The operation is insecure.",
      enumerable: false,
    });
    Object.defineProperty(domLike, "code", {
      value: 11,
      enumerable: false,
    });
    Object.defineProperty(domLike, "stack", {
      value: "InvalidStateError: The operation is insecure.\n    at test:1:1",
      enumerable: false,
    });

    const details = describeNonErrorRejection(domLike);
    expect(details.summary).toBe(
      "InvalidStateError: The operation is insecure.",
    );
    expect(details.reasonName).toBe("InvalidStateError");
    expect(details.reasonCode).toBe(11);
    expect(details.reasonStack).toContain("InvalidStateError");
  });

  it("extracts event type and class name from DOM Event rejections instead of '{}'", () => {
    const eventLike: Record<string, string> = {};
    Object.defineProperty(eventLike, "type", {
      value: "error",
      enumerable: false,
    });
    const details = describeNonErrorRejection(eventLike);
    expect(details.summary).toBe("Object(type=error)");
    expect(details.reasonEventType).toBe("error");
    expect(details.reasonKeys).toBe("type");
  });

  it("records empty plain objects without throwing", () => {
    const details = describeNonErrorRejection({});
    expect(details.summary).toBe("{}");
    expect(details.reasonType).toBe("object");
    expect(details.reasonClass).toBe("Object");
    expect(details.reasonKeys).toBeNull();
  });
});

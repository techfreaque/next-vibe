import { expect, it } from "bun:test";

import {
  viewImageReferenceSchema,
  viewImageToolReferenceSchema,
} from "../../media/view-image/reference";
import { fetchUrlRejection, publicFetchUrlSchema } from "./public-url";

it("validates browser tool forms when URL.parse is unavailable", () => {
  const descriptor = Object.getOwnPropertyDescriptor(URL, "parse");
  Object.defineProperty(URL, "parse", { configurable: true, value: undefined });
  try {
    expect(publicFetchUrlSchema.safeParse("https://example.test/").success).toBe(
      true,
    );
    expect(fetchUrlRejection("not a URL")).toBe("invalid-url");
    expect(fetchUrlRejection("file:///example.html")).toBe("unsupported-protocol");
    expect(fetchUrlRejection("http://127.0.0.1/")).toBe("private-target");
    expect(
      viewImageReferenceSchema.safeParse("https://example.test/example.png")
        .success,
    ).toBe(true);
    expect(viewImageReferenceSchema.safeParse("not a URL").success).toBe(false);
    expect(
      viewImageToolReferenceSchema.safeParse("https://example.test/example.png")
        .success,
    ).toBe(false);
    expect(
      viewImageToolReferenceSchema.safeParse(
        "https://example.test/uploads/images/thread/image.md",
      ).success,
    ).toBe(true);
    expect(
      viewImageToolReferenceSchema.safeParse("/uploads/images/thread/image.md")
        .success,
    ).toBe(true);
  } finally {
    if (descriptor) {
      Object.defineProperty(URL, "parse", descriptor);
    } else {
      Reflect.deleteProperty(URL, "parse");
    }
  }
});

import { expect, it } from "bun:test";

import { userAgentProduct } from "./request-diagnostics";

it("names the leading product of a user agent without its version", () => {
  expect(userAgentProduct("Mozilla/5.0 (X11; Linux x86_64) Chrome/142.0")).toBe("Mozilla");
  expect(userAgentProduct("example-app/12 CFNetwork/1490.0.4 Darwin/23.2.0")).toBe("example-app");
  expect(userAgentProduct("Dart/3.5 (dart:io)")).toBe("Dart");
  expect(userAgentProduct("okhttp")).toBe("okhttp");
  expect(userAgentProduct("")).toBe("none");
  expect(userAgentProduct(null)).toBe("none");
  expect(userAgentProduct("(compatible; scanner)")).toBe("unparsed");
});

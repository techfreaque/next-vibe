import { describe, expect, it } from "bun:test";

import {
  userAgentFamily,
  userAgentProduct,
  userAgentShell,
} from "./request-diagnostics";

it("names the leading product of a user agent without its version", () => {
  expect(userAgentProduct("Mozilla/5.0 (X11; Linux x86_64) Chrome/142.0")).toBe("Mozilla");
  expect(userAgentProduct("example-app/12 CFNetwork/1490.0.4 Darwin/23.2.0")).toBe("example-app");
  expect(userAgentProduct("Dart/3.5 (dart:io)")).toBe("Dart");
  expect(userAgentProduct("okhttp")).toBe("okhttp");
  expect(userAgentProduct("")).toBe("none");
  expect(userAgentProduct(null)).toBe("none");
  expect(userAgentProduct("(compatible; scanner)")).toBe("unparsed");
});

describe("userAgentShell", () => {
  it("names WebViews and in-app browsers by fixed category", () => {
    expect(userAgentShell(null)).toBe("none");
    expect(
      userAgentShell(
        "Mozilla/5.0 (Linux; Android 14; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe("android-webview");
    expect(
      userAgentShell(
        "Mozilla/5.0 (Linux; Android 14; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 350.0.0.0",
      ),
    ).toBe("instagram");
    expect(
      userAgentShell(
        "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe("browser");
  });
});

it("does not take an Ubuntu browser for a Bun script", () => {
  expect(
    userAgentFamily(
      "Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0",
    ),
  ).toBe("firefox");
  expect(userAgentFamily("Bun/1.4.4")).toBe("script");
});

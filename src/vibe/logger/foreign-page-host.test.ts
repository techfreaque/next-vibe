import { describe, expect, it } from "vitest";

import { foreignPageHost } from "./client-context";
import { CLIENT_LOG_FINGERPRINT_IGNORE_KEYS } from "./error-monitor/client-log/fingerprint-keys";

const APP = "https://example.com";

describe("host of a page of ours that runs elsewhere", () => {
  it("names a web proxy or a copy", () => {
    expect(foreignPageHost("proxy.example.net", APP)).toBe("proxy.example.net");
    expect(foreignPageHost("example.com.proxy.example.net", APP)).toBe(
      "example.com.proxy.example.net",
    );
  });

  it("stays empty on our own host, with and without www", () => {
    expect(foreignPageHost("example.com", APP)).toBeNull();
    expect(foreignPageHost("www.example.com", APP)).toBeNull();
    expect(foreignPageHost("", APP)).toBeNull();
  });

  it("does not split an error group by host", () => {
    expect(CLIENT_LOG_FINGERPRINT_IGNORE_KEYS.has("foreignHost")).toBe(true);
  });
});

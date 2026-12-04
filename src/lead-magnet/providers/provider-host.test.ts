import { describe, expect, it } from "bun:test";

import { findUnsafeProviderHost, isBareHostname } from "./provider-host";

describe("isBareHostname", () => {
  it.each(["acme.myshopify.com", "api.mapp.com", "app3.salesmanago.pl", "x"])(
    "accepts %s",
    (host) => {
      expect(isBareHostname(host)).toBe(true);
    },
  );

  it.each([
    "127.0.0.1:2019",
    "evil.com/#",
    "evil.com/path?x=",
    "user@internal.host",
    "internal.host:6379",
    "[::1]",
    "-bad.com",
    "bad..com",
    "",
    "a b.com",
  ])("rejects %s", (host) => {
    expect(isBareHostname(host)).toBe(false);
  });
});

describe("findUnsafeProviderHost", () => {
  it("passes credentials without host fields", async () => {
    expect(await findUnsafeProviderHost({ klaviyoApiKey: "k" })).toBeNull();
  });

  it("names the host credential that would steer the request elsewhere", async () => {
    expect(
      await findUnsafeProviderHost({
        mappUsername: "u",
        mappDomain: "10.88.0.1:9000/minio/admin#",
      }),
    ).toBe("mappDomain");
    expect(
      await findUnsafeProviderHost({ emarsysSubDomain: "x.evil.test/#" }),
    ).toBe("emarsysSubDomain");
  });
});

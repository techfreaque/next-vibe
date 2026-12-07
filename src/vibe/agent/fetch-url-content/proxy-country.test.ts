import { expect, it } from "bun:test";

import { proxyCountryForHost } from "./proxy-country";

it("maps country-code hosts to Scrappey proxy countries", () => {
  expect(proxyCountryForHost("www.example.com.tr")).toBe("Turkey");
  expect(proxyCountryForHost("WWW.BUND.DE.")).toBe("Germany");
  expect(proxyCountryForHost("gov.uk")).toBe("UnitedKingdom");
  expect(proxyCountryForHost("example.jo")).toBe("HashemiteKingdomofJordan");
});

it("leaves generic and generic-use country TLDs on the default pool", () => {
  for (const host of [
    "example.com",
    "example.org",
    "startup.io",
    "brand.co",
    "about.me",
    "news.ai",
    "localhost",
    "constructor",
    "hasownproperty",
  ]) {
    expect(proxyCountryForHost(host)).toBeUndefined();
  }
});

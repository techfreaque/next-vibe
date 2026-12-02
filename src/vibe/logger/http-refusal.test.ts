import { expect, it } from "bun:test";

import {
  type HttpCaller,
  httpRefusalFingerprint,
  httpRefusalMetadata,
} from "./http-refusal";

function caller(ip: string, userId: string | null = null): HttpCaller {
  return {
    ip,
    ipSource: "ha-edge",
    userId,
    leadId: null,
    presentedLeadId: null,
    userAgentFamily: "chrome",
    cookieHeaderPresent: false,
    sessionCookiePresent: false,
    leadCookiePresent: false,
    authorizationPresent: false,
    reportedPageBuildId: null,
  };
}

const shape = ["POST", "analytics/web-vitals", "missing", "telemetry", "chrome"];

it("keeps one group per refusal shape across callers and keeps the caller in the sample", () => {
  const a = httpRefusalMetadata("middleware-identity", caller("203.0.113.1"), undefined, shape);
  const b = httpRefusalMetadata("middleware-identity", caller("203.0.113.2", "u"), undefined, shape);
  expect(httpRefusalFingerprint([a])).toBe(httpRefusalFingerprint([b]));
  expect(b.httpCaller.ip).toBe("203.0.113.2");
  const other = httpRefusalMetadata("middleware-identity", caller("203.0.113.1"), undefined, [
    "GET",
    ...shape.slice(1),
  ]);
  expect(httpRefusalFingerprint([other])).not.toBe(httpRefusalFingerprint([a]));
});

it("still groups per caller when no shape is given", () => {
  const a = httpRefusalMetadata("http-403:x", caller("203.0.113.1"));
  const b = httpRefusalMetadata("http-403:x", caller("203.0.113.2"));
  expect(httpRefusalFingerprint([a])).not.toBe(httpRefusalFingerprint([b]));
});

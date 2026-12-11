/**
 * MX-IP screen and mail-network keys (fixture resolvers, no real DNS).
 */

import { afterEach, describe, expect, it } from "vitest";

import {
  hasDisposableMx,
  mailNetworkKey,
  setMxResolverForTests,
  signupDomainStatus,
} from "./disposable-mx";
import { DISPOSABLE_MX_IPS } from "./disposable-mx-hosts";

const [listedIp = ""] = DISPOSABLE_MX_IPS;
const OWN_IP = "203.0.113.25";

/** Every domain runs its own mail.<domain> host, as rotating farms do */
function perDomainMx(addresses: Record<string, string[]>): void {
  setMxResolverForTests(
    async (domain) =>
      domain.endsWith("gmail.test") ? ["alt1.aspmx.l.google.com"] : [`mail.${domain}`],
    async (host) => addresses[host] ?? [],
  );
}

afterEach(() => setMxResolverForTests(null));

describe("disposable MX IPs", () => {
  it("treats a per-domain MX host on a listed IP as disposable", async () => {
    perDomainMx({ "mail.farm-a.example": [listedIp] });
    expect(await signupDomainStatus("farm-a.example")).toBe("disposable");
    expect(await hasDisposableMx("farm-a.example")).toBe(true);
  });

  it("accepts self-run servers on other IPs and fails open on address errors", async () => {
    perDomainMx({ "mail.own.example": [OWN_IP] });
    expect(await signupDomainStatus("own.example")).toBe("ok");
    setMxResolverForTests(
      async () => ["mail.own.example"],
      async () => Promise.reject(new Error("SERVFAIL")),
    );
    expect(await signupDomainStatus("own.example")).toBe("ok");
  });
});

describe("mail network keys", () => {
  it("gives domains on one self-run server the same key", async () => {
    perDomainMx({
      "mail.farm-a.example": [OWN_IP],
      "mail.farm-b.example": ["203.0.113.40", OWN_IP],
      "mail.other.example": ["198.51.100.7"],
    });
    expect(await mailNetworkKey("farm-a.example")).toBe(`mx:${OWN_IP}`);
    expect(await mailNetworkKey("farm-b.example")).toBe(`mx:${OWN_IP}`);
    expect(await mailNetworkKey("other.example")).toBe("mx:198.51.100.7");
  });

  it("never keys major providers or unresolved MX", async () => {
    perDomainMx({ "alt1.aspmx.l.google.com": [OWN_IP] });
    expect(await mailNetworkKey("team.gmail.test")).toBeNull();
    expect(await mailNetworkKey("silent.example")).toBeNull();
    setMxResolverForTests(async () => Promise.reject(new Error("timeout")));
    expect(await mailNetworkKey("farm-a.example")).toBeNull();
  });
});

/**
 * MX-IP screen and mail-network keys (fixture resolvers, no real DNS).
 */

import { afterEach, describe, expect, it } from "vitest";

import {
  hasDisposableMx,
  isUndeliverableEmail,
  mailNetworkKey,
  setMxResolverForTests,
  signupDomainStatus,
  type UndeliverableDomainReason,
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

  it("uses a single key for rotating domains on a listed temporary MX", async () => {
    setMxResolverForTests(async () => ["mx.smtp.is"]);
    expect(await mailNetworkKey("a.example")).toBe("mx-disposable:mx.smtp.is");
    expect(await mailNetworkKey("b.example")).toBe("mx-disposable:mx.smtp.is");
  });

  it("never keys major providers or unresolved MX", async () => {
    perDomainMx({ "alt1.aspmx.l.google.com": [OWN_IP] });
    expect(await mailNetworkKey("team.gmail.test")).toBeNull();
    expect(await mailNetworkKey("silent.example")).toBeNull();
    setMxResolverForTests(async () => Promise.reject(new Error("timeout")));
    expect(await mailNetworkKey("farm-a.example")).toBeNull();
  });

  it("links catch-all forwarding MX on farmed throwaway TLD families without sweeping regular domains or Google MX", async () => {
    setMxResolverForTests(async (domain) => {
      if (domain === "mixed.my.id") {
        return ["route1.mx.cloudflare.net", "alt1.aspmx.l.google.com"];
      }
      if (domain.startsWith("independent.")) {
        return ["mx1.improvmx.com"];
      }
      if (domain === "legit-google.my.id") {
        return ["alt1.aspmx.l.google.com"];
      }
      return ["route1.mx.cloudflare.net", "route2.mx.cloudflare.net"];
    });
    expect(await mailNetworkKey("wave-a.my.id")).toBe(
      "mx-fwd:cloudflare",
    );
    expect(await mailNetworkKey("wave-b.my.id")).toBe(
      "mx-fwd:cloudflare",
    );
    expect(await mailNetworkKey("wave-c.biz.id")).toBe(
      "mx-fwd:cloudflare",
    );
    expect(await mailNetworkKey("wave-d.web.id")).toBe(
      "mx-fwd:cloudflare",
    );
    // Regular domains on Cloudflare Email Routing are never linked together.
    expect(await mailNetworkKey("personal-site.example")).toBeNull();
    // A .my.id domain backed by a real mailbox provider (Google) is not linked.
    expect(await mailNetworkKey("legit-google.my.id")).toBeNull();
    expect(await mailNetworkKey("mixed.my.id")).toBeNull();
    expect(await mailNetworkKey("independent.biz.id")).toBe(
      "mx-fwd:improvmx:biz.id",
    );
    expect(await mailNetworkKey("independent.my.id")).toBe(
      "mx-fwd:improvmx:my.id",
    );
    // Signups are never blocked by this signal (only free-pool linked).
    expect(await signupDomainStatus("wave-a.my.id")).toBe("ok");
  });
});

describe("domains that cannot receive mail", () => {
  it("refuses a domain without MX even when it has an address record", async () => {
    // prod 2026-12-19 mail queue: iclound.com, sharefile.site, ghoat.com
    // (A records, no MX) held signup codes for days.
    setMxResolverForTests(async () => []);
    const reasons: UndeliverableDomainReason[] = [];
    expect(
      await signupDomainStatus(
        "parked.example",
        async () => true,
        (reason) => reasons.push(reason),
      ),
    ).toBe("undeliverable");
    expect(
      await signupDomainStatus(
        "gone.example",
        async () => false,
        (reason) => reasons.push(reason),
      ),
    ).toBe("undeliverable");
    expect(reasons).toEqual(["no-mx", "no-mx-or-address"]);
  });

  it("refuses an explicit null MX and fails open when the MX lookup errors", async () => {
    setMxResolverForTests(async () => ["."]);
    expect(await signupDomainStatus("nullmx.example")).toBe("undeliverable");
    setMxResolverForTests(async () => Promise.reject(new Error("SERVFAIL")));
    expect(await signupDomainStatus("flaky.example")).toBe("ok");
  });

  it("accepts a throwaway address and refuses one that cannot receive mail", async () => {
    setMxResolverForTests(async () => ["mx.smtp.is"]);
    expect(await isUndeliverableEmail("a@rotating.example")).toBe(false);
    expect(await isUndeliverableEmail("a@mailinator.com")).toBe(false);
    setMxResolverForTests(async () => []);
    expect(await isUndeliverableEmail("a@parked.example")).toBe(true);
    expect(await isUndeliverableEmail("no-domain")).toBe(true);
  });
});

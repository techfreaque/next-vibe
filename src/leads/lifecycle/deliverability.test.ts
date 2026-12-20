import { describe, expect, it, mock } from "bun:test";

import {
  createLifecycleDomainCheck,
  lifecycleDeliveryStatus,
} from "./deliverability";

describe("lifecycle mail domain checks", () => {
  it("uses the disposable lists before opening a socket", async () => {
    const mx = mock(async () => ["mx.example.com"]);
    const probe = mock(async () => true);
    const check = createLifecycleDomainCheck({
      mx,
      probe,
      disposableDomain: (domain) => domain === "listed.example",
      disposableMx: async () => true,
    });
    expect(await check("recipient@listed.example")).toBe("disposable");
    expect(mx).not.toHaveBeenCalled();
    expect(await check("recipient@other.example")).toBe("disposable");
    expect(probe).not.toHaveBeenCalled();
  });

  it("skips null MX, missing MX and A/AAAA, and failed DNS", async () => {
    const probe = mock(async () => true);
    const addresses = mock(async () => []);
    const check = createLifecycleDomainCheck({
      mx: async (domain) => {
        if (domain === "null.example") {
          return ["."];
        }
        return domain === "missing.example" ? [] : null;
      },
      addresses,
      probe,
      disposableMx: async () => false,
    });
    expect(await check("recipient@null.example")).toBe("unreachable");
    expect(await check("recipient@missing.example")).toBe("unreachable");
    expect(await check("recipient@dns-error.example")).toBe("unreachable");
    expect(addresses.mock.calls).toHaveLength(1);
    expect(probe).not.toHaveBeenCalled();
  });

  it("rejects unreachable MX, probes only public IPs, and shares concurrent checks by domain", async () => {
    const mx = mock(async () => ["mx.example.com"]);
    const probe = mock(async (_address: string) => false);
    const check = createLifecycleDomainCheck({
      mx,
      addresses: async () => ["127.0.0.1", "::ffff:7f00:1", "192.0.2.10"],
      probe,
      disposableMx: async () => false,
    });
    expect(await Promise.all([check("one@example.com"), check("two@EXAMPLE.COM")]))
      .toEqual(["unreachable", "unreachable"]);
    expect(await check("three@example.com")).toBe("unreachable");
    expect(mx.mock.calls).toHaveLength(1);
    expect(probe.mock.calls).toEqual([["192.0.2.10"]]);
  });

  it("accepts an implicit MX and a reachable backup MX", async () => {
    const check = createLifecycleDomainCheck({
      mx: async (domain) => domain === "implicit.example" ? [] : ["mx1.example", "mx2.example"],
      addresses: async (host) => host === "mx1.example" ? ["192.0.2.10"] : ["2001:db8::1"],
      probe: async (ip) => ip === "2001:db8::1",
      disposableMx: async () => false,
    });
    expect(await check("one@implicit.example")).toBe("reachable");
    expect(await check("one@backup.example")).toBe("reachable");
  });

  it("holds a recipient on a failed lookup without holding the whole domain", async () => {
    let mxUp = false;
    const mx = mock(async () => (mxUp ? ["mx.example.com"] : null));
    const check = createLifecycleDomainCheck({
      mx,
      addresses: async () => ["192.0.2.10"],
      probe: async () => true,
      disposableMx: async () => false,
    });
    expect(await check("one@flaky.example")).toBe("unreachable");
    mxUp = true;
    expect(await check("two@flaky.example")).toBe("reachable");
    expect(mx.mock.calls).toHaveLength(2);
  });

  it("does not cache a domain whose MX address lookups all failed", async () => {
    let dnsUp = false;
    const check = createLifecycleDomainCheck({
      mx: async () => ["mx.example.com"],
      addresses: async () => (dnsUp ? ["192.0.2.10"] : null),
      probe: async () => true,
      disposableMx: async () => false,
    });
    expect(await check("one@flaky.example")).toBe("unreachable");
    dnsUp = true;
    expect(await check("two@flaky.example")).toBe("reachable");
  });

  it("accepts mailbox-provider MX without opening a socket", async () => {
    const probe = mock(async () => false);
    const addresses = mock(async () => ["192.0.2.10"]);
    const check = createLifecycleDomainCheck({
      mx: async () => ["gmail-smtp-in.l.google.com", "alt1.gmail-smtp-in.l.google.com"],
      addresses,
      probe,
      disposableMx: async () => false,
    });
    expect(await check("recipient@gmail.com")).toBe("reachable");
    expect(probe).not.toHaveBeenCalled();
    expect(addresses).not.toHaveBeenCalled();
  });

  it("checks at most four uncached domains at once", async () => {
    let inFlight = 0;
    let peak = 0;
    const check = createLifecycleDomainCheck({
      mx: async () => {
        inFlight += 1;
        peak = Math.max(peak, inFlight);
        await new Promise((resolve) => setTimeout(resolve, 5));
        inFlight -= 1;
        return ["mx.example.com"];
      },
      addresses: async () => ["192.0.2.10"],
      probe: async () => true,
      disposableMx: async () => false,
    });
    const statuses = await Promise.all(
      Array.from({ length: 10 }, (_, i) => check(`r@d${String(i)}.example`)),
    );
    expect(statuses.every((status) => status === "reachable")).toBe(true);
    expect(peak).toBe(4);
  });
});

describe("proven delivery", () => {
  it("lets a confirmed address through a failed probe, never a disposable one", () => {
    expect(lifecycleDeliveryStatus("unreachable", true)).toBe("reachable");
    expect(lifecycleDeliveryStatus("unreachable", false)).toBe("unreachable");
    expect(lifecycleDeliveryStatus("disposable", true)).toBe("disposable");
    expect(lifecycleDeliveryStatus("reachable", false)).toBe("reachable");
  });
});

import { describe, expect, it, mock } from "bun:test";

import { createLifecycleDomainCheck } from "./deliverability";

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
});

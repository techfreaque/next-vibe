import { describe, expect, it } from "bun:test";

import { buildAsnTable, decodeAsnTable, encodeAsnTable } from "./compact";
import { classifyIpNetwork, parseNetworkRanges } from "./network";
import { decodeNetworkFeed, encodeNetworkRanges, makeNetworkFeed, networkFeedPrefixes, networkFeedSources } from "./network-feeds";

describe("offline IP network classification", () => {
  it("uses verified ASN defaults and gives specific egress ranges precedence", async () => {
    const table = await buildAsnTable([
      "192.0.2.0,192.0.2.63,11071,InfoWest",
      "192.0.2.64,192.0.2.127,54994,Meteverse Limited",
      "192.0.2.128,192.0.2.191,55256,Netskope Inc",
      "192.0.2.192,192.0.2.255,400287,City Network",
    ].join("\n"), () => true, true);
    expect(classifyIpNetwork(table, [], "192.0.2.1").kind).toBe("residential");
    expect(classifyIpNetwork(table, [], "192.0.2.65")).toMatchObject({
      kind: "hosting",
      hosting: true,
    });
    expect(classifyIpNetwork(table, [], "192.0.2.129")).toMatchObject({
      kind: "proxy",
      hosting: false,
    });
    expect(classifyIpNetwork(table, [], "192.0.2.193").kind).toBe("unknown");
    const ranges = parseNetworkRanges(["192.0.2.128/27"]);
    expect(ranges).not.toBeNull();
    if (ranges) {
      expect(classifyIpNetwork(table, [{ kind: "relay", ranges, operator: null }], "192.0.2.129")).toMatchObject({
        kind: "relay",
        hosting: false,
      });
    }
  });

  it("round trips the whole ASN catalog and reads the legacy hosting-only snapshot", async () => {
    const csv = [
      '192.0.2.0,192.0.2.63,25820,"IT7 Networks, Inc."',
      "192.0.2.64,192.0.2.127,23693,PT Telekomunikasi Selular",
      "192.0.2.128,192.0.2.191,7922,Comcast Cable Communications",
      "192.0.2.192,192.0.2.255,44709,OMC",
    ].join("\n");
    const table = decodeAsnTable(encodeAsnTable(await buildAsnTable(csv, () => true, true)));
    expect(classifyIpNetwork(table, [], "::ffff:192.0.2.33")).toEqual({
      kind: "hosting", operator: "IT7 Networks, Inc.", asn: 25820, hosting: true,
    });
    expect(classifyIpNetwork(table, [], "::ffff:c000:221").asn).toBe(25820);
    expect(classifyIpNetwork(table, [], "192.0.2.127").kind).toBe("mobile");
    expect(classifyIpNetwork(table, [], "192.0.2.128").kind).toBe("residential");
    expect(classifyIpNetwork(table, [], "192.0.2.200").operator).toBe("OMC Cloud / Kamatera");
    expect(classifyIpNetwork(table, [], "192.0.3.0").kind).toBe("unknown");
    const legacy = decodeAsnTable(encodeAsnTable(await buildAsnTable(csv)));
    expect(classifyIpNetwork(legacy, [], "192.0.2.33").kind).toBe("hosting");
    expect(classifyIpNetwork(legacy, [], "192.0.2.64").kind).toBe("unknown");
  });

  it("uses exact IPv6 relay ranges and never treats private egress as hosting", async () => {
    const apple = networkFeedSources[0];
    const csv = "2001:db8::,2001:db8:0:ffff:ffff:ffff:ffff:ffff,25820,IT7";
    const table = await buildAsnTable(csv, () => true, true);
    const ranges = parseNetworkRanges(["2001:db8::a/127"]);
    expect(ranges).not.toBeNull();
    if (!ranges) {
      return;
    }
    const feed = decodeNetworkFeed(apple, encodeNetworkRanges({ ...apple, ranges }));
    expect(feed).not.toBeNull();
    if (!feed) {
      return;
    }
    expect(classifyIpNetwork(table, [feed], "2001:db8::b")).toEqual({
      kind: "relay", operator: "iCloud Private Relay", asn: 25820, hosting: false,
    });
    expect(classifyIpNetwork(table, [feed], "2001:db8::c").kind).toBe("hosting");
  });

  it("keeps measured proxy exits when a source row has no exit IP", () => {
    const source = networkFeedSources[2];
    const measured = Array.from({ length: source.min }, (_, index) => ({
      exit_ip: `203.0.113.${index + 1}`,
    }));
    const unmeasured = { host: "198.51.100.1", exit_ip: null };
    const prefixes = networkFeedPrefixes(
      source,
      JSON.stringify([...measured, unmeasured]),
    );
    expect(prefixes).toEqual(measured.map(({ exit_ip }) => exit_ip));
    const feed = makeNetworkFeed(source, prefixes);
    expect(feed).not.toBeNull();
    if (feed) {
      expect(classifyIpNetwork(null, [feed], measured[0]?.exit_ip).kind).toBe("proxy");
      expect(classifyIpNetwork(null, [feed], unmeasured.host).kind).toBe("unknown");
    }
    expect(
      makeNetworkFeed(
        source,
        networkFeedPrefixes(source, JSON.stringify([...measured.slice(1), unmeasured])),
      ),
    ).toBeNull();
    expect(networkFeedPrefixes(source, JSON.stringify([{ exit_ip: 1 }]))).toEqual([]);
  });

  it("rejects malformed or incomplete lists and filters AWS to EC2", () => {
    expect(parseNetworkRanges(["172.16.0.0/0"])).toBeNull();
    expect(parseNetworkRanges(["2001:db8::1/64"])).toBeNull();
    expect(parseNetworkRanges(["203.0.113.1/32/"])).toBeNull();
    expect(makeNetworkFeed(networkFeedSources[0], [])).toBeNull();
    const aws = networkFeedSources.find(({ id }) => id === "aws-ec2");
    expect(aws).toBeDefined();
    if (aws) {
      expect(networkFeedPrefixes(aws, JSON.stringify({
        prefixes: [
          { ip_prefix: "192.0.2.0/24", service: "EC2" },
          { ip_prefix: "198.51.100.0/24", service: "CLOUDFRONT" },
        ],
        ipv6_prefixes: [],
      }))).toEqual(["192.0.2.0/24"]);
    }
  });

  it("takes whole networks from the datacenter ASN list, never a carrier", async () => {
    const source = networkFeedSources.find(
      ({ id }) => id === "x4b-datacenter-asns",
    );
    expect(source).toBeDefined();
    if (!source) {
      return;
    }
    const listed = [
      "AS137409 # Global Secure Layer",
      "AS31242 # P4",
      ...Array.from({ length: source.min }, (_, index) => `AS${900000 + index}`),
    ].join("\n");
    const made = makeNetworkFeed(source, networkFeedPrefixes(source, listed));
    const feed = made && decodeNetworkFeed(source, encodeNetworkRanges(made));
    expect(feed).not.toBeNull();
    if (!feed) {
      return;
    }
    const table = await buildAsnTable(
      [
        "192.0.2.0,192.0.2.127,137409,GSL Networks Pty LTD",
        "192.0.2.128,192.0.2.255,31242,P4 Sp. z o.o.",
      ].join("\n"),
      () => true,
      true,
    );
    expect(classifyIpNetwork(table, [], "192.0.2.1").hosting).toBe(false);
    expect(classifyIpNetwork(table, [feed], "192.0.2.1")).toMatchObject({
      kind: "hosting",
      hosting: true,
      operator: "GSL Networks Pty LTD",
    });
    expect(classifyIpNetwork(table, [feed], "192.0.2.129").hosting).toBe(false);
  });
});

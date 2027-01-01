import { parseIp } from "next-vibe/identity/lead/ip-key";
import { z } from "zod";

import { type NetworkFeed, parseNetworkRanges } from "./network";

const awsSchema = z.object({
  prefixes: z.array(z.object({ ip_prefix: z.string(), service: z.string() })),
  ipv6_prefixes: z.array(
    z.object({ ipv6_prefix: z.string(), service: z.string() }),
  ),
});
const gcpSchema = z.object({
  prefixes: z.array(
    z.union([
      z
        .object({ ipv4Prefix: z.string() })
        .transform(({ ipv4Prefix }) => ipv4Prefix),
      z
        .object({ ipv6Prefix: z.string() })
        .transform(({ ipv6Prefix }) => ipv6Prefix),
    ]),
  ),
});
const oracleSchema = z.object({
  regions: z.array(
    z.object({
      cidrs: z.array(z.object({ cidr: z.string(), tags: z.array(z.string()) })),
    }),
  ),
});
const proxySchema = z.array(z.object({ exit_ip: z.string().nullable() }));

/** Ordered by specificity of the evidence. Cloudflare's geofeed covers
 * shared egress including WARP and Gateway, so it cannot identify WARP alone. */
export const networkFeedSources = [
  {
    id: "apple-relay",
    file: "apple",
    kind: "relay",
    operator: "iCloud Private Relay",
    min: 1000,
    daily: true,
    url: "https://mask-api.icloud.com/egress-ip-ranges.csv",
  },
  {
    id: "tor-exits",
    file: "tor",
    kind: "tor",
    operator: null,
    min: 50,
    daily: false,
    url: "https://check.torproject.org/torbulkexitlist",
  },
  {
    id: "open-proxy",
    file: "proxy",
    kind: "proxy",
    operator: null,
    min: 20,
    daily: false,
    url: "https://raw.githubusercontent.com/monosans/proxy-list/main/proxies.json",
  },
  {
    id: "cloudflare-egress",
    file: "cloudflare",
    kind: "relay",
    operator: "Cloudflare",
    min: 1000,
    daily: true,
    url: "https://api.cloudflare.com/local-ip-ranges.csv",
  },
  {
    id: "x4b-vpn-v4",
    file: "vpn4",
    kind: "vpn",
    operator: null,
    min: 50,
    daily: true,
    url: "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/ipv4.txt",
  },
  {
    id: "x4b-vpn-v6",
    file: "vpn6",
    kind: "vpn",
    operator: null,
    min: 20,
    daily: true,
    url: "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/output/vpn/ipv6.txt",
  },
  {
    id: "aws-ec2",
    file: "aws",
    kind: "hosting",
    operator: "Amazon EC2",
    min: 100,
    daily: true,
    url: "https://ip-ranges.amazonaws.com/ip-ranges.json",
  },
  {
    id: "google-cloud",
    file: "gcp",
    kind: "hosting",
    operator: "Google Cloud",
    min: 50,
    daily: true,
    url: "https://www.gstatic.com/ipranges/cloud.json",
  },
  {
    id: "oracle-cloud",
    file: "oracle",
    kind: "hosting",
    operator: "Oracle Cloud",
    min: 50,
    daily: true,
    url: "https://docs.oracle.com/en-us/iaas/tools/public_ip_ranges.json",
  },
  {
    id: "x4b-datacenter-asns",
    file: "datacenter-asns",
    kind: "hosting",
    operator: null,
    min: 500,
    daily: true,
    url: "https://raw.githubusercontent.com/X4BNet/lists_vpn/main/input/datacenter/ASN.txt",
  },
] as const satisfies readonly (Pick<NetworkFeed, "kind" | "operator"> & {
  id: string;
  file: string;
  min: number;
  daily: boolean;
  url: string;
})[];

export type NetworkFeedSource = (typeof networkFeedSources)[number];

export function networkFeedPrefixes(
  source: NetworkFeedSource,
  raw: string,
): string[] {
  switch (source.id) {
    case "aws-ec2": {
      const payload = awsSchema.safeParse(JSON.parse(raw)).data;
      return payload
        ? [
            ...payload.prefixes
              .filter(({ service }) => service === "EC2")
              .map(({ ip_prefix }) => ip_prefix),
            ...payload.ipv6_prefixes
              .filter(({ service }) => service === "EC2")
              .map(({ ipv6_prefix }) => ipv6_prefix),
          ]
        : [];
    }
    case "oracle-cloud":
      return (
        oracleSchema
          .safeParse(JSON.parse(raw))
          .data?.regions.flatMap(({ cidrs }) =>
            cidrs
              .filter(({ tags }) => tags.includes("OCI"))
              .map(({ cidr }) => cidr),
          ) ?? []
      );
    case "google-cloud":
      return gcpSchema.safeParse(JSON.parse(raw)).data?.prefixes ?? [];
    case "x4b-datacenter-asns":
      return Array.from(raw.matchAll(/^AS(\d+)\b/gmu), ([, asn]) => asn ?? "");
    case "open-proxy":
      return (
        proxySchema
          .safeParse(JSON.parse(raw))
          .data?.map(({ exit_ip }) => exit_ip)
          .filter((ip): ip is string => ip !== null && parseIp(ip) !== null) ??
        []
      );
    default:
      return raw
        .split(/\r?\n/u)
        .map((line) => (line.split(",", 1)[0] ?? "").trim())
        .filter((line) => line && !line.startsWith("#"));
  }
}

export function makeNetworkFeed(
  source: NetworkFeedSource,
  prefixes: readonly string[],
): NetworkFeed | null {
  if (prefixes.length < source.min) {
    return null;
  }
  const feed = { kind: source.kind, operator: source.operator };
  if (source.id === "x4b-datacenter-asns") {
    return {
      ...feed,
      ranges: { v4: [], v6: [] },
      asns: new Set(prefixes.map(Number)),
    };
  }
  const ranges = parseNetworkRanges(prefixes);
  return ranges ? { ...feed, ranges } : null;
}

const rangeSchema = z.tuple([
  z.string().regex(/^[0-9a-f]{1,32}$/u),
  z.string().regex(/^[0-9a-f]{1,32}$/u),
]);
const storedFeedSchema = z.object({
  v4: z.array(rangeSchema),
  v6: z.array(rangeSchema),
  asns: z.array(z.number().int().positive()).optional(),
});

function encodeRanges(items: NetworkFeed["ranges"]["v4"]): string[][] {
  return items.map(({ start, end }) => [start.toString(16), end.toString(16)]);
}

export function encodeNetworkRanges({ ranges, asns }: NetworkFeed): string {
  return JSON.stringify({
    v4: encodeRanges(ranges.v4),
    v6: encodeRanges(ranges.v6),
    ...(asns && { asns: [...asns] }),
  });
}

export function decodeNetworkFeed(
  source: NetworkFeedSource,
  data: string,
): NetworkFeed | null {
  const parsed = storedFeedSchema.safeParse(JSON.parse(data));
  if (
    !parsed.success ||
    !(
      parsed.data.v4.length ||
      parsed.data.v6.length ||
      parsed.data.asns?.length
    )
  ) {
    return null;
  }
  const decode = (items: typeof parsed.data.v4): NetworkFeed["ranges"]["v4"] =>
    items.map(([start, end]) => ({
      start: BigInt(`0x${start}`),
      end: BigInt(`0x${end}`),
    }));
  return {
    kind: source.kind,
    operator: source.operator,
    ranges: { v4: decode(parsed.data.v4), v6: decode(parsed.data.v6) },
    ...(parsed.data.asns && { asns: new Set(parsed.data.asns) }),
  };
}

export function networkFeedId(source: NetworkFeedSource): string {
  return `network-${source.id}`;
}

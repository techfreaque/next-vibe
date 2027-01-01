import { describe, expect, it } from "bun:test";

import {
  buildAsnTable,
  decodeAsnTable,
  encodeAsnTable,
  lookupHostingAsn,
  lookupHostingSubnetAsn,
} from "./compact";
import { isHostingAsn, isNonHostingAsn } from "./hosting-asns";

describe("hosting / VPN ASN classification", () => {
  it("never classifies mobile carriers or residential ISPs as hosting / VPN", () => {
    const carriers: ReadonlyArray<readonly [number, string]> = [
      [29465, "MTN NIGERIA Communication limited"],
      [36873, "Airtel Networks Limited"],
      [37643, "MTN Congo"],
      [328309, "Globacom Limited"],
      [37148, "Emerging Markets Telecommunication Services (9mobile)"],
      [33771, "Safaricom Limited"],
      [16637, "MTN S.A."],
      [29975, "Vodacom"],
      [3320, "Deutsche Telekom AG"],
      [3209, "Vodafone GmbH"],
      [6805, "Telefonica Germany GmbH & Co. OHG"],
      [7922, "Comcast Cable Communications, LLC"],
      [20057, "AT&T Mobility LLC"],
      [21928, "T-Mobile USA, Inc."],
      [22394, "Cellco Partnership DBA Verizon Wireless"],
      [55836, "Reliance Jio Infocomm Limited"],
      [24560, "Bharti Airtel Ltd."],
      [3215, "Orange S.A."],
      [12576, "EE Limited"],
      [2856, "British Telecommunications PLC"],
      [36920, "KKON Technologies Ltd"],
      [37170, "University of Lagos"],
      [327784, "Fidelity Bank PLC"],
    ];
    for (const [asn, org] of carriers) {
      expect(isNonHostingAsn(asn)).toBe(true);
      expect(isHostingAsn(asn, org)).toBe(false);
      // Even without an org string (e.g. ASN-only lookup), never hosting.
      expect(isHostingAsn(asn)).toBe(false);
    }
  });

  it("keeps browser VPN exits and possible home providers off the feed's list", () => {
    // Every number here is on a datacenter list we load.
    for (const asn of [
      205016, 39832, 29119, 52465, 58065, 63865, 197226, 197706,
    ]) {
      expect(isHostingAsn(asn, "", true)).toBe(false);
    }
  });

  it("excludes unlisted mobile/residential carrier org names while keeping hosting/VPN", () => {
    expect(isHostingAsn(64501, "Example Mobile Wireless Ltd")).toBe(false);
    expect(isHostingAsn(64502, "Regional Broadband Cable Corp")).toBe(false);
    expect(isHostingAsn(64503, "National University Network")).toBe(false);
    // Explicit hosting / VPN networks remain classified as hosting / VPN.
    expect(isHostingAsn(16276, "OVH SAS")).toBe(true);
    expect(isHostingAsn(39351, "31173 Services AB")).toBe(true);
    expect(isHostingAsn(24940, "Hetzner Online GmbH")).toBe(true);
    expect(isHostingAsn(14061, "DigitalOcean, LLC")).toBe(true);
    expect(isHostingAsn(16509, "Amazon.com, Inc.")).toBe(true);
    expect(isHostingAsn(199524, "G-Core Labs S.A.")).toBe(true);
    expect(isHostingAsn(64510, "Example VPS Hosting LLC")).toBe(true);
    expect(isHostingAsn(64511, "Mobile VPS Hosting LLC")).toBe(true);
  });

  it("drops excluded mobile carriers even from a pre-existing stored binary ASN table", async () => {
    const csv = [
      '105.112.0.0,105.112.255.255,29465,"MTN NIGERIA Communication limited"',
      '198.18.10.0,198.18.10.127,16276,"OVH SAS"',
      '2001:db8:2946::,2001:db8:2946:ffff::,29465,"MTN NIGERIA Communication limited"',
    ].join("\n");
    // Simulate a legacy binary table built before 29465 was excluded.
    const legacyTable = await buildAsnTable(csv, () => true);
    const decoded = decodeAsnTable(encodeAsnTable(legacyTable));
    expect(decoded).not.toBeNull();
    if (!decoded) {
      return;
    }
    expect(lookupHostingAsn(decoded, "105.112.1.5")).toBeNull();
    expect(lookupHostingSubnetAsn(decoded, "105.112.1.5")).toBeNull();
    expect(lookupHostingAsn(decoded, "2001:db8:2946::1")).toBeNull();
    // Genuine hosting ranges in the same table still resolve.
    expect(lookupHostingAsn(decoded, "198.18.10.10")).toBe(16276);
    expect(lookupHostingSubnetAsn(decoded, "198.18.10.200")).toBe(16276);

    // Fresh table builds omit 29465 altogether.
    const freshTable = await buildAsnTable(csv);
    expect(lookupHostingAsn(freshTable, "105.112.1.5")).toBeNull();
    expect(lookupHostingAsn(freshTable, "198.18.10.10")).toBe(16276);
  });
});

describe("2026-12-18 farm networks", () => {
  it("classifies the cloud and proxy networks of the gmail signup batch as hosting", () => {
    for (const [asn, org] of [
      [31898, "Oracle Corporation"],
      [200373, "3xK Tech GmbH"],
      [21743, "Atlas Networks Corporation"],
      [41745, "Ilia Baikov"],
      [197540, "netcup GmbH"],
      [214996, "netcup GmbH"],
      [14956, "RouterHosting LLC"],
      [29222, "Infomaniak Network SA"],
    ] as const) {
      expect(isHostingAsn(asn, org)).toBe(true);
    }
    // Residential ISPs in the same batch stay residential.
    expect(isHostingAsn(6079, "RCN")).toBe(false);
    expect(isHostingAsn(22773, "Cox Communications Inc.")).toBe(false);
  });
});

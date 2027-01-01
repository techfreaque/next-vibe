import { describe, expect, test } from "bun:test";

import { site } from "../../site";
import { CloudNameState } from "../enum";
import {
  checkInstanceName,
  instanceUrl,
  normalizeInstanceDomain,
  normalizeInstanceName,
} from "./address";

describe("name in the address", () => {
  test("accepts plain names", () => {
    for (const name of ["muster", "muster-gmbh", "a1b", "x".repeat(40)]) {
      expect(checkInstanceName(name)).toBeNull();
    }
  });

  test("is typed in any case", () => {
    expect(normalizeInstanceName(" Muster-GmbH ")).toBe("muster-gmbh");
  });

  test("refuses what no host name may be", () => {
    for (const name of ["", "ab", "-abc", "abc-", "a_b", "a.b", "müller", "xn--abc", "a b", "x".repeat(41)]) {
      expect(checkInstanceName(name)).toBe(CloudNameState.INVALID);
    }
  });

  test("answers for reserved names as for taken ones", () => {
    for (const name of ["www", "mail", "api", "admin", "status"]) {
      expect(checkInstanceName(name)).toBe(CloudNameState.TAKEN);
    }
  });
});

describe("domain of an instance", () => {
  test("stores the host only", () => {
    expect(normalizeInstanceDomain(`muster.${site.domain}`)).toBe(`muster.${site.domain}`);
    expect(normalizeInstanceDomain(" https://KI.Example.com ")).toBe("ki.example.com");
    expect(normalizeInstanceDomain("ki.müller.de")).toBe("ki.xn--mller-kva.de");
    expect(instanceUrl(`muster.${site.domain}`)).toBe(`https://muster.${site.domain}/`);
  });

  test("refuses everything else", () => {
    for (const value of [
      "",
      "localhost",
      "http://ki.example.com",
      "javascript:alert(1)",
      "//ki.example.com",
      "ki.example.com/path",
      "ki.example.com?x=1",
      "ki.example.com#x",
      "ki.example.com:8443",
      "user@ki.example.com",
      "ki.example.com\\@evil.example",
      "192.0.2.1",
      "0x7f.1",
      "[::1]",
      "ki..example.com",
      "ki.example.com.",
      site.domain,
      `www.${site.domain}`,
    ]) {
      expect([value, normalizeInstanceDomain(value)]).toEqual([value, null]);
    }
  });
});

import "server-only";

import { randomBytes, randomUUID } from "node:crypto";
import { resolve4, resolve6, resolveMx } from "node:dns/promises";
import { mkdir, rename, writeFile } from "node:fs/promises";
import { isIP } from "node:net";
import { dirname } from "node:path";

import { z } from "zod";

import { isOptedOut, type OutreachLedger } from "./ledger";
import { probeAddress } from "./protocol";
import { readOptional } from "./state";

const syntax = /^[A-Za-z0-9._%+'-]{1,64}@([A-Za-z0-9-]+\.)+[A-Za-z]{2,24}$/;
const junkLocal =
  /^(no-?reply|do-?not-?reply|donotreply|mailer-daemon|postmaster|abuse|root|test|example|user|name|email|your-?email)$/i;
const junkDomain =
  /(^|\.)(example\.(com|org|net)|test\.com|localhost|invalid|email\.com|domain\.com|yourdomain\.\w+|sentry\.io|wixpress\.com)$/i;
const parkedMx =
  /parkingcrew|sedoparking|sedo\.com|bodis|above\.com|parklogic|dan\.com|afternic|hugedomains|registrar-servers\.com|h-email\.net|mail\.protection\.outlook\.com\.invalid/i;
const microsoftMx = /(?:^|\.)(protection\.outlook\.com|outlook\.com)\.?$/i;
const microsoftConsumer = /^(hotmail|outlook|live|msn)\./;
const verificationStatus = z.enum(["verified", "unverified", "fail"]);
const cacheEntry = z.object({
  status: verificationStatus,
  ts: z.number(),
  reason: z.string().optional(),
});
const ttl = { fail: 14, verified: 3, unverified: 1 };

export interface VerificationResult {
  domainFailure?: boolean;
  status: z.infer<typeof verificationStatus>;
  reason:
    | "syntax"
    | "optOut"
    | "junk"
    | "bounced"
    | "cache"
    | "offline"
    | "dnsUnavailable"
    | "noMx"
    | "parked"
    | "confirmed"
    | "nonexistent"
    | "catchAll"
    | "inconclusive"
    | "domainHold";
}

function errorCode(error: Error): string | undefined {
  return "code" in error && typeof error.code === "string"
    ? error.code
    : undefined;
}

async function mxFor(domain: string): Promise<string[] | null> {
  try {
    const rows = await resolveMx(domain);
    return rows
      .toSorted((a, b) => a.priority - b.priority)
      .map((row) => row.exchange.replace(/\.$/, "").toLowerCase())
      .filter(Boolean);
  } catch (error) {
    if (
      !(error instanceof Error) ||
      !["ENODATA", "ENOTFOUND"].includes(errorCode(error) ?? "")
    ) {
      return null;
    }
    return [];
  }
}

export function localVerification(
  address: string,
  optOuts: string,
  ledger: OutreachLedger,
): VerificationResult | null {
  const [local = "", domain = ""] = address.split("@");
  if (!syntax.test(address) || address.includes("..") || address.length > 254) {
    return { status: "fail", reason: "syntax" };
  }
  if (isOptedOut(optOuts, address, domain)) {
    return { status: "fail", reason: "optOut" };
  }
  if (junkLocal.test(local) || junkDomain.test(domain)) {
    return { status: "fail", reason: "junk" };
  }
  if (ledger.bounced(address, domain)) {
    return { status: "fail", reason: "bounced" };
  }
  return null;
}

export async function verifyAddress(options: {
  address: string;
  now: Date;
  ledger: OutreachLedger;
  optOuts: string;
  cachePath: string;
  sender: string | null;
  holdMicrosoft: boolean;
  fresh?: boolean | undefined;
}): Promise<VerificationResult> {
  const { now, ledger, optOuts, cachePath, sender, holdMicrosoft, fresh } =
    options;
  const address = options.address.trim().toLowerCase();
  const rejected = localVerification(address, optOuts, ledger);
  if (rejected) {
    return rejected;
  }

  const domain = address.slice(address.lastIndexOf("@") + 1);
  if (holdMicrosoft && microsoftConsumer.test(domain)) {
    return { status: "fail", reason: "domainHold" };
  }

  const raw = await readOptional(cachePath);
  const cache = z
    .record(z.string(), cacheEntry)
    .safeParse(raw ? JSON.parse(raw) : {});
  const currentEntry = (
    key: string,
  ): z.infer<typeof cacheEntry> | undefined => {
    const entry =
      cache.success && Object.hasOwn(cache.data, key)
        ? cache.data[key]
        : undefined;
    const ageDays = entry ? (now.getTime() / 1000 - entry.ts) / 86_400 : -1;
    return entry && ageDays >= 0 && ageDays < ttl[entry.status]
      ? entry
      : undefined;
  };
  const cached = currentEntry(address);
  const domainCache = currentEntry(`dom:${domain}`);
  if (domainCache?.status === "fail") {
    return { status: "fail", reason: "cache" };
  }

  if (cached && (!sender || (!fresh && cached.status === "fail"))) {
    return { status: cached.status, reason: "cache" };
  }
  if (!sender) {
    return { status: "unverified", reason: "offline" };
  }

  const hosts = await mxFor(domain);
  if (hosts === null) {
    return { status: "unverified", reason: "dnsUnavailable" };
  }
  if (holdMicrosoft && hosts.some((host) => microsoftMx.test(host))) {
    return { status: "fail", reason: "domainHold" };
  }
  if (hosts.length === 0) {
    // A-only, null-MX and DNS-negative destinations all fail the outreach gate.
    return { status: "fail", reason: "noMx", domainFailure: true };
  }
  if (hosts.some((host) => parkedMx.test(host))) {
    return { status: "fail", reason: "parked", domainFailure: true };
  }
  let publicHost = false;
  const control = `zz${randomBytes(8).toString("hex")}@${domain}`;
  for (const host of hosts.slice(0, 2)) {
    // Refuse private/non-public destinations before touching remote SMTP.
    const ips = await Promise.allSettled([resolve4(host), resolve6(host)]);
    const publicIp = ips
      .flatMap((result) => (result.status === "fulfilled" ? result.value : []))
      .find(isPublicIp);
    if (!publicIp) {
      continue;
    }
    if (cached && !fresh) {
      return { status: cached.status, reason: "cache" };
    }
    publicHost = true;
    const result = await probeAddress({
      host: publicIp,
      hostname: host,
      address,
      sender,
      identity: sender.split("@")[1] ?? "localhost",
      control,
    });
    if (result === "accepted") {
      return { status: "verified", reason: "confirmed" };
    }
    if (result === "rejected") {
      return { status: "fail", reason: "nonexistent" };
    }
    if (result === "catchAll") {
      return { status: "unverified", reason: "catchAll" };
    }
  }
  return publicHost
    ? { status: "unverified", reason: "inconclusive" }
    : { status: "fail", reason: "noMx" };
}

function isPublicIp(address: string): boolean {
  if (isIP(address) === 6) {
    return (
      /^[23]/i.test(address) && !/^(?:2001:0?db8|2002|3fff):/i.test(address)
    );
  }
  const [first, second, third] = address.split(".").map(Number);
  return (
    first !== undefined &&
    second !== undefined &&
    third !== undefined &&
    !address.includes(":") &&
    first > 0 &&
    first < 224 &&
    first !== 10 &&
    first !== 127 &&
    !(first === 100 && second >= 64 && second <= 127) &&
    !(first === 169 && second === 254) &&
    !(first === 172 && second >= 16 && second <= 31) &&
    !(first === 192 && [0, 168].includes(second)) &&
    !(first === 192 && second === 88 && third === 99) &&
    !(first === 198 && [18, 19, 51].includes(second)) &&
    !(first === 203 && second === 0 && third === 113)
  );
}

export async function writeVerificationCache(
  path: string,
  address: string,
  checkedAt: Date,
  result: VerificationResult,
): Promise<void> {
  const persist =
    result.reason === "noMx" ||
    result.reason === "parked" ||
    result.reason === "confirmed" ||
    result.reason === "nonexistent" ||
    result.reason === "catchAll" ||
    result.reason === "inconclusive";
  if (!persist) {
    return undefined;
  }
  const raw = await readOptional(path);
  const old = z
    .record(z.string(), cacheEntry)
    .safeParse(raw ? JSON.parse(raw) : {});
  if (!old.success) {
    return Promise.reject(
      new Error("Cannot merge incompatible verification cache"),
    );
  }
  const ts = checkedAt.getTime() / 1000;
  const keys = [address];
  if (result.domainFailure) {
    keys.push(`dom:${address.slice(address.lastIndexOf("@") + 1)}`);
  }
  const freshKeys = keys.filter(
    (key) => !Object.hasOwn(old.data, key) || (old.data[key]?.ts ?? 0) <= ts,
  );
  if (!freshKeys.length) {
    return undefined;
  }
  const updated = {
    ...old.data,
    ...Object.fromEntries(
      freshKeys.map((key) => [
        key,
        { ts, status: result.status, reason: result.reason },
      ]),
    ),
  };
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const pending = `${path}.${randomUUID()}`;
  await writeFile(pending, JSON.stringify(updated), {
    mode: 0o600,
    flag: "wx",
  });
  return await rename(pending, path);
}

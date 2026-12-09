import "server-only";

import { z } from "zod";

import { enableBankingAuthorizationUrl } from "../authorization-url";

const providers = z.object({
  aspsps: z
    .array(
      z.object({
        name: z.string().min(1).max(200),
        country: z.string().regex(/^[A-Z]{2}$/u),
        maximum_consent_validity: z.number().int().positive(),
        psu_types: z.array(z.enum(["personal", "business"])).optional(),
      }),
    )
    .max(20_000),
});
const bank = z.object({
  name: z.string().min(1).max(200),
  country: z.string().regex(/^[A-Z]{2}$/u),
});
const startResponse = z.object({
  url: enableBankingAuthorizationUrl,
});
const providerError = z.object({
  error: z.enum([
    "ACCESS_DENIED",
    "ASPSP_ERROR",
    "ASPSP_RATE_LIMIT_EXCEEDED",
    "ASPSP_TIMEOUT",
    "AUTHORIZATION_NOT_PROVIDED",
    "INVALID_HOST",
    "NO_ACCOUNTS_ADDED",
    "REDIRECT_URI_NOT_ALLOWED",
    "UNAUTHORIZED_ACCESS",
    "UNAUTHORIZED_IP",
    "WRONG_ASPSP_PROVIDED",
    "WRONG_REQUEST_PARAMETERS",
  ]),
});
export const accountIdentifiers = z.object({
  uid: z.uuid(),
  account_id: z.json().optional(),
  all_account_ids: z.array(z.json()).max(20).nullish(),
  identification_hash: z.string().max(1_000).nullish(),
  identification_hashes: z.array(z.string().max(1_000)).max(20).nullish(),
});
/** Bank-supplied text that tells accounts apart. Odd values are dropped, never fatal. */
const descriptorText = z.string().trim().min(1).max(200).nullish().catch(null);
const accountDescriptorFields = {
  name: descriptorText,
  product: descriptorText,
  cash_account_type: z
    .string()
    .regex(/^[A-Z]{4}$/u)
    .nullish()
    .catch(null),
  usage: z.enum(["PRIV", "ORGA"]).nullish().catch(null),
};
const sessionAccount = accountIdentifiers.extend({
  // Enable Banking omits the uid for accounts whose data cannot be fetched (e.g. some pockets).
  uid: z.uuid().nullish(),
  currency: z
    .string()
    .regex(/^[A-Z]{3}$/u)
    .nullish(),
  ...accountDescriptorFields,
});
const accountDetails = z.object({
  account_id: z.json().optional(),
  all_account_ids: z.array(z.json()).max(20).nullish(),
  ...accountDescriptorFields,
});
const ibanAccountId = z.object({ iban: z.string().min(5).max(64) });
const otherIbanId = z.object({
  identification: z.string().min(5).max(64),
  scheme_name: z.literal("IBAN"),
});
const sessionResponse = z.object({
  session_id: z.uuid(),
  // An empty list is a valid answer: a restricted Enable Banking application (activated by
  // linking own accounts) gets no account from a bank that was never linked to it, even after
  // a successful bank login, and some banks share none without showing a selection screen.
  accounts: z.array(sessionAccount).max(50),
  aspsp: bank,
  psu_type: z.enum(["personal", "business"]),
  access: z.object({ valid_until: z.iso.datetime({ offset: true }) }),
});
type SessionAccount = z.infer<typeof sessionAccount>;
export type AccountIdentifiers = z.infer<typeof accountIdentifiers>;

/** Non-secret facts shown to the owner. The full account identifiers stay encrypted. */
export interface AccountDescriptor {
  name: string | null;
  product: string | null;
  cashAccountType: string | null;
  usage: "PRIV" | "ORGA" | null;
  /** Last four IBAN characters, never more. */
  ibanTail: string | null;
}
type ReadableAccount = AccountIdentifiers & {
  uid: string;
  currency?: string | null;
  descriptor: AccountDescriptor;
};

function normalizedIban(
  account: Pick<SessionAccount, "account_id" | "all_account_ids">,
): string | undefined {
  const candidates = [account.account_id, ...(account.all_account_ids ?? [])];
  for (const candidate of candidates) {
    const direct = ibanAccountId.safeParse(candidate);
    const other = otherIbanId.safeParse(candidate);
    const raw = direct.success
      ? direct.data.iban
      : other.success
        ? other.data.identification
        : undefined;
    const iban = raw?.replaceAll(/\s/gu, "").toUpperCase();
    if (iban && /^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/u.test(iban)) {
      return iban;
    }
  }
  return undefined;
}

export function accountDescriptor(
  account: z.infer<typeof accountDetails>,
): AccountDescriptor {
  return {
    name: account.name ?? null,
    product: account.product ?? null,
    cashAccountType: account.cash_account_type ?? null,
    usage: account.usage ?? null,
    ibanTail: normalizedIban(account)?.slice(-4) ?? null,
  };
}

/**
 * The key under which a bank may list one account twice: the primary identification hash,
 * otherwise the IBAN. Accounts with neither are never merged.
 */
function duplicateKey(account: SessionAccount): string | undefined {
  const hash = account.identification_hash;
  if (hash && hash.trim() === hash) {
    return `hash:${hash}`;
  }
  const iban = normalizedIban(account);
  return iban ? `iban:${iban}` : undefined;
}

/** Keeps the first readable entry per account; later repeats of the same account are dropped. */
export function distinctReadableAccounts(accounts: readonly SessionAccount[]): {
  accounts: ReadableAccount[];
  duplicates: number;
} {
  const seen = new Set<string>();
  const readable: ReadableAccount[] = [];
  let duplicates = 0;
  for (const account of accounts) {
    const { uid } = account;
    if (!uid) {
      continue;
    }
    const key = duplicateKey(account);
    if (key && seen.has(key)) {
      duplicates++;
      continue;
    }
    if (key) {
      seen.add(key);
    }
    readable.push({
      uid,
      account_id: account.account_id,
      all_account_ids: account.all_account_ids,
      identification_hash: account.identification_hash,
      identification_hashes: account.identification_hashes,
      currency: account.currency,
      descriptor: accountDescriptor(account),
    });
  }
  return { accounts: readable, duplicates };
}

export type ConsentTransport = (
  path: string,
  init: RequestInit,
) => Promise<Response>;
export type ConsentBank = z.infer<typeof bank>;
/** A confirmed session, reduced to the accounts whose transactions can be read. */
export type BankSession = Omit<z.infer<typeof sessionResponse>, "accounts"> & {
  accounts: ReadableAccount[];
};
export type PsuType = "personal" | "business";

export interface ProviderFailure {
  status:
    | "bankUnavailable"
    | "directoryUnavailable"
    | "unavailable"
    | "invalidAuthorizationResponse"
    | "redirectNotRegistered"
    | "applicationAccessDenied"
    | "noLinkedAccounts"
    | "authorizationRequestRejected";
  upstreamStatus: number;
  upstreamError?: z.infer<typeof providerError>["error"];
}

/** A /sessions answer we could not accept. */
export interface SessionFailure {
  status: "invalidSession" | "noLinkedAccounts";
  upstreamStatus: number;
  /** Schema paths and issue codes only: never the rejected values. */
  invalidFields: string[];
}

async function providerFailure(
  response: Response,
  fallback: "directoryUnavailable" | "unavailable",
): Promise<ProviderFailure> {
  // Provider messages and details can contain account data or authorization URLs.
  const parsed = providerError.safeParse(
    await response.json().catch(() => null),
  );
  const upstreamError = parsed.data?.error;
  let status: ProviderFailure["status"] = fallback;
  switch (upstreamError) {
    case "WRONG_ASPSP_PROVIDED":
      status = "bankUnavailable";
      break;
    case "REDIRECT_URI_NOT_ALLOWED":
      status = "redirectNotRegistered";
      break;
    case "NO_ACCOUNTS_ADDED":
      status = "noLinkedAccounts";
      break;
    case "ACCESS_DENIED":
    case "AUTHORIZATION_NOT_PROVIDED":
    case "UNAUTHORIZED_ACCESS":
    case "UNAUTHORIZED_IP":
      status = "applicationAccessDenied";
      break;
    case "WRONG_REQUEST_PARAMETERS":
      status = "authorizationRequestRejected";
      break;
  }
  return {
    status,
    upstreamStatus: response.status,
    ...(upstreamError ? { upstreamError } : {}),
  };
}

type DirectoryBanks = z.infer<typeof providers>["aspsps"];

export async function listDirectoryBanks(
  request: ConsentTransport,
  country: string,
  psu: PsuType,
): Promise<DirectoryBanks | undefined> {
  const result = await readDirectory(request, country, psu);
  return result.status === "ready" ? result.banks : undefined;
}

async function readDirectory(
  request: ConsentTransport,
  country: string,
  psu: PsuType,
): Promise<
  | { status: "ready"; banks: DirectoryBanks; upstreamStatus: number }
  | ProviderFailure
> {
  const query = new URLSearchParams({ country, psu_type: psu });
  const response = await request(`/aspsps?${query}`, { method: "GET" });
  if (!response.ok) {
    return providerFailure(response, "directoryUnavailable");
  }
  const parsed = providers.safeParse(await response.json().catch(() => null));
  if (!parsed.success) {
    return { status: "directoryUnavailable", upstreamStatus: response.status };
  }
  return {
    status: "ready",
    upstreamStatus: response.status,
    banks: parsed.data.aspsps.filter(
      (row) =>
        row.country === country &&
        (!row.psu_types || row.psu_types.includes(psu)),
    ),
  };
}

export async function consentLimit(
  request: ConsentTransport,
  selected: ConsentBank,
  psu: PsuType,
): Promise<{ status: "ready"; seconds: number } | ProviderFailure> {
  const directory = await readDirectory(request, selected.country, psu);
  if (directory.status !== "ready") {
    return directory;
  }
  const match = directory.banks.find((row) => row.name === selected.name);
  return match
    ? { status: "ready", seconds: match.maximum_consent_validity }
    : { status: "bankUnavailable", upstreamStatus: directory.upstreamStatus };
}

function jsonPost(
  body: Record<string, z.infer<ReturnType<typeof z.json>>>,
): RequestInit {
  return {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  };
}

export async function authorizeConsent(
  request: ConsentTransport,
  details: {
    bank: ConsentBank;
    psu: PsuType;
    state: string;
    callbackUrl: string;
    requestedUntil: Date;
  },
): Promise<{ status: "ready"; url: string } | ProviderFailure> {
  const response = await request(
    "/auth",
    jsonPost({
      access: { valid_until: details.requestedUntil.toISOString() },
      aspsp: details.bank,
      state: details.state,
      redirect_url: details.callbackUrl,
      psu_type: details.psu,
    }),
  );
  if (!response.ok) {
    return providerFailure(response, "unavailable");
  }
  const parsed = startResponse.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success
    ? { status: "ready", url: parsed.data.url }
    : {
        status: "invalidAuthorizationResponse",
        upstreamStatus: response.status,
      };
}

export async function exchangeConsent(
  request: ConsentTransport,
  code: string,
): Promise<
  | {
      status: "ready";
      session: BankSession;
      unreadableAccounts: number;
      duplicateAccounts: number;
    }
  | ProviderFailure
  | SessionFailure
> {
  const response = await request("/sessions", jsonPost({ code }));
  if (!response.ok) {
    return providerFailure(response, "unavailable");
  }
  const parsed = sessionResponse.safeParse(
    await response.json().catch(() => null),
  );
  if (parsed.success) {
    const { accounts, duplicates } = distinctReadableAccounts(
      parsed.data.accounts,
    );
    const unreadableAccounts = parsed.data.accounts.filter(
      ({ uid }) => !uid,
    ).length;
    if (!parsed.data.accounts.length) {
      return {
        status: "noLinkedAccounts",
        upstreamStatus: response.status,
        invalidFields: ["accounts:none-shared"],
      };
    }
    if (!accounts.length) {
      return {
        status: "noLinkedAccounts",
        upstreamStatus: response.status,
        invalidFields: [`accounts:${unreadableAccounts}-without-uid`],
      };
    }
    return {
      status: "ready",
      session: { ...parsed.data, accounts },
      unreadableAccounts,
      duplicateAccounts: duplicates,
    };
  }
  const invalidFields = parsed.error.issues
    .slice(0, 10)
    .map(
      ({ path, code: issue }) =>
        `${path.map(String).join(".") || "(root)"}:${issue}`,
    );
  return {
    status: "invalidSession",
    upstreamStatus: response.status,
    invalidFields,
  };
}

/** GET /accounts/{uid}/details, reduced to what the owner needs to tell accounts apart. */
export async function readAccountDescriptor(
  request: ConsentTransport,
  uid: string,
): Promise<
  | { status: "ready"; descriptor: AccountDescriptor }
  | { status: "unavailable" | "invalidResponse"; upstreamStatus: number }
> {
  const response = await request(
    `/accounts/${encodeURIComponent(uid)}/details`,
    { method: "GET" },
  );
  if (!response.ok) {
    return { status: "unavailable", upstreamStatus: response.status };
  }
  const parsed = accountDetails.safeParse(
    await response.json().catch(() => null),
  );
  return parsed.success
    ? { status: "ready", descriptor: accountDescriptor(parsed.data) }
    : { status: "invalidResponse", upstreamStatus: response.status };
}

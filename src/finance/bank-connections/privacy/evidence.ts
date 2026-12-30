import "server-only";

import { hkdfSync } from "node:crypto";

import { loadOrCreateKey } from "next-vibe/env/env-crypto";

import {
  normalizedStatementRowsSchema,
  type StatementSourceRow,
} from "../../bank/statement/format";
import {
  decryptConsentValue,
  encryptConsentValue,
} from "../enable-banking/consent/crypto";
import { type WalletMovement, walletMovementSchema } from "../wallet/movement";

export function privacyKey(purpose: string): Buffer {
  return Buffer.from(
    hkdfSync(
      "sha256",
      loadOrCreateKey(),
      "next-vibe:bank-privacy:v1",
      purpose,
      32,
    ),
  );
}

export const stripReviewEvidence = {
  bookedDate: null,
  signedAmount: null,
  currency: null,
  evidenceEncrypted: null,
  expiresAt: null,
};

function evidenceBinding(
  mappingId: string,
  identity: string,
): readonly string[] {
  return ["bank-review", mappingId, identity];
}

function openReview(
  mappingId: string,
  identity: string,
  value: string,
): string | undefined {
  return decryptConsentValue(
    value,
    evidenceBinding(mappingId, identity),
    privacyKey("evidence"),
  );
}

export function readReview(
  mappingId: string,
  identity: string,
  value: string | null,
): StatementSourceRow | undefined {
  const clear = value && openReview(mappingId, identity, value);
  if (!clear) {
    return undefined;
  }
  try {
    const parsed = normalizedStatementRowsSchema.safeParse(JSON.parse(clear));
    const [row] = parsed.success ? parsed.data : [];
    return row?.transactionId === identity ? row : undefined;
  } catch {
    return undefined;
  }
}

/** A bank row is stored as a list of one, a wallet movement as an object. */
export function readWalletReview(
  mappingId: string,
  identity: string,
  value: string | null,
): WalletMovement | undefined {
  const clear = value && openReview(mappingId, identity, value);
  if (!clear) {
    return undefined;
  }
  try {
    const parsed = walletMovementSchema.safeParse(JSON.parse(clear));
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

export function sealReview(
  mappingId: string,
  identity: string,
  evidence: StatementSourceRow[] | WalletMovement,
): string {
  return encryptConsentValue(
    JSON.stringify(evidence),
    evidenceBinding(mappingId, identity),
    privacyKey("evidence"),
  );
}

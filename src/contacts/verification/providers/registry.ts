/**
 * Provider registry: one adapter per register. Server-only.
 */

import "server-only";

import type { VerificationProviderValue } from "../enum";
import { czAdisAdapter } from "./cz-adis";
import { czAresAdapter } from "./cz-ares";
import { czIsirAdapter } from "./cz-isir";
import { skFsDebtorsAdapter } from "./sk-fs-debtors";
import { skRpoAdapter } from "./sk-rpo";
import { skRuzAdapter } from "./sk-ruz";
import type { VerificationAdapter } from "./types";
import { viesAdapter } from "./vies";

const ADAPTERS: readonly VerificationAdapter[] = [
  viesAdapter,
  czAdisAdapter,
  czAresAdapter,
  czIsirAdapter,
  skRpoAdapter,
  skRuzAdapter,
  skFsDebtorsAdapter,
];

export function verificationAdapterFor(
  provider: typeof VerificationProviderValue,
): VerificationAdapter | null {
  return ADAPTERS.find((adapter) => adapter.provider === provider) ?? null;
}

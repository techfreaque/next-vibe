import "server-only";

import { eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { findProviderKey } from "next-vibe/env/providers/catalog";
import { z } from "zod";

import { modelProviderFacts, ownModelServers } from "../../models/access/db";
import type { ProviderFactsRequest, ProviderFactsResponse } from "./definition";
import type { ProviderFactsT } from "./i18n";
import type { ProviderFacts } from "./schema";

function toFacts(row: typeof modelProviderFacts.$inferSelect): ProviderFacts {
  const { provider, country, agreement, agreementDate, agreementUrl, note } =
    row;
  return { provider, country, agreement, agreementDate, agreementUrl, note };
}

export async function readProviderFacts(): Promise<ProviderFacts[]> {
  return (await db.select().from(modelProviderFacts)).map(toFacts);
}

async function providerExists(provider: string): Promise<boolean> {
  if (findProviderKey(provider)) {
    return true;
  }
  if (!z.uuid().safeParse(provider).success) {
    return false;
  }
  const servers = await db
    .select({ id: ownModelServers.id })
    .from(ownModelServers)
    .where(eq(ownModelServers.id, provider));
  return servers.length > 0;
}

export async function saveProviderFacts(
  { provider, ...entries }: ProviderFactsRequest,
  t: ProviderFactsT,
): Promise<ResponseType<ProviderFactsResponse>> {
  if (!(await providerExists(provider))) {
    return fail({
      message: t("errors.unknownProvider"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const values = { ...entries, updatedAt: new Date() };
  const [row] = await db
    .insert(modelProviderFacts)
    .values({ provider, ...values })
    .onConflictDoUpdate({ target: modelProviderFacts.provider, set: values })
    .returning();
  return success({ facts: toFacts(row) });
}

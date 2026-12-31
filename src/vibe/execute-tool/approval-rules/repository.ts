import "server-only";

import { asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { getEndpoint } from "@/generated/endpoints/endpoint";

import { getFullPath, getPreferredName } from "../../core/core-utils/path";
import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { audienceRolesInUse } from "../../identity/roles/audience.server";
import { toolApprovalRules } from "./db";
import type {
  ApprovalRuleSaveRequest,
  ApprovalRulesResponse,
} from "./definition";
import type { ApprovalRulesT } from "./i18n";
import { reloadApprovalRules } from "./store.server";

async function toolTitle(
  tool: string,
  locale: CountryLanguage,
): Promise<string | null> {
  const endpoint = getFullPath(tool) ? await getEndpoint(tool) : null;
  return endpoint
    ? endpoint.scopedTranslation.scopedT(locale).t(endpoint.title)
    : null;
}

export async function getApprovalRules(
  locale: CountryLanguage,
): Promise<ResponseType<ApprovalRulesResponse>> {
  const [rows, audiences] = await Promise.all([
    db
      .select()
      .from(toolApprovalRules)
      .orderBy(asc(toolApprovalRules.createdAt), asc(toolApprovalRules.tool)),
    audienceRolesInUse(),
  ]);
  return success({
    audiences,
    rules: await Promise.all(
      rows.map(async ({ tool, roles }) => ({
        tool,
        name: await toolTitle(tool, locale),
        roles: [...roles],
      })),
    ),
  });
}

export async function saveApprovalRule(
  data: ApprovalRuleSaveRequest,
  locale: CountryLanguage,
  t: ApprovalRulesT,
): Promise<ResponseType<ApprovalRulesResponse>> {
  const tool = getPreferredName(data.tool);
  if (data.asks) {
    if (!getFullPath(tool)) {
      return fail({
        message: t("errors.unknownTool", { tool: data.tool }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    await db
      .insert(toolApprovalRules)
      .values({ tool, roles: data.roles })
      .onConflictDoUpdate({
        target: toolApprovalRules.tool,
        set: { roles: data.roles },
      });
  } else {
    await db.delete(toolApprovalRules).where(eq(toolApprovalRules.tool, tool));
  }
  await reloadApprovalRules();
  return getApprovalRules(locale);
}

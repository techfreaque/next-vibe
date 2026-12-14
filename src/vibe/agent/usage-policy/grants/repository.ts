import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";

import {
  deleteUserSourceGrant,
  listUserSourceGrants,
  upsertUserSourceGrant,
} from "../repository";
import type {
  UsagePolicyGrantDeleteRequest,
  UsagePolicyGrantDeleteResponse,
  UsagePolicyGrantSetRequest,
  UsagePolicyGrantSetResponse,
  UsagePolicyGrantsListRequest,
  UsagePolicyGrantsListResponse,
} from "./definition";

export async function getUserSourceGrants(
  data: UsagePolicyGrantsListRequest,
  locale: CountryLanguage,
): Promise<ResponseType<UsagePolicyGrantsListResponse>> {
  const result = await listUserSourceGrants(
    {
      userId: data.userId,
      source: data.source,
    },
    locale,
  );
  if (!result.success) {
    return result;
  }
  return success({ grants: result.data });
}

export async function setUserSourceGrant(
  data: UsagePolicyGrantSetRequest,
  locale: CountryLanguage,
): Promise<ResponseType<UsagePolicyGrantSetResponse>> {
  const result = await upsertUserSourceGrant(
    {
      userId: data.userId,
      source: data.source,
      allowed: data.allowed,
      weeklyValueBudgetUsd: data.weeklyValueBudgetUsd ?? null,
    },
    locale,
  );
  if (!result.success) {
    return result;
  }
  return success({ grant: result.data });
}

export async function removeUserSourceGrant(
  data: UsagePolicyGrantDeleteRequest,
  locale: CountryLanguage,
): Promise<ResponseType<UsagePolicyGrantDeleteResponse>> {
  return await deleteUserSourceGrant(
    {
      userId: data.userId,
      source: data.source,
    },
    locale,
  );
}

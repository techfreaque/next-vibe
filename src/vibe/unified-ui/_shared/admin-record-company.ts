"use client";

import { createContext, useContext, useEffect } from "react";
import { z } from "zod";

import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import type { WidgetData } from "../../core/utils/json";

export const AdminRecordCompanyContext = createContext<{
  key: string;
  publish: (key: string, companyId: string | undefined) => void;
} | null>(null);

const pathValues = z.record(z.string(), z.string());
const companyField = z.object({ companyId: z.uuid() });

/** A record read may expose its company at the root or in its record object. */
export function recordCompanyResponseKey(
  endpoint: CreateApiEndpointAny | null | undefined,
): string | null | undefined {
  const schema = endpoint?.responseSchema;
  if (!(schema instanceof z.ZodObject)) {
    return undefined;
  }
  if (Object.hasOwn(schema.shape, "companyId")) {
    return null;
  }
  const records = Object.entries<z.core.$ZodType>(schema.shape).filter(
    ([, field]) =>
      field instanceof z.ZodObject && Object.hasOwn(field.shape, "companyId"),
  );
  return records.length === 1 ? records[0]?.[0] : undefined;
}

function readCompanyId(
  endpoint: CreateApiEndpointAny | null | undefined,
  response: WidgetData,
): string | undefined {
  const key = recordCompanyResponseKey(endpoint);
  if (key === undefined) {
    return undefined;
  }
  return key === null
    ? companyField.safeParse(response).data?.companyId
    : z.object({ [key]: companyField }).safeParse(response).data?.[key]
        ?.companyId;
}

/** Keep company scope tied to the open route and every record path parameter. */
export function adminRecordCompanyKey(
  endpoint: CreateApiEndpointAny | null | undefined,
  params: WidgetData,
): string | undefined {
  if (endpoint?.method !== Methods.GET && endpoint?.method !== Methods.PATCH) {
    return undefined;
  }
  const segments = endpoint.path.filter((segment) => segment.startsWith("["));
  const values = pathValues.safeParse(params);
  if (!segments.length || !values.success) {
    return undefined;
  }
  const ids = segments.map((segment) => values.data[segment.slice(1, -1)]);
  if (ids.some((id) => !id)) {
    return undefined;
  }
  return JSON.stringify([endpoint.method, endpoint.path, ids]);
}

export function useObserveAdminRecordCompany(
  endpoint: CreateApiEndpointAny | null | undefined,
  params: WidgetData,
  response: WidgetData,
  readEndpoint = endpoint,
): void {
  const scope = useContext(AdminRecordCompanyContext);
  const key = scope ? adminRecordCompanyKey(endpoint, params) : undefined;
  const matchingScope = key === scope?.key ? scope : null;
  const companyId = matchingScope
    ? readCompanyId(readEndpoint, response)
    : undefined;
  const publish = matchingScope?.publish;

  useEffect(() => {
    if (key && publish) {
      publish(key, companyId);
      return (): void => publish(key, undefined);
    }
    return undefined;
  }, [companyId, key, publish]);
}

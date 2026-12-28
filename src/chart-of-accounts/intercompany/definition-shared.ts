/**
 * Definition pieces shared by the intercompany endpoints. Client-safe.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { EndpointErrorTypes } from "next-vibe/core/definition/enums";
import { z } from "zod";

import { accountingAllowedRoles } from "../shared/allowed-roles";

export const intercompanyRoles = accountingAllowedRoles;

export const INTERCOMPANY_LINKS_ALIAS = "intercompany-links" as const;
export const INTERCOMPANY_POST_ALIAS = "intercompany-post" as const;
export const INTERCOMPANY_LIST_ALIAS = "intercompany-transactions" as const;
export const INTERCOMPANY_REVERSE_ALIAS = "intercompany-reverse" as const;
export const INTERCOMPANY_ELIMINATION_ALIAS =
  "intercompany-elimination" as const;

export const intercompanyErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title" as const,
    description: "errors.validation.description" as const,
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title" as const,
    description: "errors.network.description" as const,
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.unauthorized.title" as const,
    description: "errors.unauthorized.description" as const,
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden.title" as const,
    description: "errors.forbidden.description" as const,
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.notFound.title" as const,
    description: "errors.notFound.description" as const,
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title" as const,
    description: "errors.server.description" as const,
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.unknown.title" as const,
    description: "errors.unknown.description" as const,
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsavedChanges.title" as const,
    description: "errors.unsavedChanges.description" as const,
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict.title" as const,
    description: "errors.conflict.description" as const,
  },
} as const;

/** A calendar day (YYYY-MM-DD); forms show it as a date picker. */
export const isoDateSchema = z.iso.date();

export const companyPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/companies/list/definition")).default.GET;
export const accountPickerEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("../account/list/definition")).default.GET;

export const accountRefSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  name: z.string(),
});

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-0000000000a1";
export const EXAMPLE_PARTNER_ID = "00000000-0000-4000-8000-0000000000b2";
export const EXAMPLE_RECEIVABLE_ID = "00000000-0000-4000-8000-0000000000c3";
export const EXAMPLE_PAYABLE_ID = "00000000-0000-4000-8000-0000000000d4";
export const EXAMPLE_OFFSET_ID = "00000000-0000-4000-8000-0000000000e5";
export const EXAMPLE_TRANSACTION_ID = "00000000-0000-4000-8000-0000000000f6";

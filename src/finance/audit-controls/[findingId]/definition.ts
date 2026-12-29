/** One finding with every figure behind it. */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { auditControlsEndpointErrors } from "../endpoint-errors";
import { auditFindingDtoSchema } from "../enum";
import { scopedTranslation } from "../i18n";

const AuditFindingWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditFindingWidget })),
);

const EXAMPLE_FINDING_ID = "00000000-0000-4000-8000-000000000090";

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["finance", "audit-controls", "[findingId]"],
  aliases: ["audit-controls-get"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "record.title" as const,
  titleShort: "record.title" as const,
  description: "record.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "shield" as const,
  tags: ["tags.audit" as const, "tags.accounting" as const],
  ui: { kind: "record", recordOf: "audit-finding", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: AuditFindingWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      findingId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.findingId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      finding: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.finding" as const,
        schema: auditFindingDtoSchema,
      }),
    },
  }),
  errorTypes: auditControlsEndpointErrors,
  successTypes: {
    title: "record.title" as const,
    description: "record.description" as const,
  },
  examples: {
    urlPathParams: { default: { findingId: EXAMPLE_FINDING_ID } },
    responses: {
      default: {
        canWrite: true,
        finding: {
          id: EXAMPLE_FINDING_ID,
          companyId: "00000000-0000-4000-8000-000000000001",
          ruleCode: "SUPPLIER_IBAN_CHANGE",
          severity: "HIGH",
          status: "OPEN",
          fingerprint:
            "9f2c1d0e8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b8c7d6e5f4a3b2c1d",
          periodFrom: "2026-01-01",
          periodTo: "2026-12-31",
          entityType: "SUPPLIER_BILL",
          entityId: "00000000-0000-4000-8000-000000000091",
          title: "Supplier bank account changed",
          summary:
            "Bill BILL-2026-014 from Example Supplies Ltd. uses a different bank account than the last approved bill.",
          evidence: {
            subKinds: ["IBAN_CHANGED"],
            supplierName: "Example Supplies Ltd.",
            billNumber: "BILL-2026-014",
            previousIban: "XX00EXAMPLE0000000001",
            newIban: "XX00EXAMPLE0000000002",
            amount: 1200,
            currency: "EUR",
          },
          resolutionNote: null,
          resolvedByUserId: null,
          resolvedAt: null,
          detectedAt: "2026-12-07T09:00:00.000Z",
          updatedAt: "2026-12-07T09:00:00.000Z",
        },
      },
    },
  },
});

export type AuditFindingRecord = typeof GET.types.ResponseOutput;

export default { GET };

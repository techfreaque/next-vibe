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
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { auditControlsEndpointErrors } from "../../endpoint-errors";
import {
  AUDIT_FINDING_STATUSES,
  auditFindingDtoSchema,
  auditStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

const AuditControlsResolveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditControlsResolveWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FINDING_ID = "00000000-0000-4000-8000-000000000090";
const EXAMPLE_USER_ID = "00000000-0000-4000-8000-000000000003";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "audit-controls", "[findingId]", "resolve"],
  aliases: ["audit-controls-resolve"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "resolve.title" as const,
  titleShort: "resolve.titleShort" as const,
  description: "resolve.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "check" as const,
  tags: [
    "tags.audit" as const,
    "tags.anomalyDetection" as const,
    "tags.accounting" as const,
  ],
  ui: { kind: "action", recordOf: "audit-finding", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, listDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: AuditControlsResolveWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      findingId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.findingId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid().optional(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      status: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.targetStatus" as const,
        options: [...auditStatusOptions],
        schema: z.enum(AUDIT_FINDING_STATUSES),
      }),
      expectedUpdatedAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.finding",
        hidden: true,
        schema: z.iso.datetime().optional(),
      }),
      resolutionNote: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.resolutionNote" as const,
        placeholder: "placeholders.resolutionNote" as const,
        schema: z.string().trim().min(3).max(2000),
      }),

      finding: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.finding" as const,
        schema: auditFindingDtoSchema,
      }),
      previousStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.previousStatus" as const,
        schema: z.enum(AUDIT_FINDING_STATUSES),
      }),
    },
  }),
  errorTypes: auditControlsEndpointErrors,
  successTypes: {
    title: "resolve.success" as const,
    description: "resolve.description" as const,
  },
  examples: {
    urlPathParams: {
      default: {
        findingId: EXAMPLE_FINDING_ID,
      },
    },
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        status: "RESOLVED_VALID",
        expectedUpdatedAt: "2026-12-07T09:00:00.000Z",
        resolutionNote: "Supplier confirmed the new bank account in writing.",
      },
    },
    responses: {
      default: {
        finding: {
          id: EXAMPLE_FINDING_ID,
          companyId: EXAMPLE_COMPANY_ID,
          ruleCode: "SUPPLIER_IBAN_CHANGE",
          severity: "HIGH",
          status: "RESOLVED_VALID",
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
          resolutionNote: "Supplier confirmed the new bank account in writing.",
          resolvedByUserId: EXAMPLE_USER_ID,
          resolvedAt: "2026-12-08T10:00:00.000Z",
          detectedAt: "2026-12-07T09:00:00.000Z",
          updatedAt: "2026-12-08T10:00:00.000Z",
        },
        previousStatus: "OPEN",
      },
    },
  },
});

export type AuditControlsResolveRequest = typeof POST.types.RequestOutput;
export type AuditControlsResolveUrlParams =
  typeof POST.types.UrlVariablesOutput;
export type AuditControlsResolveResponse = typeof POST.types.ResponseOutput;

export default { POST };

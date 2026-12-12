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
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { auditControlsEndpointErrors } from "../endpoint-errors";
import {
  AUDIT_CONTROL_RULES,
  auditFindingDtoSchema,
  ISO_DATE_REGEX,
} from "../enum";
import { scopedTranslation } from "../i18n";

const AuditControlsScanWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AuditControlsScanWidget })),
);

const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
const EXAMPLE_FINDING_ID = "00000000-0000-4000-8000-000000000090";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "audit-controls", "scan"],
  aliases: ["audit-controls-scan"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_EMPLOYEE,
  ] as const,
  title: "scan.title" as const,
  titleShort: "scan.titleShort" as const,
  description: "scan.description" as const,
  category: "finance",
  subCategory: "Monitoring" as const,
  icon: "shield" as const,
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
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(listDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: AuditControlsScanWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      periodFrom: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.periodFrom" as const,
        placeholder: "placeholders.periodFrom" as const,
        schema: z.string().regex(ISO_DATE_REGEX),
      }),
      periodTo: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.periodTo" as const,
        placeholder: "placeholders.periodTo" as const,
        schema: z.string().regex(ISO_DATE_REGEX),
      }),
      approvalThreshold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.approvalThreshold" as const,
        placeholder: "placeholders.approvalThreshold" as const,
        schema: z.coerce.number().positive().max(1_000_000_000_000).optional(),
      }),

      scopeCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      profileId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.profileId" as const,
        schema: z.string().nullable(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      scannedRules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.scannedRules" as const,
        schema: z.array(z.enum(AUDIT_CONTROL_RULES)),
      }),
      skippedRules: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skippedRules" as const,
        schema: z.array(z.enum(AUDIT_CONTROL_RULES)),
      }),
      newFindings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.newFindings" as const,
        schema: z.number().int().nonnegative(),
      }),
      existingFindings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.existingFindings" as const,
        schema: z.number().int().nonnegative(),
      }),
      findings: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.findings" as const,
        schema: z.array(auditFindingDtoSchema),
      }),
    },
  }),
  errorTypes: auditControlsEndpointErrors,
  successTypes: {
    title: "scan.success" as const,
    description: "scan.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        periodFrom: "2026-01-01",
        periodTo: "2026-12-31",
      },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        profileId: "SK_AUDIT_CONTROLS_DRAFT_2026",
        currency: "EUR",
        scannedRules: [...AUDIT_CONTROL_RULES],
        skippedRules: [],
        newFindings: 1,
        existingFindings: 0,
        findings: [
          {
            id: EXAMPLE_FINDING_ID,
            companyId: EXAMPLE_COMPANY_ID,
            ruleCode: "UNUSUAL_JOURNAL_ENTRY",
            severity: "LOW",
            status: "OPEN",
            fingerprint:
              "1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f809",
            periodFrom: "2026-01-01",
            periodTo: "2026-12-31",
            entityType: "JOURNAL_ENTRY",
            entityId: "00000000-0000-4000-8000-000000000092",
            title: "Unusual journal entry",
            summary:
              "Manual journal entry JE-2026-0042 posted on a Saturday for 1,000.00 EUR.",
            evidence: {
              subKinds: ["WEEKEND_POSTING", "ROUND_AMOUNT"],
              entryNumber: "JE-2026-0042",
              entryDate: "2026-03-14",
              dayOfWeek: "SATURDAY",
              amount: 1000,
              currency: "EUR",
            },
            resolutionNote: null,
            resolvedByUserId: null,
            resolvedAt: null,
            detectedAt: "2026-12-07T09:00:00.000Z",
            updatedAt: "2026-12-07T09:00:00.000Z",
          },
        ],
      },
    },
  },
});

export type AuditControlsScanRequest = typeof POST.types.RequestOutput;
export type AuditControlsScanResponse = typeof POST.types.ResponseOutput;

export default { POST };

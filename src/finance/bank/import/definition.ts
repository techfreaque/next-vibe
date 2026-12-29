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

import { scopedTranslation } from "../i18n";
import { bankErrorTypes } from "../shared/endpoint-errors";
import {
  statementBalancesSchema,
  statementComparisonSchema,
} from "../shared/schemas";
import { BANK_STATEMENT_CSV_LIMIT } from "../statement/csv";
import { statementFileOptionsSchema } from "../statement/file";
import {
  BANK_STATEMENT_PDF_BASE64_LIMIT,
  bankStatementFormats,
  bankStatementFormatSchema,
  pdfStatementMetadataSchema,
} from "../statement/format";

const BankImportWidgetLazy = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.BankImportWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  path: ["finance", "bank", "import"],
  aliases: ["bank-statement-import"],
  method: Methods.POST,
  title: "import.title",
  titleShort: "import.title",
  description: "import.description",
  category: "finance",
  subCategory: "Bank reconciliation",
  icon: "upload",
  tags: ["tags.bank", "tags.reconciliation"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
    UserRole.SKILL_OFF,
  ],
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (context) => {
        if (context.requestData.dryRun) {
          return;
        }
        const [{ apiClient }, list] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../list/definition"),
        ]);
        await apiClient.refetchEndpointVariants(
          list.default.GET,
          context.logger,
        );
      },
    },
  },
  fields: customWidgetObject({
    render: BankImportWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.company",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      accountId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.account",
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/chart-of-accounts/account/list/definition")).default
            .GET,
        labelField: "name",
      }),
      csv: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.csv",
        schema: z.string().max(BANK_STATEMENT_CSV_LIMIT).optional(),
      }),
      pdfBase64: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "statement.pdfFile",
        hidden: true,
        schema: z.string().max(BANK_STATEMENT_PDF_BASE64_LIMIT).optional(),
      }),
      format: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "statement.format",
        options: bankStatementFormats.map((value) => ({
          value,
          label: `statement.formats.${value}` as const,
        })),
        schema: bankStatementFormatSchema.optional(),
      }),
      fileOptions: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "statement.mapping",
        schema: statementFileOptionsSchema.optional(),
      }),
      dryRun: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "statement.preview",
        schema: z.boolean().optional(),
      }),
      autoMatch: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "adjustment.autoMatch",
        schema: z.boolean().optional(),
      }),
      autoMatched: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "adjustment.autoMatched",
        schema: z.number().int().optional(),
      }),
      imported: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.imported",
        schema: z.number().int(),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skipped",
        schema: z.number().int(),
      }),
      screenedOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "statement.screenedOut",
        schema: z.number().int().optional(),
      }),
      preview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "statement.preview",
        schema: z.boolean().optional(),
      }),
      selectedCompanyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.company",
        schema: z.uuid(),
      }),
      selectedAccountId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.account",
        schema: z.uuid(),
      }),
      statementBalances: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.title",
        schema: z
          .array(
            statementBalancesSchema.extend({
              id: z.uuid().optional(),
              isNew: z.boolean(),
            }),
          )
          .optional(),
      }),
      statementComparison: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "balances.ledgerComparison",
        schema: statementComparisonSchema
          .extend({ id: z.uuid().optional() })
          .optional(),
      }),
      pdfMetadata: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "statement.pdfSummary",
        schema: pdfStatementMetadataSchema.optional(),
      }),
      previewRows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ui.preview",
        schema: z
          .array(
            z.object({
              bookedDate: z.iso.date(),
              valueDate: z.iso.date().optional(),
              amount: z.string(),
              currency: z.string(),
              description: z.string().optional(),
              counterparty: z.string().optional(),
              counterpartyIban: z.string().optional(),
              transactionId: z.string().optional(),
            }),
          )
          .optional(),
      }),
    },
  }),
  errorTypes: bankErrorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        accountId: "00000000-0000-4000-8000-000000000002",
        csv: "transactionId,date,amount,currency\nbank-14,2026-11-25,+125.34,EUR",
      },
    },
    responses: {
      default: {
        imported: 1,
        skipped: 0,
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        selectedAccountId: "00000000-0000-4000-8000-000000000002",
      },
    },
  },
  successTypes: { title: "import.success", description: "import.description" },
});

export type BankImportRequest = typeof POST.types.RequestOutput;
export type BankImportResponse = typeof POST.types.ResponseOutput;

export default { POST };

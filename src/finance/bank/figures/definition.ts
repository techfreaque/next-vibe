import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  senseFigureField,
  SenseFiguresWidgetLazy,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { UserRole } from "next-vibe/identity/roles/enum";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { bankListScopeFields } from "../list/definition";
import { bankErrorTypes } from "../shared/endpoint-errors";
import { BANK_FIGURES_ALIAS } from "./constants";

const { GET } = createEndpoint({
  scopedTranslation,
  path: ["finance", "bank", "figures"],
  aliases: [BANK_FIGURES_ALIAS],
  method: Methods.GET,
  title: "reconciliation.statusTitle",
  titleShort: "reconciliation.statusTitle",
  description: "list.description",
  category: "finance",
  subCategory: "Bank reconciliation",
  icon: "activity",
  tags: ["tags.bank", "tags.reconciliation"],
  allowedRoles: [UserRole.ADMIN, UserRole.CUSTOMER],
  fields: customWidgetObject({
    render: SenseFiguresWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      ...bankListScopeFields,
      ...senseSourceRequestFields(scopedTranslation, {
        range: "balances.period",
        figures: "reconciliation.statusTitle",
      }),
      inheritBookingRange: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "balances.period",
        hidden: true,
        schema: z.boolean().optional(),
      }),
      open: senseFigureField(scopedTranslation, "scalar", {
        label: "reconciliation.unmatchedLines",
      }),
      matched: senseFigureField(scopedTranslation, "scalar", {
        label: "reconciliation.matchedLines",
      }),
      total: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.total",
      }),
      progress: senseFigureField(scopedTranslation, "goal", {
        label: "reconciliation.matchedLines",
      }),
      accountOverview: senseFigureField(scopedTranslation, "records", {
        label: "reconciliation.accountsTitle",
      }),
      filteredTransactions: senseFigureField(scopedTranslation, "scalar", {
        label: "fields.visibleTotal",
        onlyOn: "ownScreen",
      }),
      bankOpening: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.bankOpening",
      }),
      ledgerOpening: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.ledgerOpening",
      }),
      openingDifference: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.openingDifference",
      }),
      bankClosing: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.bankClosing",
      }),
      ledgerClosing: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.ledgerClosing",
      }),
      closingDifference: senseFigureField(scopedTranslation, "scalar", {
        label: "balances.closingDifference",
      }),
      statementNet: senseFigureField(scopedTranslation, "scalar", {
        label: "reconciliation.statementNet",
      }),
    },
  }),
  errorTypes: bankErrorTypes,
  successTypes: { title: "list.success", description: "list.description" },
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        figures: ["open"],
      },
    },
    responses: {
      default: {
        open: {
          kind: "scalar",
          current: { value: 16, state: "ready" },
          baseline: null,
        },
      },
    },
  },
});

export type BankFiguresRequest = typeof GET.types.RequestOutput;
export type BankFiguresResponse = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;

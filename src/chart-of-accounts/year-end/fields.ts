import { LayoutType, WidgetType } from "next-vibe/core/definition/enums";
import {
  objectField,
  objectOptionalField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import type { z } from "zod";

import { scopedTranslation } from "./i18n";
import {
  balanceRowSchema,
  evidenceSchema,
  planRowSchema,
  postingSchema,
  receiptSchema,
  summarySchema,
} from "./model";

type TranslationKey = (typeof scopedTranslation)["ScopedTranslationKey"];
type TextResponseField<T extends z.ZodType> = {
  type: WidgetType.TEXT;
  label: TranslationKey;
  schema: T;
  usage: { request?: never; response: true };
  schemaType: "primitive";
};

function text<T extends z.ZodType>(
  label: TranslationKey,
  schema: T,
): TextResponseField<T> {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

export const summaryField = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    from: text("range", summarySchema.shape.from),
    through: text("range", summarySchema.shape.through),
    nextFrom: text("nextFrom", summarySchema.shape.nextFrom),
    currency: text("currency", summarySchema.shape.currency),
    profile: text("summary", summarySchema.shape.profile),
    debit: text("debit", summarySchema.shape.debit),
    credit: text("credit", summarySchema.shape.credit),
    difference: text("difference", summarySchema.shape.difference),
    beforeTax: text("beforeTax", summarySchema.shape.beforeTax),
    currentTax: text("currentTax", summarySchema.shape.currentTax),
    result: text("result", summarySchema.shape.result),
    retainedProfit: text("retained", summarySchema.shape.retainedProfit),
    retainedLoss: text("retained", summarySchema.shape.retainedLoss),
  },
});

export const accountRows = responseArrayField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  child: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.GRID,
    usage: { response: true },
    children: {
      code: text("account", balanceRowSchema.shape.code),
      name: text("account", balanceRowSchema.shape.name),
      opening: text("opening", balanceRowSchema.shape.opening),
      debit: text("debit", balanceRowSchema.shape.debit),
      credit: text("credit", balanceRowSchema.shape.credit),
      closing: text("closing", balanceRowSchema.shape.closing),
    },
  }),
});

export const planRows = responseArrayField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  child: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    layoutType: LayoutType.GRID,
    usage: { response: true },
    children: {
      stage: text("entry", planRowSchema.shape.stage),
      debitCode: text("debit", planRowSchema.shape.debitCode),
      creditCode: text("credit", planRowSchema.shape.creditCode),
      amount: text("amount", planRowSchema.shape.amount),
    },
  }),
});

const receiptConfig = {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.GRID,
  usage: { response: true },
  children: {
    id: text("receipt", receiptSchema.shape.id),
    postedAt: text("postedAt", receiptSchema.shape.postedAt),
    postings: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.GRID,
        usage: { response: true },
        children: {
          stage: text("entry", postingSchema.shape.stage),
          entryId: text("entry", postingSchema.shape.entryId),
          entryNumber: text("entry", postingSchema.shape.entryNumber),
        },
      }),
    }),
    evidence: objectField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      layoutType: LayoutType.GRID,
      usage: { response: true },
      children: {
        eligibility: text(
          "evidence.eligibility",
          evidenceSchema.shape.eligibility,
        ),
        reconciliation: text(
          "evidence.reconciliation",
          evidenceSchema.shape.reconciliation,
        ),
        fx: text("evidence.fx", evidenceSchema.shape.fx),
        depreciation: text(
          "evidence.depreciation",
          evidenceSchema.shape.depreciation,
        ),
        provisions: text(
          "evidence.provisions",
          evidenceSchema.shape.provisions,
        ),
        stocktake: text("evidence.stocktake", evidenceSchema.shape.stocktake),
        tax: text("evidence.tax", evidenceSchema.shape.tax),
        assessedTax: text("assessedTax", evidenceSchema.shape.assessedTax),
      },
    }),
  },
} as const;

export const receiptField = objectField(scopedTranslation, receiptConfig);
export const optionalReceiptField = objectOptionalField(
  scopedTranslation,
  receiptConfig,
);

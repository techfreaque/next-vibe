/**
 * Storage usage enums. Values are translation keys.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Where a company's files are kept. */
export const {
  enum: StorageStore,
  options: StorageStoreOptions,
  Value: StorageStoreValue,
} = createEnumOptions(scopedTranslation, {
  ORIGINALS: "enums.store.originals",
  ATTACHMENTS: "enums.store.attachments",
  DELETED_ATTACHMENTS: "enums.store.deletedAttachments",
});
export const StorageStoreDB = [
  StorageStore.ORIGINALS,
  StorageStore.ATTACHMENTS,
  StorageStore.DELETED_ATTACHMENTS,
] as const;
export type StorageStoreType = typeof StorageStoreValue;

export const {
  enum: QuotaStatus,
  options: QuotaStatusOptions,
  Value: QuotaStatusValue,
} = createEnumOptions(
  scopedTranslation,
  {
    NO_QUOTA: "enums.quota.noQuota",
    OK: "enums.quota.ok",
    NEAR: "enums.quota.near",
    OVER: "enums.quota.over",
  },
  { NO_QUOTA: "neutral", OK: "success", NEAR: "warning", OVER: "danger" },
);
export const QuotaStatusDB = [
  QuotaStatus.NO_QUOTA,
  QuotaStatus.OK,
  QuotaStatus.NEAR,
  QuotaStatus.OVER,
] as const;
export type QuotaStatusType = typeof QuotaStatusValue;

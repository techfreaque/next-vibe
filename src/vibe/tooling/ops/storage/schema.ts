import { z } from "zod";

export const platformStorageCopySchema = z.enum([
  "primary",
  "replica",
  "standalone",
]);

const storageReading = z.strictObject({
  bytes: z.int().nonnegative(),
  observedAt: z.iso.datetime(),
});

export type StorageReading = z.output<typeof storageReading>;

/**
 * One infrastructure copy. Storage payloads and physical database bytes
 * retain their individual scopes and timestamps.
 */
export const platformStorageViewSchema = z
  .strictObject({
    copy: platformStorageCopySchema,
    objectStoreCurrentPayload: storageReading.nullish(),
    postgresDatabaseFiles: storageReading.nullish(),
    // Logical payload for all buckets in the platform store, including versions.
    objectStoreVersionedPayload: storageReading.nullish(),
    chatS3CurrentPayload: storageReading.nullish(),
    chatS3VersionedPayload: storageReading.nullish(),
  })
  .transform((readings) => ({
    copy: readings.copy,
    objectStoreCurrentPayload: readings.objectStoreCurrentPayload ?? null,
    postgresDatabaseFiles: readings.postgresDatabaseFiles ?? null,
    objectStoreVersionedPayload: readings.objectStoreVersionedPayload ?? null,
    chatS3CurrentPayload: readings.chatS3CurrentPayload ?? null,
    chatS3VersionedPayload: readings.chatS3VersionedPayload ?? null,
  }));

import { readMinioVersionedPayload } from "./minio";
import { readPostgresDatabaseFiles } from "./query";
import { platformStorageCopySchema, platformStorageViewSchema } from "./schema";

async function main(): Promise<void> {
  const copy = platformStorageCopySchema.safeParse(process.argv[2]);
  if (!copy.success || process.argv.length !== 3) {
    process.stderr.write(
      `${JSON.stringify({ error: "expected_storage_copy_role" })}\n`,
    );
    process.exitCode = 2;
    return;
  }

  const postgresUrl = process.env.PLATFORM_STORAGE_POSTGRES_URL;
  const minioUrl = process.env.PLATFORM_STORAGE_MINIO_ORIGIN;
  const bucket = process.env.PLATFORM_STORAGE_CHAT_BUCKET;
  const bearer = process.env.PLATFORM_STORAGE_MINIO_BEARER;
  const origin = minioUrl ? URL.parse(minioUrl) : null;
  if (
    minioUrl &&
    (!origin ||
      !["http:", "https:"].includes(origin.protocol) ||
      origin.href !== `${origin.origin}/`)
  ) {
    process.stderr.write(
      `${JSON.stringify({ error: "expected_direct_minio_origin" })}\n`,
    );
    process.exitCode = 2;
    return;
  }

  const notConfigured = "source_not_configured";
  const [postgres, minio] = await Promise.all([
    postgresUrl
      ? readPostgresDatabaseFiles(postgresUrl, copy.data === "replica")
      : { data: null, error: notConfigured },
    origin
      ? readMinioVersionedPayload(origin, bearer, bucket)
      : { store: null, chat: null, error: notConfigured },
  ]);
  const missingSnapshot = minio.error ?? "usage_snapshot_unavailable";
  const storeError = minio.store === null ? missingSnapshot : null;
  const chatError = !bucket
    ? notConfigured
    : minio.chat === null
      ? missingSnapshot
      : null;
  const view = platformStorageViewSchema.parse({
    copy: copy.data,
    postgresDatabaseFiles: postgres.data,
    objectStoreVersionedPayload: minio.store,
    chatS3VersionedPayload: minio.chat,
  });

  const output = {
    ...view,
    sourceErrors: {
      postgresDatabaseFiles: postgres.error,
      objectStoreCurrentPayload: "current_only_byte_counter_unavailable",
      objectStoreVersionedPayload: storeError,
      chatS3CurrentPayload: "current_only_byte_counter_unavailable",
      chatS3VersionedPayload: chatError,
    },
  };
  process.stdout.write(`${JSON.stringify(output, null, 2)}\n`);
  if (
    (postgresUrl && postgres.error) ||
    (origin && storeError) ||
    (origin && bucket && chatError)
  ) {
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  void main().catch(() => {
    process.stderr.write(
      `${JSON.stringify({ error: "storage_collection_failed" })}\n`,
    );
    process.exitCode = 1;
  });
}

import type { EnvKeyName } from "@/generated/env/keys";

export const ADMIN_SETUP_KEYS = [
  "VIBE_ADMIN_USER_EMAIL",
  "VIBE_ADMIN_USER_PASSWORD",
] as const satisfies readonly EnvKeyName[];

export const S3_REQUIRED_SETUP_KEYS = [
  "S3_ENDPOINT",
  "S3_REGION",
  "S3_BUCKET",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
] as const satisfies readonly EnvKeyName[];

export const EXTRA_SETUP_KEYS = [
  "EMAIL_HOST",
  "EMAIL_PORT",
  "EMAIL_SECURE",
  "EMAIL_USER",
  "EMAIL_PASS",
  "EMAIL_FROM_EMAIL",
  "EMAIL_FROM_NAME",
  "STRIPE_SECRET_KEY",
  "NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "CHAT_STORAGE_TYPE",
  ...S3_REQUIRED_SETUP_KEYS,
  "S3_PUBLIC_URL_BASE",
] as const satisfies readonly EnvKeyName[];

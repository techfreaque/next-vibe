/**
 * Core Client Environment
 */

import { getCurrentOrigin } from "next-vibe/ui/lib/location";
import { z } from "zod";

import { defineEnvClient } from "../env/define-env-client";
import { isPreviewMode, localPreviewPort } from "../env/detect";
import { Environment, VibeMode, VibeModeValues } from "../env/env-util";

const isServer = typeof window === "undefined";
const isBrowser = !isServer && typeof document !== "undefined";

export const platform = { isServer, isReactNative: false, isBrowser };

/**
 * Rewrite a localhost app URL's port to match the local instance this process
 * targets, server-side only. Direct HTTP CLI results come from the peer.
 * Reverse-WebSocket dispatch and other local realtime consumers use this URL
 * to find the local hub. Non-localhost hosts keep their configured URL.
 */
function applyLocalInstancePort(raw: string): string {
  if (!isPreviewMode) {
    return raw;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.hostname !== "localhost" && parsed.hostname !== "127.0.0.1") {
      return raw;
    }
    parsed.port = localPreviewPort();
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return raw;
  }
}

export const {
  envClient: coreClientEnv,
  schema: coreClientEnvSchema,
  examples: coreClientEnvExamples,
} = defineEnvClient(
  {
    NODE_ENV: {
      schema: z.enum(Environment).default(Environment.DEVELOPMENT),
      value: process.env.NODE_ENV,
      example: "development",
    },
    NEXT_PUBLIC_APP_URL: {
      schema: z
        .string()
        .url()
        .default("http://localhost:3000")
        .transform((s) =>
          isBrowser ? getCurrentOrigin() : applyLocalInstancePort(s),
        ),
      value: process.env.NEXT_PUBLIC_APP_URL,
      example: "http://localhost:3000",
    },
    NEXT_PUBLIC_PROJECT_URL: {
      // eslint-disable-next-line i18next/no-literal-string
      schema: z.string().url().default("http://localhost:3000"),
      value:
        process.env.NEXT_PUBLIC_PROJECT_URL ?? process.env.NEXT_PUBLIC_APP_URL,
      example: "https://example.com",
      comment:
        "Public project URL. Set it if the project website uses a different origin from NEXT_PUBLIC_APP_URL.",
      commented: true,
    },
    NEXT_PUBLIC_VIBE_MODE: {
      schema: z.enum(VibeModeValues).default(VibeMode.DEV),
      value: process.env.NEXT_PUBLIC_VIBE_MODE,
      example: VibeMode.DEV,
      comment:
        "Instance mode. 'agent' = personal local instance (no auth wall, no payments). 'cloud' = SaaS deployment (auth, payments, receive-only sync). 'dev' = Atlas coding instance (default).",
    },
    NEXT_PUBLIC_DEBUG_PRODUCTION: {
      schema: z
        .string()
        .optional()
        .default("false")
        .transform((v) => v === "true"),
      value: process.env.NEXT_PUBLIC_DEBUG_PRODUCTION,
      example: "false",
    },
  },
  { name: "core" },
);

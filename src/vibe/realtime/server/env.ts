/**
 * Realtime Environment
 */

import "server-only";

import { z } from "zod";

import { defineEnv } from "../../env/define-env";

export const {
  env: realtimeEnv,
  schema: realtimeEnvSchema,
  examples: realtimeEnvExamples,
} = defineEnv({
  WS_PUBSUB_TYPE: {
    schema: z.enum(["local", "redis"]).optional().default("local"),
    example: "local",
    comment:
      "WebSocket pub/sub adapter. 'local' for single-instance (default), 'redis' for multi-instance broadcasting.",
    commented: true,
    fieldType: "select",
    options: ["local", "redis"],
  },
  HA_NODE: {
    schema: z.enum(["s1", "s2"]).optional(),
    example: "s1",
    comment:
      "HA only: which edge node this app runs behind. Enables the per-node served-request counts the error log uses to tell a visitor's network outage from an edge outage.",
    commented: true,
    fieldType: "select",
    options: ["s1", "s2"],
  },
  REDIS_URL: {
    schema: z.string().url().optional(),
    example: "redis://localhost:6379",
    comment:
      "Redis connection URL. Required when WS_PUBSUB_TYPE=redis for cross-instance WebSocket broadcasting.",
    commented: true,
    fieldType: "url",
  },
});

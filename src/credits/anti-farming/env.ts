import "server-only";

import { defineEnv } from "next-vibe/env/define-env";
import { z } from "zod";

const mode = z.enum(["off", "shadow", "enforce"]).default("off");
/** Free-pool guards (quota.ts, alerts.ts): on by default, "off" disables one */
const guard = z.enum(["off", "enforce"]).default("enforce");

export const {
  env: protectionEnv,
  schema: protectionEnvSchema,
  examples: protectionEnvExamples,
} = defineEnv({
  FREE_CRAWLER_MODE: {
    schema: mode,
    example: "off",
    commented: true,
    comment:
      "Log crawler signals during guest lead creation. off, shadow or enforce (logging only).",
  },
  FREE_CLUSTER_MODE: {
    schema: mode,
    example: "off",
    commented: true,
    comment:
      "Share a spending allowance across matching leads. off, shadow or enforce.",
  },
  FREE_MODEL_MODE: {
    schema: mode,
    example: "off",
    commented: true,
    comment:
      "Require purchased credits for models outside the free list. off, shadow or enforce.",
  },
  FREE_CLUSTER_CREDITS: {
    schema: z.coerce.number().finite().nonnegative().default(20),
    example: "20",
    commented: true,
    comment: "Free credits per cluster and window.",
  },
  FREE_CLUSTER_WINDOW_HOURS: {
    schema: z.coerce.number().int().min(1).max(744).default(24),
    example: "24",
    commented: true,
    comment: "Fixed spending windows in hours, aligned to the Unix epoch.",
  },
  FREE_CLUSTER_RULES: {
    schema: z.enum(["prefix", "fingerprint", "both"]).default("both"),
    example: "both",
    commented: true,
    comment:
      "Match IPv4 /24 or IPv6 /48, user-agent fingerprint, or both limits independently.",
  },
  FREE_ASN_BUDGET_MODE: {
    schema: guard,
    example: "enforce",
    commented: true,
    comment:
      "Share free credits for related signups and guests across hosting/VPN subnets in the same ASN. off or enforce.",
  },
  FREE_RELATED_POOL_MODE: {
    schema: guard,
    example: "enforce",
    commented: true,
    comment:
      "Share free credits for rapid signups and guest creation on the same subnet or with matching signup and device signals. off or enforce.",
  },
  FREE_IP_LINK_MODE: {
    schema: guard,
    example: "enforce",
    commented: true,
    comment:
      "Share free credits between accounts created within 7 days on the same exact public IP. off or enforce.",
  },
  FREE_IP_LINK_RULES: {
    schema: z.enum(["ip", "ip_ua"]).default("ip"),
    example: "ip",
    commented: true,
    comment:
      "ip: the exact IP alone links accounts. ip_ua: only exact IP plus the same user agent.",
  },
  FREE_NEWSLETTER_NETWORK_MODE: {
    schema: guard,
    example: "enforce",
    commented: true,
    comment:
      "One new newsletter credit bonus per network (subnet or hosting ASN) per month. off or enforce.",
  },
  FREE_BURST_ALERT_MODE: {
    schema: guard,
    example: "enforce",
    commented: true,
    comment:
      "Mail hi@ and thea@ when free-pool limit events burst (BURST_ALERT_THRESHOLD per hour). off or enforce.",
  },
  FREE_SIGNUP_SIGNALS_MODE: {
    schema: z.enum(["off", "shadow"]).default("shadow"),
    example: "shadow",
    commented: true,
    comment:
      "Log-only signup signals (random plus-tag alias, name + user agent cluster). off or shadow.",
  },
  FREE_MODEL_ALLOWLIST: {
    schema: z.string().default("glm-5.3-flash-uncensored,glm-5.3-flash"),
    example: "glm-5.3-flash-uncensored,glm-5.3-flash",
    commented: true,
    comment: "Comma-separated model registry IDs eligible for free credits.",
  },
});

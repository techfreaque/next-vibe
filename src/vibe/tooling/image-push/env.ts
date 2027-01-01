/**
 * Image Push / Deploy Environment
 */

import "server-only";

import { z } from "zod";

import { defineEnv } from "../../env/define-env";

export const {
  env: imagePushEnv,
  schema: imagePushEnvSchema,
  examples: imagePushEnvExamples,
} = defineEnv({
  VIBE_OPS_SOURCE_INSTANCE: {
    schema: z.string().trim().min(1).max(128).optional(),
    example: false,
    comment:
      "Default connected instance for Projects, error counts and live revision in ops-context.",
  },
  VIBE_OPS_HERMES_CLI: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Local CLI executable for ops reads when the configured production connection lives in Hermes.",
  },
  VIBE_OPS_ERROR_COUNT_READER: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Read-only executable for the fixed ops error-count query during production cutover.",
  },
  VIBE_OPS_DEPLOY_SMOKE: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Browser smoke executable accepting --edge, --out, --json and --quiet.",
  },
  VIBE_OPS_DEPLOY_EDGE_REPORT: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Read-only edge report executable accepting a UTC start, end and --json.",
  },
  VIBE_OPS_DEPLOY_MARKER: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Optional destination for the last browser-verified deployment SHA.",
  },
  VIBE_OPS_DEPLOY_HOLD: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Optional file that stops releases: while it exists ops-deploy rolls nothing out and prints its text. Rollbacks stay possible.",
  },
  VIBE_OPS_HOSTER_STATUS_URL: {
    schema: z.string().url().optional(),
    example: false,
    comment:
      "Optional summary.json address of the hoster's status page (Statuspage format). A rollout takes no node out of rotation during the hoster's work or up to two hours before it.",
  },
  VIBE_OPS_HOSTER_STATUS_MATCH: {
    schema: z
      .string()
      .min(1)
      .refine((pattern) => {
        try {
          return Boolean(new RegExp(pattern, "isu"));
        } catch {
          return false;
        }
      })
      .optional(),
    example: false,
    comment:
      "Optional regular expression for the announcements on that page that concern your servers. Tested against name, components and updates, ignoring case. Without it every announcement counts.",
  },
  VIBE_OPS_DEPLOY_RUNNING: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Optional file that holds the process id of a running release, for local jobs that must wait for it.",
  },
  VIBE_OPS_DEPLOY_TEST_LANE: {
    schema: z.string().min(1).optional(),
    example: false,
    comment:
      "Optional executable that starts the release tests when this machine has room. It gets their command as arguments.",
  },
  VIBE_OPS_DEPLOY_FREE_MEMORY_GB: {
    schema: z.coerce.number().positive().optional(),
    example: false,
    fieldType: "number",
    comment:
      "ops-deploy starts its check and its image build only while this much memory is available on this machine.",
  },
  DOCKER_BUILD_MEMORY_GB: {
    schema: z.coerce
      .number()
      .int()
      .positive()
      .max(Math.floor(Number.MAX_SAFE_INTEGER / 1e9))
      .default(30),
    example: "30",
    fieldType: "number",
    comment:
      "Total memory ceiling for the image-push BuildKit container, in decimal GB. The kernel enforces this across all build steps.",
    commented: true,
  },
  DOCKER_IMAGE_NAME: {
    schema: z.string().default("ghcr.io/techfreaque/next-vibe-app"),
    example: "ghcr.io/techfreaque/next-vibe-app",
    comment:
      "Registry + image name the prod Docker image is built and pushed to (see: vibe image-push). install-docker.sh pulls this same image on the deploy server instead of building it there.",
    commented: true,
  },
  SSH_SERVER: {
    schema: z.string().optional(),
    example: "root@203.0.113.5",
    comment:
      "Default SSH target for `vibe image-push` when --sshTarget isn't passed explicitly. Format: user@host or user@host:port.",
    commented: true,
  },
  SSH_SERVER_PWD: {
    schema: z.string().optional(),
    example: "REPLACE_WITH_your_ssh_password",
    comment:
      "Password for SSH_SERVER (or an explicit --sshTarget). If unset, `vibe image-push` falls back to the system ssh client (key/agent auth). Only used for the image transfer - never logged.",
    commented: true,
    sensitive: true,
  },
  SSH_SERVER_KEY: {
    schema: z.string().optional(),
    example: "~/.ssh/deploy_ed25519",
    comment:
      "Private key file (ed25519) for every image-push SSH call to SSH_SERVER and SSH_SERVER2. Tried first; SSH_SERVER_PWD / SSH_SERVER2_PWD stay as the sshpass fallback when the key is refused. A leading ~ expands to the home directory. Unset or missing file = the ssh client's default identities/agent.",
    commented: true,
  },
  SSH_SERVER2: {
    schema: z.string().optional(),
    example: "root@203.0.113.6",
    comment:
      "Second HA node. When set, `vibe image-push` rolls it AFTER SSH_SERVER is live and healthy (image under SSH_SERVER2_IMAGE_TAG, Server 1's .env synced, recreate, health-check, auto-rollback). Skipped with --secondary=false or an explicit --sshTarget.",
    commented: true,
  },
  SSH_SERVER2_SITES: {
    schema: z.string().optional(),
    example: "shop=/opt/shop",
    comment:
      "Other websites of this installation on SSH_SERVER2, as <site>=<folder there>, separated by commas. After the home site is out, ops-deploy ships each one that changed or whose image is 7 days old (ha/README.md).",
    commented: true,
  },
  SSH_SERVER2_PWD: {
    schema: z.string().optional(),
    example: "REPLACE_WITH_your_ssh_password",
    comment:
      "Password for SSH_SERVER2. If unset, the system ssh client's key/agent auth is used. Never logged.",
    commented: true,
    sensitive: true,
  },
  SSH_SERVER2_IMAGE_TAG: {
    schema: z.string().default("ha"),
    example: "ha",
    comment:
      "Tag the app image gets on SSH_SERVER2. Never `latest`: Server 2 co-hosts another site that runs :latest. The previous image moves to :<tag>-rollback.",
    commented: true,
  },
  SSH_SERVER2_DEPLOY_SCRIPT: {
    schema: z.string().default("/opt/next-vibe/scripts/deploy-ha-node.sh"),
    example: "/opt/next-vibe/scripts/deploy-ha-node.sh",
    comment:
      "Script run on SSH_SERVER2 after the image is loaded (synced from the deployed commit first). Set to empty string to transfer only.",
    commented: true,
  },
  SSH_SERVER2_RELAY_ADDR: {
    schema: z.string().default(""),
    example: "198.51.100.20",
    comment:
      "Public address of SSH_SERVER2 (host or host:sshPort) for the box-to-box image relay: SSH_SERVER pipes docker save over plain SSH/TCP with its restricted image-relay SSH key, which SSH_SERVER2 only accepts from SSH_SERVER's IPs (see ha/README.md). Keep image transfers off WireGuard so they cannot compete with replication or inter-node control traffic. Empty = upload to SSH_SERVER2 from this machine instead (much slower).",
    commented: true,
  },
  SSH_SERVER_ENV_PATH: {
    schema: z.string().default("/opt/next-vibe/.env"),
    example: "/opt/next-vibe/.env",
    comment:
      "Path of the prod .env on SSH_SERVER. image-push copies it to SSH_SERVER2 (server to server through this process, never written locally or logged) so both nodes share identity and keys.",
    commented: true,
  },
  SSH_DEPLOY_SCRIPT: {
    schema: z.string().default("/opt/next-vibe/scripts/install-docker.sh"),
    example: "/opt/next-vibe/scripts/install-docker.sh",
    comment:
      "Script to run on SSH_SERVER after a successful image push to trigger the deploy (docker compose pull + up). Set to empty string to skip.",
    commented: true,
  },
});

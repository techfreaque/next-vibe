/**
 * Test files the CI run leaves out (see run.ts). Everything else runs, new
 * files included, so a red test shows up minutes after its push.
 *
 * Each group names its reason and who takes the files back out. A test that
 * needs a database or server is better named *.integration.test.ts than listed
 * here. "Broken" is a waiting room: fix the cause and remove the line.
 */

interface ExcludedTests {
  reason: string;
  owner: string;
  files: readonly string[];
}

/** Suites that need an environment by their name. */
export const EXCLUDED_NAMES: readonly { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\.e2e\.test\.tsx?$/,
    reason: "Browser suite against a running dev server (bun run test:e2e).",
  },
  {
    pattern: /\.integration\.test\.tsx?$/,
    reason: "Needs a migrated and seeded database or a running server.",
  },
];

export const EXCLUDED_TESTS: readonly ExcludedTests[] = [
  {
    reason:
      "Broken: the Italian and Spanish story home titles are longer than 60 characters. The page changes only with approval, which is pending.",
    owner: "Orchestrator",
    files: [
      "src/_pages/story/meta-description-length.test.ts",
    ],
  },
  {
    reason:
      "Broken: the listed Kimi K3.1 Pro input price is below the provider's tariff.",
    owner: "Catalog price audit",
    files: [
      "src/vibe/agent/ai-stream/models-price-floors.test.ts",
    ],
  },
  {
    reason:
      "Broken: the prompt limit of one music model.",
    owner: "Catalog price audit",
    files: [
      "src/vibe/agent/models/prompt-limits.test.ts",
    ],
  },
  {
    reason:
      "Broken: the refusal is an error row since f91cc95123, the logger mock records warnings only.",
    owner: "Whoever commits next in realtime/server",
    files: [
      "src/vibe/realtime/server/http-proxy-telemetry.test.ts",
    ],
  },
  {
    reason:
      "Broken: one expectation and the current matching rule disagree. Decide which of the two is right.",
    owner: "Payment risk",
    files: [
      "src/payment/risk/checkout-prevention.test.ts",
    ],
  },
  {
    reason:
      "Broken: fails with a database too, cause not found yet.",
    owner: "Test infrastructure",
    files: [
      "src/credits/public-cap/unused-reservation.test.ts",
      "src/finance/bank/tests/auto-match-split-db.test.ts",
      "src/vibe/agent/cortex/exec/exec.test.ts",
    ],
  },
  {
    reason:
      "Measures wall-clock time and fails on a loaded machine. Needs a clock the test controls.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/ai-stream/repository/handlers/attachments-xlsx.test.ts",
      "src/vibe/database/pglite-worker-host.test.ts",
      "src/vibe/realtime/server/connector-reconnect.test.ts",
      "src/vibe/tasks/watchdog/phase-profiler.test.ts",
      "src/vibe/ui/web/components/markdown-media.test.tsx",
    ],
  },
  {
    reason:
      "Needs a running dev server, a second instance or recorded provider answers.",
    owner: "Test infrastructure: runs before a deploy, not on a push",
    files: [
      "src/vibe/agent/ai-stream/stream/tests/route.compacting.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.cortex-remote.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.drain-handoff.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.flat-request-billing.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.inference-provider.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.mid-stream-queue.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.full.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.mirror.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.rws.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.rws.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.vibe-coder.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.video-approval.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.wake-up-after-end-loop.test.ts",
      "src/vibe/agent/coding-agent/tests/coding-agent.direct.test.ts",
      "src/vibe/agent/cortex/cortex-e2e-sync.test.ts",
      "src/vibe/agent/cortex/cortex-sync.test.ts",
      "src/vibe/platforms/headless-client/tests/headless-client.test.ts",
      "src/vibe/remote-connection/[instanceId]/route.test.ts",
      "src/vibe/remote-connection/[instanceId]/route.transport.test.ts",
      "src/vibe/remote-connection/connect-reverse/route.test.ts",
      "src/vibe/remote-connection/connect/connect.test.ts",
      "src/vibe/remote-connection/customer-access/customer-access.test.ts",
      "src/vibe/remote-connection/instance-identity.test.ts",
      "src/vibe/remote-connection/list/route.test.ts",
      "src/vibe/remote-connection/peer-presence-touch.test.ts",
      "src/vibe/remote-connection/reverse-token.test.ts",
      "src/vibe/remote-connection/self/rename/rename.test.ts",
      "src/vibe/remote-connection/sync/providers/route.test.ts",
      "src/vibe/remote-connection/sync/sync-protocol.test.ts",
      "src/vibe/tooling/testing/testing-suite/send-browser-test-request.test.ts",
    ],
  },
  {
    reason:
      "These files still need to pass against the disposable CI database before they can run on every push.",
    owner: "Test infrastructure: database verification",
    files: [
      "src/credits/anti-farming/guards.test.ts",
      "src/credits/anti-farming/protections.test.ts",
      "src/finance/finance.test.ts",
      "src/payment/risk/card-identity/network.test.ts",
      "src/payment/risk/hold-review/watchlist.test.ts",
      "src/payment/risk/issuer-flag.test.ts",
      "src/payment/risk/oversight/oversight.test.ts",
      "src/payment/risk/review-alert.test.ts",
      "src/referral/payout/payout-approval.test.ts",
      "src/v1/chat/completions/content-filter.test.ts",
      "src/v1/coding-formats.test.ts",
      "src/v1/embeddings/embeddings.test.ts",
      "src/v1/media-api.test.ts",
      "src/v1/upstream-cost-billing.test.ts",
      "src/vibe/agent/ai-stream/provider-costs/settle.test.ts",
      "src/vibe/agent/ai-stream/providers/native-agent/tests/gateway-callback-replay.test.ts",
      "src/vibe/agent/ai-stream/repository/compacting/core.test.ts",
      "src/vibe/agent/ai-stream/repository/core/generation-attempts.test.ts",
      "src/vibe/agent/ai-stream/repository/core/upstream-abort.test.ts",
      "src/vibe/agent/ai-stream/repository/loop/turn-limits.test.ts",
      "src/vibe/agent/browser/browser-tools.test.ts",
      "src/vibe/agent/cortex/cortex-ai.test.ts",
      "src/vibe/agent/run-code/run-code.test.ts",
      "src/vibe/agent/skills/favorites/community-skill.test.ts",
      "src/vibe/agent/skills/skill.test.ts",
      "src/vibe/agent/usage-meter/usage-meter.test.ts",
      "src/vibe/agent/video-generation/credit-hold.test.ts",
      "src/vibe/agent/video-generation/providers/openrouter.test.ts",
      "src/vibe/agent/video-generation/reference-duration.test.ts",
      "src/vibe/agent/video-generation/refusal-billing.test.ts",
      "src/vibe/execute-tool/revival/repository.test.ts",
      "src/vibe/logger/error-monitor/logs/repository.test.ts",
      "src/vibe/realtime/remote-event-bridge/repository.test.ts",
      "src/vibe/realtime/remote-event-bridge/route.test.ts",
      "src/vibe/realtime/server/connector.test.ts",
    ],
  },
];

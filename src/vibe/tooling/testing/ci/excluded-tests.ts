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
    reason: "Run by the dedicated native gateway replay job on every push.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/ai-stream/providers/native-agent/tests/gateway-callback-replay.test.ts",
    ],
  },
  {
    reason: "Run against two disposable app instances in the CI replay job.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/cortex/cortex-sync.test.ts",
      "src/vibe/agent/skills/favorites/sync-browser.test.ts",
    ],
  },
  {
    reason:
      "Needs two running app instances with connected test databases and a realtime transport.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/ai-stream/stream/tests/route.cortex-remote.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.inference-provider.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.mirror.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-local.rws.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.direct.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.direct.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.rws.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.remote-folder.loop-remote.rws.test.ts",
      "src/vibe/agent/cortex/cortex-e2e-sync.test.ts",
      "src/vibe/platforms/headless-client/tests/headless-client.test.ts",
      "src/vibe/remote-connection/[instanceId]/route.transport.test.ts",
      "src/vibe/remote-connection/connect/connect.test.ts",
      "src/vibe/remote-connection/self/rename/rename.test.ts",
      "src/vibe/realtime/server/connector.test.ts",
    ],
  },
  {
    reason:
      "Needs an isolated browser and a running app or browser tool service.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/tooling/testing/testing-suite/send-browser-test-request.test.ts",
      "src/vibe/agent/browser/browser-tools.test.ts",
    ],
  },
  {
    reason:
      "Needs a replay fixture for the configured model and tools without provider credentials.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/ai-stream/stream/tests/route.compacting.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.cheap.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.regular.full.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.vibe-coder.test.ts",
      "src/vibe/agent/ai-stream/stream/tests/route.video-approval.test.ts",
      "src/vibe/agent/coding-agent/tests/coding-agent.direct.test.ts",
      "src/vibe/agent/cortex/cortex-ai.test.ts",
    ],
  },
  {
    reason:
      "Media adapter fixtures include OpenRouter routes that need separate review before they run in this job.",
    owner: "Test infrastructure",
    files: ["src/vibe/agent/video-generation/providers/openrouter.test.ts"],
  },
  {
    reason:
      "Local exec returns exit zero with empty stdout in the clean CI environment. Needs a fix in the shell output handling.",
    owner: "Cortex",
    files: ["src/vibe/agent/cortex/exec/exec.test.ts"],
  },
  {
    reason:
      "The non-preferred PGlite host fails to listen in the disposable test environment. The worker latency comparison also needs a controlled host workload.",
    owner: "Test infrastructure",
    files: ["src/vibe/database/pglite-worker-host.test.ts"],
  },
  {
    reason:
      "Measures wall-clock work on the test runner. Needs a deterministic check of the work performed or a controlled clock for the timing assertions.",
    owner: "Test infrastructure",
    files: [
      "src/vibe/agent/ai-stream/repository/handlers/attachments-xlsx.test.ts",
      "src/vibe/tasks/watchdog/phase-profiler.test.ts",
      "src/vibe/ui/web/components/markdown-media.test.tsx",
    ],
  },
];

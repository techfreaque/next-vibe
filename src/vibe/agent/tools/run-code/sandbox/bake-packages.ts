/**
 * Bake the run_code Python wheels into `.pyodide-packages/<version>/`.
 *
 * Runs in the Docker build (stage `run-code-packages`), so production
 * servers never download packages at runtime. Usable locally too, e.g. before
 * a local production start: `bun src/vibe/agent/tools/run-code/sandbox/bake-packages.ts`.
 * Exits non-zero when a wheel cannot be fetched or fails its checksum, which
 * fails the image build instead of shipping a sandbox that cannot start.
 */

import { preparePackages } from "./packages";

async function main(): Promise<void> {
  const result = await preparePackages({
    root: process.cwd(),
    allowDownload: true,
  });
  if (result.ok) {
    process.stdout.write(
      `run_code packages ready in ${result.cacheDir} (${String(result.downloaded)} downloaded)\n`,
    );
    return;
  }
  process.stderr.write(`run_code packages failed: ${result.reason}\n`);
  process.exit(1);
}

void main();

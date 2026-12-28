import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

import { ConfigRepositoryImpl } from "./repository";

function run(binary: string, stage: string, args: string[]): void {
  const result = spawnSync(binary, args, {
    cwd: stage,
    stdio: "inherit",
  });
  if (result.error) {
    process.stderr.write(`${result.error.message}\n`);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function formatStaged(): Promise<void> {
  const [root, stage, configPath, ...paths] = process.argv.slice(2);
  if (!root || !stage || !configPath || paths.length === 0) {
    process.exit(1);
  }

  const loaded = await ConfigRepositoryImpl.loadCheckConfig(
    { debug: (): void => undefined },
    configPath,
  );
  if (!loaded.success) {
    process.stderr.write(`${loaded.message}\n`);
    process.exit(1);
  }

  const { config } = loaded.data;
  const scratch = dirname(stage);
  const bin = join(root, "node_modules", ".bin");

  const importSort = ConfigRepositoryImpl.importSortConfig(config);
  const extensions = config.oxlint.enabled
    ? config.oxlint.lintableExtensions
    : [];
  const code = paths.filter((path) =>
    extensions.some((extension) => path.endsWith(extension)),
  );
  if (importSort && code.length > 0) {
    // Ignore patterns are relative to the config, so use the staged root.
    const lintPath = join(stage, ".commit-import-sort.json");
    writeFileSync(lintPath, JSON.stringify(importSort));
    run(join(bin, "oxlint"), stage, [
      "--config",
      lintPath,
      "--disable-nested-config",
      "--no-error-on-unmatched-pattern",
      "--fix",
      "--",
      ...code,
    ]);
  }

  if (config.prettier.enabled) {
    const formatterPath = join(scratch, "oxfmt.json");
    const ignorePath = join(stage, ".commit-format-ignore");
    writeFileSync(
      formatterPath,
      JSON.stringify(ConfigRepositoryImpl.buildOxfmtConfig(config.prettier)),
    );
    writeFileSync(
      ignorePath,
      ConfigRepositoryImpl.formatIgnorePatterns(config).join("\n"),
    );
    run(join(bin, "oxfmt"), stage, [
      "--config",
      formatterPath,
      "--ignore-path",
      ignorePath,
      "--no-error-on-unmatched-pattern",
      "--",
      ...paths,
    ]);
  }
}

void formatStaged();

import { describe, expect, it } from "bun:test";

import { parseStatusZ } from "./commit-drift";

describe("parseStatusZ", () => {
  it("keeps worktree changes and untracked files, ignores index-only entries", () => {
    const output = Buffer.from(
      [
        " M src/generated/endpoints/meta/en.ts",
        "MM AGENTS.md",
        "M  src/api-keys/repository.ts",
        "D  src/old.test.ts",
        " D src/generated/routes/stale.ts",
        "?? src/generated/seo/new.ts",
        "",
      ].join("\0"),
    );
    expect(parseStatusZ(output)).toEqual([
      { path: "src/generated/endpoints/meta/en.ts", deleted: false },
      { path: "AGENTS.md", deleted: false },
      { path: "src/generated/routes/stale.ts", deleted: true },
      { path: "src/generated/seo/new.ts", deleted: false },
    ]);
  });
});

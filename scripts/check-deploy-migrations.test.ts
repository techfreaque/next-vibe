import { describe, expect, it } from "bun:test";

import { pendingMigrationCount } from "./check-deploy-migrations";

describe("secondary rollout migration check", () => {
  const candidate = [
    { folderMillis: 100 },
    { folderMillis: 200 },
    { folderMillis: 300 },
  ];

  it("finds migrations pending on a writer that serves the previous image", () => {
    expect(pendingMigrationCount(candidate, 100)).toBe(2);
  });

  it("allows deployments to a writer at or ahead of the candidate schema", () => {
    expect(pendingMigrationCount(candidate, 300)).toBe(0);
    expect(pendingMigrationCount(candidate, 400)).toBe(0);
  });

  it("requires the candidate's migrations on an empty migration journal", () => {
    expect(pendingMigrationCount(candidate, 0)).toBe(3);
  });
});

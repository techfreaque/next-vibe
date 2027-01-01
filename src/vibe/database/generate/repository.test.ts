import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it, setDefaultTimeout } from "bun:test";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import { DatabaseGenerateRepository } from "./repository";

// Every step starts drizzle-kit.
setDefaultTimeout(60_000);

const root = process.cwd();
const project = mkdtempSync(join(tmpdir(), "dgen-"));
const logger = createEndpointLogger(false, defaultLocale);

const generate = async (columns: string): Promise<string | true> => {
  writeFileSync(
    join(project, "schema.ts"),
    `import { integer, pgTable, text } from "drizzle-orm/pg-core";
export const cars = pgTable("cars", { id: integer("id").primaryKey(), ${columns} });`,
  );
  const result = await DatabaseGenerateRepository.runGenerate(logger);
  return result.success || result.message;
};

mkdirSync(join(project, "drizzle"));
symlinkSync(join(root, "node_modules"), join(project, "node_modules"));
writeFileSync(join(project, "package.json"), "{}");
writeFileSync(
  join(project, "drizzle.config.ts"),
  `export default { schema: "./schema.ts", out: "./drizzle", dialect: "postgresql" };`,
);
process.chdir(project);
afterAll(() => {
  process.chdir(root);
});

describe("vibe dgen", () => {
  it("is a success only when the version before can run on the result", async () => {
    expect(await generate(`plate: text("plate"), km: integer("km")`)).toBe(true);
    expect(await generate(`plate: text("plate"), km: integer("km")`)).toBe(true);
    expect(
      await generate(
        `plate: text("plate"), km: integer("km"), way: text("way").notNull().default("")`,
      ),
    ).toBe(true);
    const dropped = await generate(
      `plate: text("plate"), way: text("way").notNull().default("")`,
    );
    expect(dropped).toContain('cars: drops a column (DROP COLUMN "km")');
    expect(dropped).toContain("-- contract: ");
    // A rename asks a question that nobody answers here.
    expect(
      await generate(
        `sign: text("sign"), way: text("way").notNull().default("")`,
      ),
    ).toContain("stopped at a question");
  });
});

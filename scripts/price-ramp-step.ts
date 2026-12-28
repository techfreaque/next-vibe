/**
 * Apply the next due step of the gradual price ramp (src/products/price-ramp.ts).
 *
 *   bun scripts/price-ramp-step.ts           # show what would change today
 *   bun scripts/price-ramp-step.ts --apply   # rewrite src/products/constants.ts
 *   bun scripts/price-ramp-step.ts --output=<file> # write a candidate for the commit gate
 *
 * At most one step per run, never before its date, never while the ramp is
 * disabled, and nothing after the last step (the target). Commit the rewritten
 * constants.ts on its own and run `vibe gen`: the model changelog dates the
 * "repriced" entry on that commit.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import {
  applyRampStep,
  nextRampStep,
  PRICE_RAMP,
  readPriceFactors,
} from "../src/products/price-ramp";

const TARGET = join(import.meta.dir, "..", "src/products/constants.ts");

function main(): number {
  const output = process.argv
    .find((arg) => arg.startsWith("--output="))
    ?.slice("--output=".length);
  const apply = process.argv.includes("--apply");
  if (output === "" || (output !== undefined && apply)) {
    process.stderr.write("Use --apply or --output=<file>.\n");
    return 2;
  }
  const source = readFileSync(TARGET, "utf8");
  const current = readPriceFactors(source);
  if (!current) {
    process.stderr.write("constants.ts lacks a price factor literal.\n");
    return 2;
  }
  const today = new Date().toISOString().slice(0, 10);
  const decision = nextRampStep(PRICE_RAMP, current, today);
  switch (decision.kind) {
    case "disabled":
      process.stdout.write("Price ramp is disabled. Nothing to do.\n");
      return 0;
    case "invalid":
      process.stderr.write(`Price ramp is invalid: ${decision.reason}\n`);
      return 2;
    case "atTarget":
      process.stdout.write("Prices are at the ramp target. Nothing to do.\n");
      return 0;
    case "notDue":
      process.stdout.write(
        `Next step is due on ${decision.next.effectiveFrom}. Nothing to do today.\n`,
      );
      return 0;
    case "apply":
      break;
  }
  const { step, index } = decision;
  process.stdout.write(
    `Step ${index + 1}/${PRICE_RAMP.steps.length} (${step.effectiveFrom}): standard markup ${current.standardMarkup} -> ${step.standardMarkup}, OpenRouter ${current.openrouterMarkup} -> ${step.openrouterMarkup}${
      step.paidNetCashPerCreditUsd === undefined
        ? ""
        : `, net cash per paid credit ${current.paidNetCashPerCreditUsd} -> ${step.paidNetCashPerCreditUsd}`
    }\n`,
  );
  if (!apply && output === undefined) {
    process.stdout.write("Dry run. Pass --apply to write constants.ts.\n");
    return 0;
  }
  const next = applyRampStep(source, step);
  if (!next) {
    process.stderr.write("constants.ts lacks a price factor literal.\n");
    return 2;
  }
  if (output !== undefined) {
    writeFileSync(output, next, { flag: "wx" });
    return 0;
  }
  writeFileSync(TARGET, next);
  process.stdout.write(
    "Wrote src/products/constants.ts. Commit it alone, then run vibe gen for the changelog entry.\n",
  );
  return 0;
}

process.exitCode = main();

/**
 * One agent in its own process, for the `*.e2e.test.ts` files here. Reads one browser tool
 * call per line and answers each with one line. End of input = the agent ends.
 */

import { createInterface } from "node:readline";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { isContentResponse } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { scopedTranslation } from "./i18n";
import { BrowserRepository } from "./repository";
import { closeTabsAtAgentEnd } from "./tabs";

const callSchema = z.object({
  tool: z.string(),
  args: z.record(z.string(), z.json()),
});

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);

async function runAgent(): Promise<void> {
  for await (const line of createInterface({ input: process.stdin })) {
    const { tool, args } = callSchema.parse(JSON.parse(line));
    if (tool === "sign_in") {
      const result = await BrowserRepository.signIn(
        { url: z.string().parse(args["url"]) },
        t,
        logger,
        Platform.MCP,
        undefined,
      );
      const answer = result.success
        ? {
            ok: true,
            text: `signedIn=${result.data.signedIn} ${result.data.result[0]?.text}`,
          }
        : { ok: false, text: result.message };
      process.stdout.write(`@answer ${JSON.stringify(answer)}\n`);
      continue;
    }
    const result = await BrowserRepository.executeTool(
      { tool, arguments: JSON.stringify(args) },
      t,
      logger,
      Platform.MCP,
      undefined,
    );
    const answer = isContentResponse(result)
      ? { ok: true, text: "" }
      : result.success
        ? {
            ok: result.data.success,
            text: result.data.result
              .map((block) => block.text ?? "")
              .join("\n"),
          }
        : { ok: false, text: result.message };
    process.stdout.write(`@answer ${JSON.stringify(answer)}\n`);
  }
  await closeTabsAtAgentEnd();
}

void runAgent().then(() => process.exit(0));

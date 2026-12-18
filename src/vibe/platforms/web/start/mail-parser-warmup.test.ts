import { afterAll, expect, it } from "bun:test";
import { createRequire } from "node:module";

import {
  closeMailParserWorker,
  parseMail,
} from "@/messenger/mail-parser/parse-mail";

import { warmMailParser } from "./mail-parser-warmup";

afterAll(async () => {
  await closeMailParserWorker();
});

it("starts the parser thread without loading mailparser on the main thread", async () => {
  const phases: string[] = [];
  await warmMailParser((phase) => {
    phases.push(phase);
    return (): void => {
      phases.push(`end:${phase}`);
    };
  });
  expect(phases).toEqual(["mail-parser-worker", "end:mail-parser-worker"]);
  const requireApp = createRequire(import.meta.url);
  expect(requireApp.cache[requireApp.resolve("mailparser")]).toBeUndefined();
  const mail = await parseMail("Subject: Warming check\r\n\r\nMessage body");
  expect(mail.subject).toBe("Warming check");
  expect(mail.text?.trim()).toBe("Message body");
  expect(requireApp.cache[requireApp.resolve("mailparser")]).toBeUndefined();
});

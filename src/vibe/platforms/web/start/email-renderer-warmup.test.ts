import { expect, it } from "bun:test";

import { warmEmailRenderer } from "./email-renderer-warmup";

it("warms React DOM in separate phases before the first email render", async () => {
  const phases: string[] = [];
  await warmEmailRenderer("development", (label) => {
    phases.push(label);
    return (): void => {
      phases.push(`end:${label}`);
    };
  });
  expect(phases).toEqual([
    "startup-email-renderer:react-dom-server.bun",
    "end:startup-email-renderer:react-dom-server.bun",
    "startup-email-renderer:react-dom-server-legacy.browser",
    "end:startup-email-renderer:react-dom-server-legacy.browser",
    "startup-email-renderer:render",
    "end:startup-email-renderer:render",
  ]);
});

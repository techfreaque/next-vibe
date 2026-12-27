import { DefaultFolderId } from "next-vibe/core/execution-context";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { describe, expect } from "vitest";

import {
  chatReady,
  createE2EUser,
  deleteE2EUser,
  seedMessage,
  seedThread,
  signInAs,
  suppressOnboarding,
} from "../testing/e2e-seed";

describe("Shared thread links", () => {
  const e2e = useE2E("agent/chat/shared-thread-access");

  e2e.it(
    "leaves a refused thread before starting browser reads",
    async (fixture) => {
      const { page, context, gotoReady, uniqueEmail, cleanup } = fixture;
      const owner = await createE2EUser(uniqueEmail("shared-owner"));
      cleanup(() => deleteE2EUser(owner));
      const reader = await createE2EUser(uniqueEmail("shared-reader"));
      cleanup(() => deleteE2EUser(reader));
      const rootFolderId = DefaultFolderId.SHARED;
      const threadId = await seedThread(owner, {
        rootFolderId,
        title: "Shared placement fixture",
      });
      const message = "Shared thread access fixture";
      await seedMessage(owner, threadId, message);
      await suppressOnboarding(context);
      const path = `/threads/${rootFolderId}/${threadId}`;

      await signInAs(fixture, reader);
      const threadReads: string[] = [];
      page.on("request", (request) => {
        const { pathname } = new URL(request.url());
        if (
          endpointMethod(request) === "GET" &&
          pathname.startsWith("/api/") &&
          pathname.includes(`/threads/${threadId}`)
        ) {
          threadReads.push(pathname);
        }
      });
      await gotoReady(path, chatReady(page));
      expect(new URL(page.url()).pathname).toMatch(/\/threads\/shared\/new$/);
      expect(threadReads).toEqual([]);
      expect(await page.getByText(message, { exact: true }).count()).toBe(0);

      await signInAs(fixture, owner);
      await gotoReady(path, chatReady(page));
      expect(new URL(page.url()).pathname).toContain(path);
      await page.getByText(message, { exact: true }).first().waitFor({
        state: "visible",
      });
    },
  );
});

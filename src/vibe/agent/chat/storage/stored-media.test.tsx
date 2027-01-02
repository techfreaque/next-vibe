/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { isUnavailableMediaFallback } from "next-vibe/logger/client-context";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as realPathname from "next-vibe/ui/hooks/use-pathname";
import * as realContext from "next-vibe/unified-ui/_shared/use-widget-context";
import * as realMutation from "next-vibe/unified-ui/hooks/mutation-executor";
import { act } from "react";
import { createRoot } from "react-dom/client";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const logger = createEndpointLogger(false, defaultLocale);
let fileExists = true;
let asked = 0;

void mock.module("next-vibe/ui/hooks/use-pathname", () => ({
  ...realPathname,
  usePathname: () => "/en-GLOBAL/threads/private/new",
}));
void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
  ...realContext,
  useWidgetUser: () => user,
  useWidgetLogger: () => logger,
  useWidgetLocale: () => defaultLocale,
}));
void mock.module("next-vibe/unified-ui/hooks/mutation-executor", () => ({
  ...realMutation,
  executeMutation: async ({
    requestData: { paths },
  }: {
    requestData: { paths: string[] };
  }) => {
    asked += 1;
    const expiresAt = Math.floor(Date.now() / 1000) + 3600 + asked;
    return success(
      fileExists
        ? {
            urls: paths.map((path) => ({
              path,
              url: `${path}?fileExpires=${expiresAt}&fileSig=${"b".repeat(64)}`,
              expiresAt,
            })),
          }
        : {
            urls: [],
            refusedPaths: paths,
            missingReasons: { "thread-deleted": paths.length },
          },
    );
  },
}));

it("replaces a dead player only when the signer refuses its file (prod _B6uzZKUMnx4-UiU)", async () => {
  const dom = new JSDOM("<!doctype html><body></body>", {
    url: "https://app.example.com/",
  });
  const globals = {
    window: dom.window,
    document: dom.window.document,
    navigator: dom.window.navigator,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
  const previous = Object.keys(globals).map(
    (key): [string, PropertyDescriptor | undefined] => [
      key,
      Object.getOwnPropertyDescriptor(globalThis, key),
    ],
  );
  for (const [key, value] of Object.entries(globals)) {
    Object.defineProperty(globalThis, key, {
      configurable: true,
      writable: true,
      value,
    });
  }
  const { StoredAudio, StoredFileLink, StoredVideo } =
    await import("./stored-media");
  const container = dom.window.document.createElement("div");
  dom.window.document.body.append(container);
  const root = createRoot(container);
  const settle = (): Promise<void> =>
    act(async () => {
      await Bun.sleep(60);
    });
  try {
    // A download before the signed link is there would ask with cookies only.
    const file = `/api/en-GLOBAL/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.mp3`;
    act(() => {
      root.render(
        <StoredFileLink key="file" href={file} download>
          get
        </StoredFileLink>,
      );
    });
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toBe("get");
    await settle();
    expect(container.querySelector("a")?.getAttribute("href")).toContain(
      "fileSig=",
    );

    for (const [tag, Player] of [
      ["video", StoredVideo],
      ["audio", StoredAudio],
    ] as const) {
      const src = `/api/en-GLOBAL/vibe/agent/chat/threads/files/${crypto.randomUUID()}/${crypto.randomUUID()}.mp4`;
      const onError = mock(() => undefined);
      const fail = async (): Promise<Event> => {
        const failure = new dom.window.Event("error");
        await act(async () => {
          container.querySelector(tag)?.dispatchEvent(failure);
        });
        await settle();
        return failure;
      };
      fileExists = true;
      asked = 0;
      await act(async () => root.render(<Player key={tag} src={src} onError={onError} />));
      await settle();
      const link = container.querySelector(tag)?.getAttribute("src");
      expect(link).toContain("fileSig=");

      // The file is still there: same player, same address, and no loop.
      const readable = await fail();
      await fail();
      expect(asked).toBe(2);
      expect(onError).toHaveBeenCalledTimes(2);
      expect(container.querySelector(tag)?.getAttribute("src")).toBe(link);
      expect(isUnavailableMediaFallback(readable)).toBe(false);

      // A player opened later for the same link, after the chat was deleted.
      fileExists = false;
      await act(async () => root.render(<Player key={`${tag}-2`} src={src} />));
      const refused = await fail();
      expect(container.querySelector(tag)).toBeNull();
      expect(container.textContent).not.toBe("");
      expect(isUnavailableMediaFallback(refused)).toBe(true);
    }
  } finally {
    await act(async () => root.unmount());
    for (const [key, descriptor] of previous) {
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    }
    dom.window.close();
  }
});

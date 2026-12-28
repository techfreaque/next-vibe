/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, afterEach, beforeAll, expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { success } from "next-vibe/core/route/response.schema";

import { cancelUntilAnswered } from "./cancel-until-answered";

const page = new JSDOM("", { url: "http://localhost" });
const send = mock(async () => success({ cancelled: true }));
const originalWindow = Object.getOwnPropertyDescriptor(globalThis, "window");

beforeAll(() => {
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: page.window,
  });
});
afterEach(() => send.mockClear());
afterAll(() => {
  if (originalWindow) {
    Object.defineProperty(globalThis, "window", originalWindow);
  } else {
    Reflect.deleteProperty(globalThis, "window");
  }
});

const closePage = (): void => {
  page.window.dispatchEvent(new page.window.Event("pagehide"));
};

it("sends a last copy when the page closes before an answer", async () => {
  const answered = Promise.withResolvers<undefined>();
  send.mockImplementationOnce(async () => {
    await answered.promise;
    return success({ cancelled: true });
  });
  const stopping = cancelUntilAnswered(send, () => true);
  closePage();
  expect(send).toHaveBeenCalledTimes(2);
  answered.resolve(undefined);
  await stopping;
  closePage();
  expect(send).toHaveBeenCalledTimes(2);
});

it("sends none once the thread shows no stopping any more", async () => {
  const answered = Promise.withResolvers<undefined>();
  send.mockImplementationOnce(async () => {
    await answered.promise;
    return success({ cancelled: true });
  });
  const stopping = cancelUntilAnswered(send, () => false);
  closePage();
  expect(send).toHaveBeenCalledTimes(1);
  answered.resolve(undefined);
  await stopping;
});

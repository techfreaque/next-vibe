/// <reference path="../../../../../unified-ui/hooks/jsdom.d.ts" />

import { expect, it, mock } from "bun:test";
import { JSDOM } from "jsdom";
import { LoggerContext } from "next-vibe/logger/context";
import { createEndpointLogger } from "next-vibe/logger/server";
import { act, type JSX } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";

import skillDefinition from "../../../../skills/[id]/definition";
import { ChatModelId } from "../../../models";

const example = skillDefinition.GET.responseSchema.parse(
  skillDefinition.GET.examples.responses?.getDefault,
);
const bootSkill = { ...example, name: "Saved companion" };
const liveSkill = { ...example, name: "Updated companion" };
const logger = createEndpointLogger(false, "en-GLOBAL");

void mock.module("../../../../skills/[id]/hooks", () => ({
  useSkill: () => ({ read: { data: liveSkill } }),
}));

it("hydrates the prefetched companion before displaying the live skill", async () => {
  const widgetHooks =
    await import("next-vibe/unified-ui/_shared/use-widget-context");
  void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
    ...widgetHooks,
    useWidgetLogger: () => logger,
    useWidgetUser: () => null,
  }));
  const { Selector } = await import("./index");
  function selection(skillId: string): JSX.Element {
    return (
      <LoggerContext.Provider value={logger}>
        <Selector
          skillId={skillId}
          modelId={ChatModelId.KIMI_K3}
          initialSkillData={bootSkill}
          locale="en-GLOBAL"
        />
      </LoggerContext.Provider>
    );
  }
  const button = selection("thea");
  const html = renderToString(button);
  expect(html).toContain(bootSkill.name);
  expect(html).toContain("Kimi K3");
  expect(html).not.toContain("credits");
  expect(html).not.toContain("short reply");
  expect(html).not.toContain(liveSkill.name);
  expect(renderToString(selection("other-skill"))).not.toContain(
    bootSkill.name,
  );

  const dom = new JSDOM("<!doctype html><body></body>");
  const container = dom.window.document.body;
  container.innerHTML = html;
  const serverButton = container.querySelector("button");
  const globals = ["document", "window", "IS_REACT_ACT_ENVIRONMENT"];
  const previous = globals.map((key) =>
    Object.getOwnPropertyDescriptor(globalThis, key),
  );
  const errors: string[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    Object.assign(globalThis, {
      document: dom.window.document,
      window: dom.window,
      IS_REACT_ACT_ENVIRONMENT: true,
    });
    await act(async () => {
      root = hydrateRoot(container, button, {
        onRecoverableError: (error) => errors.push(String(error)),
      });
    });
    expect(errors).toEqual([]);
    expect(container.querySelector("button")).toBe(serverButton);
    expect(container.textContent).toContain(liveSkill.name);
  } finally {
    await act(async () => root?.unmount());
    globals.forEach((key, index) => {
      const descriptor = previous[index];
      if (descriptor) {
        Object.defineProperty(globalThis, key, descriptor);
      } else {
        Reflect.deleteProperty(globalThis, key);
      }
    });
    dom.window.close();
  }
});

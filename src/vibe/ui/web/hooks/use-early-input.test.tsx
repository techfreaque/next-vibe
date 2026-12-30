/// <reference path="../../../unified-ui/hooks/jsdom.d.ts" />

import { afterAll, afterEach, describe, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import {
  act,
  type JSX,
  StrictMode,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import type { Root } from "react-dom/client";

import { Input } from "../components/input";
import { Textarea } from "../components/textarea";
import { FORM_SUBMIT_QUEUE_SCRIPT } from "../lib/form-submit-queue";

const dom = new JSDOM('<!doctype html><div id="root"></div>', {
  url: "https://example.com",
  runScripts: "dangerously",
});
const bootstrap = dom.window.document.createElement("script");
bootstrap.textContent = FORM_SUBMIT_QUEUE_SCRIPT;
dom.window.document.head.append(bootstrap);
const globals = {
  window: dom.window,
  document: dom.window.document,
  Event: dom.window.Event,
  HTMLInputElement: dom.window.HTMLInputElement,
  HTMLTextAreaElement: dom.window.HTMLTextAreaElement,
  IS_REACT_ACT_ENVIRONMENT: true,
};
const originals = Object.entries(globals).map(([name, value]) => {
  const original = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value,
  });
  return [name, original] as const;
});
// React decides at import which browser events it listens to.
const reactDom = Promise.all([
  import("react-dom/client"),
  import("react-dom/server"),
]);

let root: Root | undefined;
let reports: string[] = [];

afterEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  reports = [];
});

afterAll(() => {
  for (const [name, original] of originals) {
    if (original) {
      Object.defineProperty(globalThis, name, original);
    } else {
      Reflect.deleteProperty(globalThis, name);
    }
  }
  dom.window.close();
});

type Kind = "textarea" | "email" | "password" | "color" | "number";

function Field({
  kind,
  initial = "",
  layoutDraft,
  lateRender = false,
}: {
  kind: Kind;
  initial?: string;
  /** A draft the parent restores in its layout effect. */
  layoutDraft?: string;
  /** The parent renders again right after its start, as the chat box does. */
  lateRender?: boolean;
}): JSX.Element {
  const [value, setValue] = useState(initial);
  const [, setOpened] = useState(false);
  useLayoutEffect(() => {
    if (layoutDraft !== undefined) {
      setValue(layoutDraft);
    }
    if (lateRender) {
      setOpened(true);
    }
  }, [layoutDraft, lateRender]);
  const [, setSettled] = useState(false);
  useEffect(() => setSettled(true), []);
  const report = (text: string): void => {
    reports.push(text);
    setValue(text);
  };
  return kind === "textarea" ? (
    <Textarea value={value} onChangeText={report} />
  ) : kind === "number" ? (
    <Input type="number" value={Number(value)} onChangeText={report} />
  ) : (
    <Input type={kind} value={value} onChangeText={report} />
  );
}

/** Server markup, then what happens before React, then React. */
async function start(
  server: JSX.Element,
  before: string | null,
  client = server,
  announceEdit = false,
): Promise<HTMLInputElement | HTMLTextAreaElement> {
  const [{ hydrateRoot }, { renderToString }] = await reactDom;
  const container = dom.window.document.getElementById("root");
  if (!container) {
    return expect.unreachable("no root");
  }
  container.innerHTML = renderToString(server);
  const field = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    "input, textarea",
  );
  if (!field) {
    return expect.unreachable("no field");
  }
  if (before !== null) {
    field.value = before;
    if (announceEdit) {
      field.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    }
  }
  await act(async () => {
    root = hydrateRoot(container, client, { onRecoverableError: () => undefined });
  });
  return field;
}

async function changeEvents(field: HTMLElement): Promise<void> {
  await act(async () => {
    field.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
    field.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  });
}

describe("text entered before React starts", () => {
  for (const typed of ["replacement", ""]) {
    it(`keeps an edit to a populated textarea (${JSON.stringify(typed)})`, async () => {
      const field = <Field kind="textarea" initial="server draft" lateRender />;
      const input = await start(field, typed, field, true);

      expect(input.value).toBe(typed);
      expect(reports).toEqual([typed]);
    });
  }

  for (const kind of ["textarea", "email", "password"] as const) {
    it(`keeps it in a ${kind} field and reports it once`, async () => {
      const field = await start(<Field kind={kind} lateRender />, "me@example.com");
      expect(field.value).toBe("me@example.com");
      expect(reports).toEqual(["me@example.com"]);
      // A browser that announces its autofill afterwards adds nothing.
      await changeEvents(field);
      expect(reports).toEqual(["me@example.com"]);
    });
  }

  it("reports later typing as usual", async () => {
    const field = await start(<Field kind="email" />, "me");
    Reflect.set(dom.window.HTMLInputElement.prototype, "value", "me@", field);
    await changeEvents(field);
    expect(reports).toEqual(["me", "me@"]);
    expect(field.value).toBe("me@");
  });

  it("reports once in strict mode", async () => {
    await start(
      <StrictMode>
        <Field kind="textarea" />
      </StrictMode>,
      "early",
    );
    expect(reports).toEqual(["early"]);
  });

  for (const [kind, initial, typed] of [
    ["textarea", "", "typed"],
    ["email", "old@example.com", "new@example.com"],
  ] as const) {
    it(`lets it win over the server's text and a restored draft in a ${kind} field`, async () => {
      const field = await start(
        <Field kind={kind} initial={initial} layoutDraft="draft@example.com" />,
        typed,
      );
      expect(field.value).toBe(typed);
      expect(reports).toEqual([typed]);
    });
  }
});

describe("a field nobody touched", () => {
  for (const [kind, initial] of [
    ["textarea", "two\r\nlines"],
    ["email", "me@example.com"],
    ["color", ""],
    ["number", "1.50"],
  ] as const) {
    it(`reports nothing for ${kind}`, async () => {
      await start(<Field kind={kind} initial={initial} lateRender />, null);
      expect(reports).toEqual([]);
    });
  }

  it("shows a draft that only the browser knows", async () => {
    const field = await start(
      <Field kind="textarea" initial="old" />,
      null,
      <Field kind="textarea" initial="draft" />,
    );
    expect(field.value).toBe("draft");
    expect(reports).toEqual([]);
  });

  it("never replaces a draft with an emptied field", async () => {
    const field = await start(
      <Field kind="textarea" initial="old" layoutDraft="draft" />,
      "",
    );
    expect(field.value).toBe("draft");
    expect(reports).toEqual([]);
  });
});

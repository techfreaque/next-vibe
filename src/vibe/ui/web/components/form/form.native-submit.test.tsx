/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, beforeEach, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX } from "react";
import type { Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Controller, useForm } from "react-hook-form";

import { FORM_SUBMIT_QUEUE_SCRIPT } from "../../lib/form-submit-queue";
import { FormElement } from "../form-element";
import { Form } from "./form";

interface Values {
  email: string;
  password: string;
}

function Login({
  onSubmit,
}: {
  onSubmit: (values: Values) => void;
}): JSX.Element {
  const form = useForm<Values>({ defaultValues: { email: "", password: "" } });
  return (
    <Form form={form} onSubmit={() => form.handleSubmit(onSubmit)()}>
      <Controller
        name="email"
        control={form.control}
        render={({ field }) => <input {...field} />}
      />
      <Controller
        name="password"
        control={form.control}
        render={({ field }) => <input type="password" {...field} />}
      />
      <button type="submit">Log in</button>
    </Form>
  );
}

const KEYS = [
  "window",
  "document",
  "Element",
  "HTMLButtonElement",
  "HTMLInputElement",
  "IS_REACT_ACT_ENVIRONMENT",
] as const;
let previous: [string, PropertyDescriptor | undefined][] = [];
let dom: JSDOM;

beforeEach(() => {
  previous = KEYS.map((key) => [
    key,
    Object.getOwnPropertyDescriptor(globalThis, key),
  ]);
  dom = new JSDOM(
    `<!doctype html><head><script>${FORM_SUBMIT_QUEUE_SCRIPT}</script></head><body><div id="root">${renderToString(<Login onSubmit={() => undefined} />)}</div></body>`,
    { runScripts: "dangerously", url: "http://localhost:3000/login" },
  );
  Object.assign(globalThis, {
    window: dom.window,
    document: dom.window.document,
    Element: dom.window.Element,
    HTMLButtonElement: dom.window.HTMLButtonElement,
    HTMLInputElement: dom.window.HTMLInputElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
});

afterEach(() => {
  for (const [key, descriptor] of previous) {
    if (descriptor) {
      Object.defineProperty(globalThis, key, descriptor);
    } else {
      Reflect.deleteProperty(globalThis, key);
    }
  }
});

function typeAndSubmit(): void {
  const { document } = dom.window;
  document.querySelectorAll("input").forEach((input) => {
    input.value = input.name === "email" ? "a@example.com" : "typed early";
  });
  document.querySelector("button")?.click();
}

it("never lets a form put its fields into a URL", () => {
  expect(renderToString(<Form>x</Form>)).toContain('method="post"');
  expect(renderToString(<FormElement>x</FormElement>)).toContain(
    'method="post"',
  );
});

it("replays a submit made before hydration with what was typed", async () => {
  typeAndSubmit();
  expect(dom.window.__vibeFormQueue?.queued.size).toBe(1);
  const received: Values[] = [];
  const container = dom.window.document.getElementById("root");
  if (!container) {
    expect.unreachable("root is in the document");
  }
  // React DOM decides at load time whether the page fires "input" events.
  const { hydrateRoot } = await import("react-dom/client");
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(
      container,
      <Login onSubmit={(values) => received.push(values)} />,
    );
  });
  expect(received).toEqual([
    { email: "a@example.com", password: "typed early" },
  ]);
  // From here on the form handles its own submits, once each.
  await act(async () => {
    dom.window.document.querySelector("button")?.click();
  });
  expect(received).toHaveLength(2);
  await act(async () => root?.unmount());
});

it("sends a held form natively when one of our scripts cannot load", () => {
  const sent: string[] = [];
  dom.window.HTMLFormElement.prototype.submit = function submit(
    this: HTMLFormElement,
  ): void {
    sent.push(this.method);
  };
  typeAndSubmit();
  const fail = (src: string): void => {
    const script = dom.window.document.createElement("script");
    script.type = "text/plain";
    script.src = src;
    dom.window.document.head.append(script);
    script.dispatchEvent(new dom.window.Event("error"));
  };
  fail("https://ads.example/x.js");
  expect(sent).toEqual([]);
  fail("http://localhost:3000/assets/app.js");
  expect(sent).toEqual(["post"]);
});

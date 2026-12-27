/// <reference path="../../../../unified-ui/hooks/jsdom.d.ts" />

import { afterEach, beforeEach, expect, it } from "bun:test";
import { JSDOM } from "jsdom";
import { act, type JSX, useEffect, useState } from "react";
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

interface Fields {
  topic: string;
  tags: string[];
  size: string;
  agree: boolean;
  news: boolean;
  due: string;
  level: string;
  secret: string;
  note: string;
}

const DEFAULTS: Fields = {
  topic: "help",
  tags: ["b"],
  size: "m",
  agree: false,
  news: true,
  due: "2026-01-02",
  level: "50",
  secret: "from code",
  note: "draft",
};

/**
 * Every field type. The server renders the topic select without options, as a
 * styled select does, and the hidden
 * field empty.
 */
function AllFields({
  server,
  onSubmit,
}: {
  server: boolean;
  onSubmit: (values: Fields) => void;
}): JSX.Element {
  const [values, setValues] = useState(DEFAULTS);
  const [mounted, setMounted] = useState(!server);
  useEffect(() => setMounted(true), []);
  const set = (patch: Partial<Fields>): void =>
    setValues((current) => ({ ...current, ...patch }));
  return (
    <Form onSubmit={() => onSubmit(values)}>
      <select
        name="topic"
        value={mounted ? values.topic : ""}
        onChange={(e) => set({ topic: e.target.value })}
      >
        <option value="" />
        {mounted && (
          <>
            <option value="help">help</option>
            <option value="bug">bug</option>
          </>
        )}
      </select>
      <select
        name="tags"
        multiple
        value={values.tags}
        onChange={(e) =>
          set({ tags: [...e.target.selectedOptions].map((o) => o.value) })
        }
      >
        <option value="a">a</option>
        <option value="b">b</option>
        <option value="c">c</option>
      </select>
      {["s", "m", "l"].map((size) => (
        <input
          key={size}
          type="radio"
          name="size"
          value={size}
          checked={values.size === size}
          onChange={() => set({ size })}
        />
      ))}
      <input
        type="checkbox"
        name="agree"
        checked={values.agree}
        onChange={(e) => set({ agree: e.target.checked })}
      />
      <input
        type="checkbox"
        name="news"
        checked={values.news}
        onChange={(e) => set({ news: e.target.checked })}
      />
      <input
        type="date"
        name="due"
        value={values.due}
        onChange={(e) => set({ due: e.target.value })}
      />
      <input
        type="range"
        name="level"
        value={values.level}
        onChange={(e) => set({ level: e.target.value })}
      />
      <input
        type="hidden"
        name="secret"
        value={mounted ? values.secret : ""}
        onChange={(e) => set({ secret: e.target.value })}
      />
      <textarea
        name="note"
        value={values.note}
        onChange={(e) => set({ note: e.target.value })}
      />
      <button type="submit">Send</button>
    </Form>
  );
}

/** Submit the server's form after `edit`, then hydrate it. */
async function submitEarly(
  edit: (field: (selector: string) => HTMLInputElement) => void,
): Promise<Fields[]> {
  const { document } = dom.window;
  const container = document.getElementById("root");
  if (!container) {
    expect.unreachable("root is in the document");
  }
  container.innerHTML = renderToString(
    <AllFields server onSubmit={() => undefined} />,
  );
  edit((selector) => {
    const field = container.querySelector<HTMLInputElement>(selector);
    return field ?? expect.unreachable(`${selector} is in the form`);
  });
  // Impatient people press twice.
  document.querySelector("button")?.click();
  document.querySelector("button")?.click();
  const received: Fields[] = [];
  const { hydrateRoot } = await import("react-dom/client");
  let root: Root | undefined;
  await act(async () => {
    root = hydrateRoot(
      container,
      <AllFields server onSubmit={(values) => received.push(values)} />,
    );
  });
  await act(async () => root?.unmount());
  return received;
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

it("keeps every default the person did not change, and sends once", async () => {
  expect(await submitEarly(() => undefined)).toEqual([DEFAULTS]);
});

it("replays what the person changed in every type of field", async () => {
  const received = await submitEarly((field) => {
    field("[name=agree]").click();
    field("[name=news]").click();
    field("[name=size][value=l]").click();
    field("[name=due]").value = "2026-03-04";
    field("[name=level]").value = "70";
    field("[name=note]").value = "";
    for (const value of ["a", "b"]) {
      const option = dom.window.document.querySelector<HTMLOptionElement>(
        `[name=tags] option[value=${value}]`,
      );
      if (option) {
        option.selected = value === "a";
      }
    }
  });
  expect(received).toEqual([
    {
      topic: "help",
      tags: ["a"],
      size: "l",
      agree: true,
      news: false,
      due: "2026-03-04",
      level: "70",
      secret: "from code",
      note: "",
    },
  ]);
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

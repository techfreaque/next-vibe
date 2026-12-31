import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { NextRequest } from "next-vibe/ui/lib/request";

import { answerNativeForm } from "./native-form";

const ORIGIN = "http://localhost:3000";

function open(
  path: string,
  init: { method?: string; headers?: Record<string, string> } = {},
): ReturnType<typeof answerNativeForm> {
  return answerNativeForm(
    new NextRequest(new URL(path, ORIGIN), {
      method: init.method ?? "GET",
      headers: { accept: "text/html,*/*;q=0.8", ...init.headers },
    }),
  );
}

describe("a page opened with typed form fields in its address", () => {
  it.each([
    [
      "/en-GLOBAL/user/login?email=a%40example.com&password=x&callbackUrl=%2Fen-GLOBAL%2Fmodels",
      "/en-GLOBAL/user/login?callbackUrl=%2Fen-GLOBAL%2Fmodels",
    ],
    [
      "/en-GLOBAL/user/signup?email=a%40example.com&password=x&confirmPassword=x&termsAccepted=on&ref=abc",
      "/en-GLOBAL/user/signup?ref=abc",
    ],
    [
      "/de-GLOBAL/help?name=A&email=a%40example.com&priority=&message=hello&utm_source=x",
      "/de-GLOBAL/help?utm_source=x",
    ],
    ["/en-GLOBAL/story?email=a%40example.com", "/en-GLOBAL/story"],
    [
      "/en-GLOBAL/user/reset-password?email=a%40example.com",
      "/en-GLOBAL/user/reset-password",
    ],
  ])("%s goes to the clean address without a Referer", (from, to) => {
    const response = open(from);
    expect(response?.status).toBe(303);
    expect(response?.headers.get("location")).toBe(`${ORIGIN}${to}`);
    expect(response?.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response?.headers.get("cache-control")).toContain("no-store");
    expect(open(to)).toBeNull();
  });

  it("uses the public origin and never leaves the site", () => {
    expect(
      open("/en-GLOBAL/story?email=a%40example.com", {
        headers: {
          "x-forwarded-host": "example.com",
          "x-forwarded-proto": "https",
        },
      })?.headers.get("location"),
    ).toBe("https://example.com/en-GLOBAL/story");
    expect(
      open(`${ORIGIN}//evil.example/x?password=1`)?.headers.get("location"),
    ).toBe(`${ORIGIN}/evil.example/x`);
  });

  it.each([
    "/en-GLOBAL/user/signup?ref=abc&email=a%40example.com&firstName=Alex",
    "/en-GLOBAL/user/login?email=a%40example.com",
    "/en-GLOBAL/threads/private/x?message=3f2b8c1e-1111-4222-8333-444455556666",
    "/en-GLOBAL/threads/private/new?q=hello&model=x&skill=y",
    "/en-GLOBAL/tools?q=mail&cat=x",
    "/en-GLOBAL/invoice/1?token=abc",
    "/api/en-GLOBAL/contact?email=a%40example.com",
  ])("leaves the working link %s alone", (path) => {
    expect(open(path)).toBeNull();
  });
});

describe("a form the browser posted itself", () => {
  const form = {
    method: "POST",
    headers: {
      "content-type": "application/x-www-form-urlencoded",
      "sec-fetch-site": "same-origin",
    },
  };

  it("says in the page's language that nothing was sent", async () => {
    const response = open("/de-GLOBAL/user/login", form);
    expect(response?.status).toBe(400);
    expect(response?.headers.get("cache-control")).toBe("no-store");
    const html = await response?.text();
    expect(html).toContain('<html lang="de">');
    expect(html).toContain("<h1>Deine Eingaben wurden nicht gesendet</h1>");
  });

  it("leaves API calls, server actions and other sites' posts alone", () => {
    expect(open("/api/en-GLOBAL/contact", form)).toBeNull();
    expect(
      open("/en-GLOBAL/help", {
        ...form,
        headers: { ...form.headers, "next-action": "abc" },
      }),
    ).toBeNull();
    expect(
      open("/en-GLOBAL/help", {
        ...form,
        headers: { ...form.headers, "sec-fetch-site": "cross-site" },
      }),
    ).toBeNull();
    expect(
      open("/en-GLOBAL/help", {
        method: "POST",
        headers: { "content-type": "application/json" },
      }),
    ).toBeNull();
  });
});

it("leaves the objection to visit measurement to the middleware", () => {
  const post = (query: string): ReturnType<typeof answerNativeForm> =>
    open(`/en-GLOBAL/story/privacy-policy${query}`, {
      method: "POST",
      headers: {
        "content-type": "application/x-www-form-urlencoded",
        "sec-fetch-site": "same-origin",
      },
    });
  expect(post("?visit-measurement=stop")).toBeNull();
  expect(post("")?.status).toBe(400);
});

it("knows every form that is sent without the page's own code", async () => {
  // A form with an address of its own is answered by the server. A new one
  // needs its answer in the middleware, an exception in native-form.ts and a
  // browser test without scripts, like the objection's.
  const src = join(import.meta.dir, "../../../../..", "src");
  const found: string[] = [];
  for await (const file of new Bun.Glob("**/*.tsx").scan({ cwd: src })) {
    if (file.startsWith("generated/") || file.includes(".test.")) {
      continue;
    }
    const code = readFileSync(join(src, file), "utf8");
    for (const [tag] of code.matchAll(/<(?:FormElement|Form|form)\s[^>]*/g)) {
      if (/\saction=/.test(tag)) {
        found.push(file);
      }
    }
  }
  expect(found).toEqual(["_pages/(unbottled)/story/privacy-policy/page.tsx"]);
});

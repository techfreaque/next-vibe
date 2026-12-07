import { beforeAll, beforeEach, expect, it, mock } from "bun:test";

import type { cookies as Cookies } from "./headers";

let currentRequest: Request | undefined;
const responseWrites: string[] = [];

void mock.module("@tanstack/start-server-core", () => ({
  getRequest: (): Request | undefined => currentRequest,
  setCookie: (name: string, value: string): void => {
    responseWrites.push(`set ${name}=${value}`);
  },
  deleteCookie: (name: string): void => {
    responseWrites.push(`delete ${name}`);
  },
}));

// Loaded after the mock above so the shim binds to the mocked server core.
let cookies: typeof Cookies;
beforeAll(async () => {
  ({ cookies } = await import("./headers"));
});

beforeEach(() => {
  currentRequest = new Request("http://localhost/api/en-US/logout", {
    headers: { cookie: "token=abc; locale=de-DE" },
  });
  responseWrites.length = 0;
});

it("hides a cookie deleted earlier in the same request, like Next.js", async () => {
  (await cookies()).delete("token");

  const later = await cookies();
  expect(later.get("token")).toBeUndefined();
  expect(later.has("token")).toBe(false);
  expect(later.get("locale")?.value).toBe("de-DE");
  expect(responseWrites).toEqual(["delete token"]);
});

it("reads a cookie set earlier in the same request", async () => {
  (await cookies()).set("token", "fresh", { httpOnly: true });
  (await cookies()).set({ name: "theme", value: "dark" });

  const later = await cookies();
  expect(later.get("token")?.value).toBe("fresh");
  expect(later.get("theme")?.value).toBe("dark");
  expect(later.getAll().map((c) => c.name)).toEqual([
    "token",
    "locale",
    "theme",
  ]);
});

it("keeps writes scoped to their own request", async () => {
  (await cookies()).delete("token");

  currentRequest = new Request("http://localhost/", {
    headers: { cookie: "token=other" },
  });
  expect((await cookies()).get("token")?.value).toBe("other");
});

it("returns an empty store outside a request", async () => {
  currentRequest = undefined;
  const store = await cookies();
  expect(store.getAll()).toEqual([]);
  store.set("token", "x");
  expect(store.get("token")?.value).toBe("x");
});

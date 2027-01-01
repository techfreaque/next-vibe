import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import http from "node:http";

import { databaseAdmission } from "./database-admission";

/** A companion in a process of its own, so it answers while this one is frozen. */
const companion = Bun.spawn(
  [
    process.execPath,
    "-e",
    `let mode = "ready";
     const server = Bun.serve({ port: 0, async fetch(req) {
       const next = new URL(req.url).searchParams.get("mode");
       if (next) { mode = next; return new Response(); }
       if (mode !== "ready") { await Bun.sleep(Number(mode)); }
       return new Response(null, { headers: { "x-ha-readiness": "v1-ready" } });
     } });
     console.log(server.port);`,
  ],
  { stdout: "pipe" },
);
let origin = "";
beforeAll(async () => {
  const { value } = await companion.stdout.getReader().read();
  origin = `http://127.0.0.1:${new TextDecoder().decode(value).trim()}`;
});

type OnResponse = (response: http.IncomingMessage) => void;
const realGet = http.get.bind(http);
let freezeMs = 0;
const get = spyOn(http, "get").mockImplementation(
  (
    _url: string | URL | http.RequestOptions,
    options?: http.RequestOptions | OnResponse,
    onResponse?: OnResponse,
  ) => {
    const req = realGet(
      `${origin}/_ha/ready`,
      typeof options === "object" ? options : {},
      onResponse,
    );
    // Once the request is out, as when the host takes the CPU away.
    req.once("finish", () => setTimeout(() => Bun.sleepSync(freezeMs), 0));
    return req;
  },
);

afterAll(() => {
  get.mockRestore();
  companion.kill();
});

async function probes(count: number): Promise<string[]> {
  const seen: string[] = [];
  const first = get.mock.calls.length;
  while (get.mock.calls.length < first + count) {
    await Bun.sleep(20);
    const { probe } = await databaseAdmission(true);
    seen.push(`${probe.state} ${probe.detail ?? ""}`.trim());
  }
  return [...new Set(seen)];
}

async function answerAfter(ms: number): Promise<void> {
  // oxlint-disable-next-line restricted/no-raw-fetch -- the test's own companion
  await fetch(`${origin}/?mode=${String(ms)}`);
}

it("does not count the time the process was frozen", async () => {
  expect((await databaseAdmission(true)).probe.state).toBe("v1-ready");
  freezeMs = 450;
  await answerAfter(550);
  expect(await probes(3)).toEqual(["v1-ready"]);
  freezeMs = 0;
});

it("says when the companion does not answer at all", async () => {
  await answerAfter(2000);
  const seen = await probes(3);
  expect(seen).toContain("v1-unknown companion-silent");
  expect((await databaseAdmission(true)).signal.aborted).toBe(true);
});

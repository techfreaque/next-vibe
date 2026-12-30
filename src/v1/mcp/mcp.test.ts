/**
 * The package's own rules, without a build: what the person is asked, which
 * files leave the computer, what the service's answers become. The service is
 * a local stub. The built package runs in scripts/mcp-package-smoke.sh.
 */

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ElicitRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { z } from "zod";

import { PRICE_CONFIRMATION_REQUIRED } from "@/v1/shared/constants";

import { Consent } from "./consent";
import { MCP_REGISTRY_NAME } from "./constants";
import manifest from "./package";
import { registryEntry } from "./registry-entry";
import { listRemoteTools, runRemoteTool } from "./remote-tools";

const bodySchema = z.object({
  tool: z.string(),
  input: z.record(z.string(), z.string()),
  max_credits: z.number(),
});

let service: ReturnType<typeof Bun.serve>;
let received: z.infer<typeof bodySchema> | undefined;
let folder = "";
const saved = {
  url: process.env["UNBOTTLED_API_URL"],
  allow: process.env["UNBOTTLED_MCP_ALLOW"],
};

beforeAll(() => {
  folder = mkdtempSync(join(tmpdir(), "mcp-package-"));
  service = Bun.serve({
    port: 0,
    async fetch(request) {
      if (request.method === "GET") {
        return Response.json({
          data: [
            { name: "generate_image", description: "Makes one.", input_schema: {} },
          ],
        });
      }
      received = bodySchema.parse(await request.json());
      return received.max_credits < 40
        ? Response.json(
            {
              error: {
                message: "costs 40",
                code: PRICE_CONFIRMATION_REQUIRED,
                credits: 40,
              },
            },
            { status: 402 },
          )
        : // A slow answer starts with spaces that keep the line open.
          new Response(
            `   ${JSON.stringify({ result: { ok: true }, credits_charged: 40 })}`,
          );
    },
  });
  process.env["UNBOTTLED_API_URL"] = `http://127.0.0.1:${String(service.port)}`;
});

afterAll(() => {
  void service.stop(true);
  rmSync(folder, { recursive: true, force: true });
  for (const [name, value] of [
    ["UNBOTTLED_API_URL", saved.url],
    ["UNBOTTLED_MCP_ALLOW", saved.allow],
  ] as const) {
    if (value === undefined) {
      delete process.env[name];
    } else {
      process.env[name] = value;
    }
  }
});

function paidCall(
  input: Record<string, string>,
  maxCredits: number,
): ReturnType<typeof runRemoteTool> {
  return runRemoteTool({
    tool: "generate_image",
    input,
    maxCredits,
    apiKey: "test",
    signal: new AbortController().signal,
  });
}

describe("tools of the service", () => {
  it("are listed without a key", async () => {
    expect((await listRemoteTools())?.map((tool) => tool.name)).toEqual([
      "generate_image",
    ]);
  });

  it("report the price of a refused call, and the result of an accepted one", async () => {
    expect(await paidCall({ prompt: "x" }, 25)).toEqual({
      kind: "price",
      credits: 40,
    });
    expect(await paidCall({ prompt: "x" }, 40)).toEqual({
      kind: "done",
      result: { ok: true },
      credits: 40,
    });
  });

  it("get the bytes of a media file, and of no other file", async () => {
    const picture = join(folder, "a.png");
    const secret = join(folder, "id_rsa");
    writeFileSync(picture, "png");
    writeFileSync(secret, "secret");
    await paidCall({ image: picture, other: secret, prompt: "/imagine" }, 40);
    expect(received?.input).toEqual({
      image: `data:image/png;base64,${Buffer.from("png").toString("base64")}`,
      other: secret,
      prompt: "/imagine",
    });
  });
});

describe("consent", () => {
  async function consentWith(
    answer: "accept" | "decline" | undefined,
  ): Promise<{ consent: Consent; asked: () => number }> {
    let asked = 0;
    const server = new McpServer({ name: "test", version: "1" });
    const client = new Client(
      { name: "test", version: "1" },
      { capabilities: answer ? { elicitation: {} } : {} },
    );
    if (answer) {
      client.setRequestHandler(ElicitRequestSchema, () => {
        asked++;
        return { action: answer };
      });
    }
    const [near, far] = InMemoryTransport.createLinkedPair();
    await Promise.all([server.connect(near), client.connect(far)]);
    return { consent: new Consent(server.server), asked: () => asked };
  }

  it("asks once per group and remembers the yes", async () => {
    const { consent, asked } = await consentWith("accept");
    expect(await consent.refuseGroup("browser")).toBeNull();
    expect(await consent.refuseGroup("browser")).toBeNull();
    expect(asked()).toBe(1);
    expect(await consent.refuseGroup("desktop")).toBeNull();
    expect(asked()).toBe(2);
  });

  it("refuses on a no, and when nobody can be asked", async () => {
    const declined = await consentWith("decline");
    expect(await declined.consent.refuseGroup("desktop")).toContain(
      "did not allow",
    );
    const silent = await consentWith(undefined);
    expect(await silent.consent.refuseGroup("desktop")).toContain(
      "UNBOTTLED_MCP_ALLOW=desktop",
    );
    expect(await silent.consent.acceptPrice("generate_video", 80)).toBeNull();
  });

  it("follows the setting of the person without a question", async () => {
    process.env["UNBOTTLED_MCP_ALLOW"] = "browser";
    const { consent, asked } = await consentWith("decline");
    expect(await consent.refuseGroup("browser")).toBeNull();
    expect(asked()).toBe(0);
    expect(await consent.refuseGroup("desktop")).not.toBeNull();
    delete process.env["UNBOTTLED_MCP_ALLOW"];
  });
});

it("registry entry names the npm package and fits the registry's limit", () => {
  const entry = z
    .object({
      name: z.literal(MCP_REGISTRY_NAME),
      description: z.string().max(100),
      version: z.literal("1.2.3"),
      packages: z.array(z.object({ identifier: z.literal(manifest.name) })),
    })
    .safeParse(JSON.parse(registryEntry(manifest.name, "1.2.3")));
  expect(entry.success, entry.error?.message).toBe(true);
});

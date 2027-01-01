import { asSchema } from "ai";
import { expect, it } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import type { WidgetData } from "next-vibe/core/utils/json";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import generateImage from "../../agent/media/image-generation/definition";
import models from "../../agent/models/list/definition";
import webSearch from "../../agent/tools/web-search/definition";
import executeTool from "../../execute-tool/definition";
import toolHelp from "../../help-tool/definition";
import { createToolFromEndpoint } from "./tools-loader";

type Offered = NonNullable<
  Parameters<typeof createToolFromEndpoint>[1]["offeredTargets"]
>;

/** One turn's execute-tool; each call returns what the model is recorded as sending. */
function turn(
  offered: Offered,
): (args: Record<string, WidgetData>) => Promise<{ success: boolean; value?: WidgetData }> {
  const input = asSchema(
    createToolFromEndpoint(executeTool.POST, {
      user: {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserRole.CUSTOMER],
      },
      locale: "en-GLOBAL",
      logger: createEndpointLogger(false, "en-GLOBAL"),
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      requiresConfirmation: false,
      offeredTargets: offered,
    }).inputSchema,
  );
  return async (args) =>
    (await input.validate?.(args)) ?? expect.unreachable("no validator");
}

const all: Offered = [generateImage.POST, webSearch.GET, toolHelp.GET];
const lookup = {
  success: true,
  value: { toolName: "tool-help", input: { toolName: "generate_image" } },
};

it("answers a call that only names a tool with what the tool takes", async () => {
  expect(await turn(all)({ toolName: "generate_image", input: {} })).toMatchObject(lookup);
  expect(await turn(all)({ input: { toolName: "generate_image" } })).toMatchObject(lookup);
});

it("runs the tool a dispatch names in input.tool or input.name", async () => {
  for (const key of ["tool", "name"]) {
    expect(
      await turn(all)({
        toolName: "execute-tool",
        input: { [key]: "web-search", query: "train schedules" },
      }),
    ).toMatchObject({
      value: { toolName: "web-search", input: { query: "train schedules" } },
    });
  }
});

it("infers an offered read tool from a single declared enum filter", async () => {
  const offered = [models.GET, ...all];
  const filter = { input: { modelType: "image" } };
  expect(await turn(offered)(filter)).toMatchObject({
    success: true,
    value: { toolName: "models", input: filter.input },
  });
  expect(await turn(all)(filter)).toMatchObject({ success: false });
  expect(
    await turn([models.GET])({ input: { query: "example" } }),
  ).toMatchObject({ success: false });
  expect(
    await turn(offered)({ input: { modelType: "unrecognized" } }),
  ).toMatchObject({ success: false });
});

it("refuses the same empty call once the schema was given twice", async () => {
  const call = turn(all);
  const empty = { toolName: "generate_image", input: {} };
  await call(empty);
  await call(empty);
  expect(await call(empty)).toMatchObject({ success: false });
});

it("keeps the refusal when tool-help is not offered, and never touches a call with fields", async () => {
  expect(
    await turn([generateImage.POST])({ toolName: "generate_image", input: {} }),
  ).toMatchObject({ success: false });
  expect(
    await turn(all)({ toolName: "web-search", input: { query: "train schedules" } }),
  ).toMatchObject({ value: { toolName: "web-search" } });
  expect(
    await turn(all)({ toolName: "generate_image", input: { aspectRatio: "1:1" } }),
  ).toMatchObject({ success: false });
});

it("lifts a complete call out of a second envelope whose name is no tool (prod 4dKmVvs5)", async () => {
  const prompt = { prompt: "a red lighthouse" };
  const wrapped = (
    toolName: string,
    input: Record<string, string>,
  ): Record<string, WidgetData> => ({
    toolName: "generate_image",
    input: { toolName, input },
  });
  expect(
    await turn(all)(wrapped("image-maker-pro", prompt)),
  ).toMatchObject({
    success: true,
    value: { toolName: "generate_image", input: prompt },
  });
  // A real tool, a field the target lacks or a missing one stays a refusal.
  for (const call of [
    wrapped("generate_video", prompt),
    wrapped("user-delete", prompt),
    wrapped("image-maker-pro", { ...prompt, url: "https://example.com" }),
    wrapped("image-maker-pro", { aspectRatio: "1:1" }),
  ]) {
    expect(await turn(all)(call)).toMatchObject({ success: false });
  }
});

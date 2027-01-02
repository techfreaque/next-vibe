import "server-only";

import { asSchema } from "ai";
import { expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { IMAGE_GEN_ALIAS } from "../../agent/media/image-generation/constants";
import { ImageGenModelId } from "../../agent/media/image-generation/models";
import { ModelSelectionType } from "../../agent/skills/enum";
import { loadTools } from "./tools-loader";

async function offered(
  model: ImageGenModelId,
): Promise<{ catalog: string; native: string }> {
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [UserRole.CUSTOMER],
  };
  const load = (nativeToolAliases: string[]): ReturnType<typeof loadTools> =>
    loadTools({
      requestedTools: [IMAGE_GEN_ALIAS],
      nativeToolAliases,
      locale: defaultLocale,
      logger: createEndpointLogger(false, defaultLocale),
      systemPrompt: "offline fixture",
      toolExecutionContext: {
        ...rootlessToolExecutionContext(),
        resolvedMediaSelections: {
          musicGenModelSelection: {
            selectionType: ModelSelectionType.FILTERS,
          },
          videoGenModelSelection: {
            selectionType: ModelSelectionType.FILTERS,
          },
          imageGenModelSelection: {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: model,
          },
        },
      },
      user,
    });
  const catalog = (await load([])).systemPrompt;
  const schema = asSchema(
    (await load([IMAGE_GEN_ALIAS])).tools?.[IMAGE_GEN_ALIAS]?.inputSchema,
  );
  return {
    catalog:
      catalog.split("\n").find((line) => line.includes("| input:")) ?? "",
    native: JSON.stringify(await schema.jsonSchema),
  };
}

it("lists no reference field while the set image model takes text only", async () => {
  const textOnly = await offered(ImageGenModelId.CHROMA);
  expect(textOnly.catalog).toContain("prompt");
  expect(textOnly.catalog).not.toContain("inputMediaUrl");
  expect(textOnly.native).not.toContain('"inputMediaUrl"');

  const takesPictures = await offered(ImageGenModelId.FLUX_2_PRO);
  expect(takesPictures.catalog).toContain("inputMediaUrl");
  expect(takesPictures.native).toContain('"inputMediaUrl"');
});

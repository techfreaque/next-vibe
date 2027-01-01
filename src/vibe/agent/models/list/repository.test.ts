import { afterAll, beforeAll, expect, it, spyOn } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { TOOL_RESULT_MAX_CHARS } from "../../ai-stream/repository/context/tool-result-bound";
import * as providers from "../../availability/env-availability";
import {
  filterMusicGenModels,
  MusicGenModelId,
} from "../../media/music-generation/models";
import { ModelsListRepository } from "./repository";

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: "33333333-3333-4333-8333-333333333333",
  roles: [UserPermissionRole.PUBLIC],
};

// The list shows what this server can run, and the release tests have no keys.
let withKeys: ReturnType<typeof spyOn<typeof providers, "getEnvAvailability">>;
beforeAll(async () => {
  const own = await providers.getEnvAvailability();
  withKeys = spyOn(providers, "getEnvAvailability").mockResolvedValue({
    ...own,
    openRouter: true,
    veniceAI: true,
    nanoGPT: true,
  });
});
afterAll(() => withKeys.mockRestore());

it("lists only the models that take the asked input (prod 93s-qzbQ2Q9Peqhe)", async () => {
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const list = async (
    filter: Parameters<typeof ModelsListRepository.getModels>[0],
  ): Promise<{ id: string; name: string; inputs: string[] }[]> => {
    const result = await ModelsListRepository.getModels(filter, guest, logger, "en-GLOBAL", Platform.NEXT_PAGE);
    return result.success ? result.data.models : [];
  };
  const all = await list({ modelType: "image" });
  const editing = await list({ modelType: "image", inputType: "image" });
  expect(editing.length).toBeGreaterThan(0);
  expect(editing.length).toBeLessThan(all.length);
  expect(editing.map(({ id }) => id)).toEqual(
    all.filter(({ inputs }) => inputs.includes("image")).map(({ id }) => id),
  );
  // A switched-off model was listed with its display name as the id.
  expect((await list({})).filter(({ id, name }) => id === name)).toEqual([]);
});

it("finds the picture editors however they are asked for, and says so when nothing fits (Atlas 2026-12-31: 0 models)", async () => {
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const search = async (
    filter: Parameters<typeof ModelsListRepository.getModels>[0],
    locale: CountryLanguage = "en-GLOBAL",
  ): Promise<{ ids: string[]; hint: string | undefined }> => {
    const result = await ModelsListRepository.getModels(filter, guest, logger, locale, Platform.NEXT_PAGE);
    return result.success
      ? { ids: result.data.models.map(({ id }) => id), hint: result.data.hint }
      : { ids: [], hint: undefined };
  };
  const editors = await search({ modelType: "image", inputType: "image" });
  for (const query of ["image editing", "Image-to-image", "image to image", "edit", "image_edit"]) {
    expect({ query, ...(await search({ query, modelType: "image" })) }).toEqual({ query, ...editors });
  }
  expect((await search({ query: "Bildbearbeitung", modelType: "image" }, "de-DE")).ids).toEqual(editors.ids);
  // One word nobody uses must not empty the list, and the caller hears it.
  const loose = await search({ query: "editing xyzzy", modelType: "image" });
  expect(loose.ids).toEqual(editors.ids);
  expect(loose.hint).toContain("editing xyzzy");
  const none = await search({ query: "xyzzy" });
  expect(none.ids).toEqual([]);
  expect(none.hint).toContain("xyzzy");
  expect((await search({ query: "kimi-k3" })).ids).toContain("kimi-k3");
  expect((await search({})).hint).toBeUndefined();
});

it("gives a chat model every model in pages it can read whole (prod 93s-qzbQ2Q9Peqhe: page 2 refused, list cut)", async () => {
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const read = async (
    platform: Platform,
    page?: number,
  ): Promise<{ ids: string[]; hint: string | undefined; chars: number }> => {
    const result = await ModelsListRepository.getModels(
      { modelType: "text", page }, guest, logger, "en-GLOBAL", platform,
    );
    return result.success
      ? {
          ids: result.data.models.map(({ id }) => id),
          hint: result.data.hint,
          chars: JSON.stringify(result.data).length,
        }
      : { ids: [], hint: undefined, chars: 0 };
  };
  const all = await read(Platform.NEXT_PAGE);
  expect(all.hint).toBeUndefined();
  const seen: string[] = [];
  for (let page = 1; seen.length < all.ids.length; page++) {
    const part = await read(Platform.AI, page);
    expect(part.ids.length).toBeGreaterThan(0);
    expect(part.chars).toBeLessThan(TOOL_RESULT_MAX_CHARS);
    seen.push(...part.ids);
    expect(part.hint).toContain(
      seen.length < all.ids.length ? `set page to ${page + 1}` : "last page",
    );
  }
  expect(seen).toEqual(all.ids);
  expect((await read(Platform.AI)).ids).toEqual(all.ids.slice(0, 40));
});

it("lists the music models generate_music accepts here, no switched-off and no unreachable one (bench 2027-01-01)", async () => {
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const listed = await ModelsListRepository.getModels(
    { modelType: "audio", query: "music" }, guest, logger, "en-GLOBAL", Platform.AI,
  );
  const accepted = new Set<string>(
    filterMusicGenModels(null, guest, await providers.getEnvAvailability()).map(({ id }) => id),
  );
  expect(accepted.has(MusicGenModelId.CASSETTE_MUSIC)).toBe(false);
  expect(listed.success && new Set(listed.data.models.map(({ id }) => id))).toEqual(accepted);
});

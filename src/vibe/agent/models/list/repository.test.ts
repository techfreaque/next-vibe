import { expect, it } from "bun:test";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ModelsListRepository } from "./repository";

const guest: JwtPayloadType = {
  isPublic: true,
  leadId: "33333333-3333-4333-8333-333333333333",
  roles: [UserPermissionRole.PUBLIC],
};

it("lists only the models that take the asked input (prod 93s-qzbQ2Q9Peqhe)", async () => {
  const logger = createEndpointLogger(false, "en-GLOBAL");
  const list = async (
    filter: Parameters<typeof ModelsListRepository.getModels>[0],
  ): Promise<{ id: string; name: string; inputs: string[] }[]> => {
    const result = await ModelsListRepository.getModels(filter, guest, logger, "en-GLOBAL");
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
    const result = await ModelsListRepository.getModels(filter, guest, logger, locale);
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

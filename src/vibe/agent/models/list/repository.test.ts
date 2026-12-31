import { expect, it } from "bun:test";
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

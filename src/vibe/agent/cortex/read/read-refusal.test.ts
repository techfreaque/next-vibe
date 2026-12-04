import { expect, it, spyOn } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CortexNodeType } from "../enum";
import * as cortexRepository from "../repository";
import { scopedTranslation } from "./i18n";
import { CortexReadRepository } from "./repository";

const user: JwtPrivatePayloadType = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false,
  roles: [UserPermissionRole.CUSTOMER],
};

it("reports the rejected path class or directory lookup without storing the path", async () => {
  const directory = "/documents/private-fixture";
  const rejected = "/documents/private_fixture";
  const timestamp = new Date();
  const getNode = spyOn(cortexRepository, "getNode").mockResolvedValue({
    id: "00000000-0000-4000-8000-000000000003",
    userId: user.id,
    path: directory,
    nodeType: CortexNodeType.DIR,
    content: null,
    size: 0,
    viewType: null,
    icon: null,
    frontmatter: {},
    tags: [],
    sortOrder: 0,
    embedding: null,
    contentHash: null,
    syncPolicy: null,
    syncId: null,
    isDeleted: false,
    createdAt: timestamp,
    updatedAt: timestamp,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    for (const path of [rejected, directory]) {
      expect(
        await CortexReadRepository.readFile({
          user,
          userId: user.id,
          path,
          locale: defaultLocale,
          logger,
          t,
        }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    expect(getNode).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls).toEqual([
      [
        "Cortex read rejected invalid file path",
        { endpoint: "cortex-read", pathError: "sql-like-wildcard" },
      ],
      ["Cortex read rejected a directory", { endpoint: "cortex-read" }],
    ]);
  } finally {
    getNode.mockRestore();
    warn.mockRestore();
  }
});

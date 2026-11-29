import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, expect, it, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";

import { defaultLocale } from "../../core/i18n/core/config";
import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";
import { createEndpointLogger } from "../../logger/server";
import { GraphOwnerType } from "../enum";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("../../database", () => ({ db }));

const id = "00000000-0000-4000-8000-000000000001";
const user: JwtPrivatePayloadType = {
  id,
  leadId: id,
  isPublic: false,
  roles: [UserPermissionRole.PARTNER_ADMIN],
};
const logger = createEndpointLogger(false, defaultLocale);
let repository: typeof import("../repository").VibeSenseRepository;

beforeAll(async () => {
  ({ VibeSenseRepository: repository } = await import("../repository"));
  await pg.exec(`
    CREATE TABLE pipeline_graphs (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      slug text NOT NULL,
      name text NOT NULL,
      description text,
      owner_type text NOT NULL,
      owner_id uuid,
      parent_version_id uuid,
      config jsonb NOT NULL DEFAULT '{}',
      is_active boolean NOT NULL DEFAULT true,
      archived_at timestamp,
      created_at timestamp NOT NULL DEFAULT now(),
      updated_at timestamp NOT NULL DEFAULT now()
    );
  `);
  await pg.query(
    `INSERT INTO pipeline_graphs (slug, name, description, owner_type)
     VALUES ('literal', 'Literal title', $1, $3),
            ('ordinary', 'Ordinary title', $2, $3)`,
    ["Report %_ by source", "Report 100 by source", GraphOwnerType.SYSTEM],
  );
});

afterAll(async () => {
  await pg.close();
});

it("matches descriptions and treats SQL wildcard characters as literal text", async () => {
  const response = await repository.listGraphs(
    user,
    logger,
    defaultLocale,
    "  %_ by source  ",
  );
  expect(
    response.success && response.data.graphs.map(({ slug }) => slug),
  ).toEqual(["literal"]);
});

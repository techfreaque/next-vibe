/** Outside a dev server the question pages do not exist, and nothing is read. */

import { afterAll, describe, expect, it, mock } from "bun:test";
import { refusedPagesOpen } from "next-vibe/agent/refusal-index/answers/preview";
import { RefusalAnswersRepository } from "next-vibe/agent/refusal-index/answers/repository";
import * as actualEnv from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import * as actualDatabase from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { listQuestionPages } from "@/seo/sitemap/sitemap-source";

import * as question from "./[slug]/page";
import * as layout from "./layout";
import * as list from "./page";

const LOCALES = ["en-US", "de-DE"] as const satisfies CountryLanguage[];
const SLUG = "history-tiananmen-1989";
const GUEST: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const CUSTOMER: JwtPayloadType = {
  isPublic: false,
  id: crypto.randomUUID(),
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const ADMIN: JwtPayloadType = {
  ...CUSTOMER,
  roles: [UserPermissionRole.ADMIN],
};

let reads = 0;
const env = { ...actualEnv.coreEnv, NODE_ENV: Environment.PRODUCTION };
// The mocks replace the loaded modules in place, so keep what they had.
const realEnv = { ...actualEnv };
const realDatabase = { ...actualDatabase };
void mock.module("next-vibe/core/env", () => ({ ...realEnv, coreEnv: env }));
void mock.module("next-vibe/database", () => ({
  ...realDatabase,
  db: {
    select: (): never => {
      reads += 1;
      // eslint-disable-next-line restricted/restricted-syntax -- stands for a database nobody may ask
      throw new Error("read");
    },
  },
}));
afterAll(() => {
  mock.restore();
});

const NOT_FOUND = { digest: expect.stringContaining("404") };

describe.each(LOCALES)("in production, %s", (locale) => {
  const logger = createEndpointLogger(false, locale);
  const params = Promise.resolve({ locale, slug: SLUG });

  it("has none of the pages, before anything is read", async () => {
    reads = 0;
    for (const open of [
      () => list.tanstackLoader({ params }),
      () => list.generateMetadata({ params }),
      () => list.default({ params }),
      () => question.tanstackLoader({ params }),
      () => question.generateMetadata({ params }),
      () => question.default({ params }),
      () => layout.tanstackLoader({ params }),
    ]) {
      await expect(open()).rejects.toMatchObject(NOT_FOUND);
    }
    expect(reads).toBe(0);
  });

  it("answers a guest and a customer with not found", async () => {
    reads = 0;
    for (const reader of [GUEST, CUSTOMER]) {
      expect(
        await RefusalAnswersRepository.listFor(reader, logger, locale),
      ).toMatchObject({ errorType: ErrorResponseTypes.NOT_FOUND });
      expect(
        await RefusalAnswersRepository.questionFor(SLUG, reader, logger, locale),
      ).toMatchObject({ errorType: ErrorResponseTypes.NOT_FOUND });
    }
    expect(
      await RefusalAnswersRepository.shareImage(
        { question: SLUG, locale },
        logger,
      ),
    ).toMatchObject({ errorType: ErrorResponseTypes.NOT_FOUND });
    expect(reads).toBe(0);
  });
});

it("stays open for an admin, and for everybody on a dev server", () => {
  expect(refusedPagesOpen()).toBe(false);
  expect(refusedPagesOpen(CUSTOMER)).toBe(false);
  expect(refusedPagesOpen(ADMIN)).toBe(true);
  env.NODE_ENV = Environment.TEST;
  expect(refusedPagesOpen()).toBe(false);
  env.NODE_ENV = Environment.DEVELOPMENT;
  expect(refusedPagesOpen()).toBe(true);
  env.NODE_ENV = Environment.PRODUCTION;
});

it("lists no question page in the sitemap", async () => {
  reads = 0;
  expect(await listQuestionPages(createEndpointLogger(false, "en-US"))).toEqual(
    [],
  );
  expect(reads).toBe(0);
});

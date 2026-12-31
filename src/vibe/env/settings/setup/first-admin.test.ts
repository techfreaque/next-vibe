/** The way in through the endpoint: only the one-time code, whoever asks. */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { defaultLocale } from "../../../core/i18n/core/config";
import { ErrorResponseTypes } from "../../../core/route/response.schema";
import { DEFAULT_ADMIN_PASSWORDS } from "../../../identity/default-admin-password";
import {
  hasSetupCode,
  issueSetupCode,
  SETUP_CODE_MAX_TRIES,
} from "../../../identity/setup-code";
import { UserPermissionRole } from "../../../identity/roles/enum";
import { createEndpointLogger } from "../../../logger/server";
import { Platform } from "../../../platforms/platforms";
import { SystemSettingsRepository } from "../repository";
import { SetupStatusRepository } from "../setup-status";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { SetupRepository } from "./repository";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const login = { email: "owner@example.com", password: "an-own-password" };
const project = process.cwd();
const open = {
  firstRun: true,
  alreadySetUp: false,
  pending: true,
  complete: false,
  writable: true,
};
let folder = "";

const create = (code: string): ReturnType<typeof SetupRepository.createFirstAdmin> =>
  SetupRepository.createFirstAdmin(
    { ...login, code },
    {
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      request: undefined,
      platform: Platform.CLI,
      locale: defaultLocale,
      logger,
      t,
    },
  );

beforeEach(() => {
  folder = mkdtempSync(path.join(tmpdir(), "first-admin-"));
  process.chdir(folder);
  spyOn(SetupStatusRepository, "getStatus").mockResolvedValue(open);
});

afterEach(() => {
  mock.restore();
  process.chdir(project);
  rmSync(folder, { recursive: true, force: true });
});

describe("creating the first administrator", () => {
  test("the code creates the account once and ends", async () => {
    const save = spyOn(
      SystemSettingsRepository,
      "saveFirstAdmin",
    ).mockResolvedValue("created");
    const code = issueSetupCode();
    expect(await create(code)).toMatchObject({
      success: true,
      data: { adminEmail: login.email },
    });
    expect(save.mock.calls[0]?.[0]).toEqual({
      ...login,
      locale: defaultLocale,
    });
    expect(hasSetupCode()).toBe(false);
    expect((await create(code)).success).toBe(false);
    expect(save).toHaveBeenCalledTimes(1);
  });

  test("guessing ends the code and prints a new one, the old one stays dead", async () => {
    const save = spyOn(
      SystemSettingsRepository,
      "saveFirstAdmin",
    ).mockResolvedValue("created");
    const code = issueSetupCode();
    for (let i = 1; i < SETUP_CODE_MAX_TRIES; i++) {
      expect(await create("WRONG")).toMatchObject({
        message: t("admin.errors.code"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    expect(await create("WRONG")).toMatchObject({
      message: t("admin.errors.newCode"),
    });
    expect(hasSetupCode()).toBe(true);
    expect((await create(code)).success).toBe(false);
    expect(save).not.toHaveBeenCalled();
  });

  test("a failed save keeps the code for the next try", async () => {
    const save = spyOn(SystemSettingsRepository, "saveFirstAdmin");
    save.mockResolvedValueOnce("emailTaken").mockResolvedValueOnce("created");
    const code = issueSetupCode();
    expect(await create(code)).toMatchObject({
      message: t("admin.errors.emailTaken"),
    });
    expect((await create(code)).success).toBe(true);
  });

  test("an owned installation refuses also the right code", async () => {
    spyOn(SetupStatusRepository, "getStatus").mockResolvedValue({
      ...open,
      firstRun: false,
    });
    const save = spyOn(SystemSettingsRepository, "saveFirstAdmin");
    expect(await create(issueSetupCode())).toMatchObject({
      message: t("admin.errors.closed"),
    });
    expect(save).not.toHaveBeenCalled();
  });

  test("the request refuses shipped and short passwords, the page never hands out a login", () => {
    for (const password of [...DEFAULT_ADMIN_PASSWORDS, "short"]) {
      expect(
        endpoints.POST.requestSchema.safeParse({
          ...login,
          password,
          code: "x",
        }).success,
      ).toBe(false);
    }
    expect(
      endpoints.POST.requestSchema.safeParse({ ...login, code: "x" }).success,
    ).toBe(true);
    expect(Object.keys(endpoints.GET.fields.children)).toEqual([
      "step",
      "writable",
      "summary",
    ]);
  });
});

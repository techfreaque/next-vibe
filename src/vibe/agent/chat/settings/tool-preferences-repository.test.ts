import { describe, expect, it } from "bun:test";

import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "../../../core/execution-context";
import { defaultLocale } from "../../../core/i18n/core/config";
import { ExecuteToolGuards } from "../../../execute-tool/repository/guards";
import { HelpRepository } from "../../../help-tool/repository";
import { createEndpointLogger } from "../../../logger/server";
import { Platform } from "../../../platforms/platforms";
import { createE2ECreditUser } from "../../ai-stream/testing/e2e-credit-user";
import { resolveAgentContext } from "../../skills/resolve/resolve-context";
import { WEB_SEARCH_ALIAS } from "../../tools/web-search/constants";
import { scopedTranslation } from "./i18n";
import { ChatSettingsRepository } from "./repository";
import type { ToolPreferencePatch } from "./tool-preferences";

describe("persisted tool preferences", () => {
  it("saves app choices as one personal patch and re-adds one app", async () => {
    const first = await createE2ECreditUser("app-choice-first", 0);
    try {
      const second = await createE2ECreditUser("app-choice-second", 0);
      try {
        const logger = createEndpointLogger(false, defaultLocale);
        const { t } = scopedTranslation.scopedT(defaultLocale);
        const save = (
          toolPreference: ToolPreferencePatch | ToolPreferencePatch[],
          user = first.user,
        ): ReturnType<typeof ChatSettingsRepository.upsertSettings> =>
          ChatSettingsRepository.upsertSettings({ toolPreference }, user, logger, t, defaultLocale);
        const read = async (user = first.user): Promise<Record<string, boolean> | undefined> => {
          const result = await ChatSettingsRepository.getSettings(user, logger, t);
          expect(result.success).toBe(true);
          return result.success ? result.data.toolPreferences?.webAppHidden : undefined;
        };
        const bills = { key: "webAppHidden", toolId: "apps/bills", value: true } satisfies ToolPreferencePatch;
        const stock = { key: "webAppHidden", toolId: "apps/inventory", value: true } satisfies ToolPreferencePatch;
        const bank = { key: "webAppHidden", toolId: "apps/bank", value: true } satisfies ToolPreferencePatch;
        expect((await save(bank, second.user)).success).toBe(true);
        expect((await save([bills, stock])).success).toBe(true);
        expect(await read()).toEqual({ "apps/bills": true, "apps/inventory": true });
        expect(await read(second.user)).toEqual({ "apps/bank": true });

        for (const platform of [Platform.NEXT_PAGE, Platform.CLI, Platform.MCP]) {
          const discovery = await HelpRepository.getTools(
            {
              query: WEB_SEARCH_ALIAS,
              page: undefined,
              pageSize: 10,
              catalogNavigation: platform === Platform.NEXT_PAGE,
            },
            first.user,
            defaultLocale,
            platform,
            logger,
            rootlessToolExecutionContext(),
          );
          expect(discovery.success && discovery.data.hiddenAppKeys).toEqual(
            expect.arrayContaining(["bills", "inventory"]),
          );
        }


        expect((await save({ ...bills, value: false })).success).toBe(true);
        expect(await read()).toEqual({ "apps/bills": false, "apps/inventory": true });
        expect(await read(second.user)).toEqual({ "apps/bank": true });
      } finally {
        await second.remove();
      }
    } finally {
      await first.remove();
    }
  }, 30_000);

  it("merges concurrent changes and applies the AI choice in help and execution", async () => {
    const account = await createE2ECreditUser("tool-preferences", 0);
    const { user } = account;
    const logger = createEndpointLogger(false, defaultLocale);
    const { t } = scopedTranslation.scopedT(defaultLocale);
    const write = (
      toolPreference: ToolPreferencePatch,
    ): ReturnType<typeof ChatSettingsRepository.upsertSettings> =>
      ChatSettingsRepository.upsertSettings(
        { toolPreference, turnStepLimit: undefined },
        user,
        logger,
        t,
        defaultLocale,
      );

    try {
      const results = await Promise.all([
        write({ toolId: WEB_SEARCH_ALIAS, key: "webHidden", value: true }),
        write({ toolId: WEB_SEARCH_ALIAS, key: "chatPins", value: true }),
        write({ toolId: WEB_SEARCH_ALIAS, key: "aiEnabled", value: false }),
        write({ toolId: "apps/inventory", key: "webAppHidden", value: true }),
        write({ toolId: "apps/credits", key: "webAppHidden", value: false }),
      ]);
      expect(results.every((result) => result.success)).toBe(true);
      const settings = await ChatSettingsRepository.getSettings(
        user,
        logger,
        t,
      );
      expect(settings.success && settings.data.toolPreferences).toMatchObject({
        webHidden: { [WEB_SEARCH_ALIAS]: true },
        chatPins: { [WEB_SEARCH_ALIAS]: true },
        aiEnabled: { [WEB_SEARCH_ALIAS]: false },
        webAppHidden: { "apps/inventory": true, "apps/credits": false },
      });

      const context = await resolveAgentContext({
        user,
        rootFolderId: DefaultFolderId.PRIVATE,
        logger,
      });
      expect(
        ExecuteToolGuards.checkToolPermission(WEB_SEARCH_ALIAS, context),
      ).toBe("denied");
      const discovery = await HelpRepository.getTools(
        { query: WEB_SEARCH_ALIAS, page: undefined, pageSize: 10 },
        user,
        defaultLocale,
        Platform.AI,
        logger,
        rootlessToolExecutionContext(),
      );
      expect(discovery.success).toBe(true);
      expect(
        discovery.success &&
          discovery.data.tools.some(({ name }) => name === WEB_SEARCH_ALIAS),
      ).toBe(false);

      const legacyWrite = await ChatSettingsRepository.upsertSettings(
        { webPinnedTools: [], turnStepLimit: undefined },
        user,
        logger,
        t,
        defaultLocale,
      );
      expect(legacyWrite.success).toBe(true);
      const saved = await ChatSettingsRepository.getSettings(user, logger, t);
      expect(saved.success && saved.data.webPinnedTools).toEqual([]);
      expect(
        saved.success &&
          saved.data.toolPreferences?.chatPins?.[WEB_SEARCH_ALIAS],
      ).toBe(true);
    } finally {
      await account.remove();
    }
  }, 30_000);
});

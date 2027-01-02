import { randomUUID } from "node:crypto";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { scopedTranslation as collectionStates } from "next-vibe/unified-ui/templates/control-panel/i18n";
import { scopedTranslation as toolsTranslation } from "next-vibe/help-tool/i18n";
import { endpointMethod } from "next-vibe/tooling/testing/e2e/endpoint-form";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { scopedTranslation as pageStates } from "next-vibe/unified-ui/templates/states/i18n";
import { describe, expect } from "vitest";
import { z } from "zod";

import {
  authAtlas,
  saveAdminViewMatrix,
} from "@/chart-of-accounts/tests/atlas-workflow-fixture";
import { BillingInterval } from "@/subscription/enum";
import { scopedTranslation as subscriptionLocale } from "@/subscription/i18n";

import { USER_VIEW_ALIAS } from "../user/[id]/constants";
import { scopedTranslation as recordTranslation } from "../user/[id]/i18n";
import detail from "../view/definition";
import { waitForAtlasRead } from "./atlas-read-test-helper";
import definition from "./definition";
import { UsersDirectoryAudience } from "./enum";
import { scopedTranslation } from "./i18n";

const parsedList = z.object({
  success: z.literal(true),
  data: definition.GET.responseSchema,
});

describe("Users directory empty and recovery states", () => {
  const e2e = useE2E("users/directory-recovery");
  for (const locale of ["en-US", "de-DE", "sk-SK"] as const) {
    e2e.it(
      `recovers users list and detail in ${locale}`,
      async (fixture) => {
        const { page, baseUrl } = fixture;
        const auth = await authAtlas(fixture, await resolveTestAdminUser());
        const listPath = `/api/${locale}/users/list`;
        const detailPath = `/api/${locale}/users/view`;
        const origin = new URL(baseUrl).origin;
        const responseMessage = "Fixture service response";
        const search = `no-such-user-${randomUUID()}`;
        const unavailableId = randomUUID();
        const recordPath = `/api/${locale}/users/user/${unavailableId}`;
        let failList = true;
        let failDetail = true;
        let displayIntervalFixture = false;

        await page.route(
          (url) =>
            url.origin === origin &&
            [listPath, detailPath, recordPath].includes(url.pathname),
          async (route) => {
            if (endpointMethod(route.request()) !== "GET") {
              await route.fallback();
              return;
            }
            const path = new URL(route.request().url()).pathname;
            if (
              (path === listPath && failList) ||
              (path === recordPath && failDetail)
            ) {
              await route.fulfill({
                status: 503,
                json: {
                  success: false,
                  message: responseMessage,
                  errorType: {
                    ...ErrorResponseTypes.UNKNOWN_ERROR,
                    errorCode: 503,
                  },
                },
              });
              return;
            }
            if (path === listPath) {
              await route.fulfill({
                status: 200,
                json: { success: true, data: definition.GET.examples.responses.empty },
              });
              return;
            }
            if (path === recordPath) {
              await route.fulfill({
                status: 404,
                json: {
                  success: false,
                  message: recordTranslation.scopedT(locale).t("id.get.errors.notFound.description"),
                  errorType: ErrorResponseTypes.NOT_FOUND,
                },
              });
              return;
            }
            if (path === detailPath && displayIntervalFixture) {
              const sample = detail.GET.examples.responses.default;
              await route.fulfill({
                status: 200,
                json: {
                  success: true,
                  data: {
                    ...sample,
                    paymentStats: {
                      ...sample.paymentStats,
                      subscriptionInterval: "monthly",
                    },
                  },
                },
              });
              return;
            }
            await route.continue({
              headers: {
                ...route.request().headers(),
                authorization: auth.authorization,
              },
            });
          },
        );

        const short = locale.slice(0, 2);
        const show = (route: string) =>
          page.goto(`${baseUrl}/${locale}/tools/${route}`, {
            waitUntil: "commit",
            timeout: 60_000,
          });
        const read = (path: string) =>
          page.waitForResponse(
            (response) =>
              response.ok() &&
              endpointMethod(response.request()) === "GET" &&
              new URL(response.url()).pathname === path,
            { timeout: 55_000 },
          );

        await show(`users-list?arg.search=${search}`);
        const { t: stateT } = pageStates.scopedT(locale);
        const failed = page
          .getByText(stateT("failed"), { exact: true })
          .filter({ visible: true });
        const retryList = page.getByRole("button", {
          name: stateT("retry"),
          exact: true,
        });
        await failed.waitFor();
        expect(await failed.count()).toBe(1);
        expect(await retryList.count()).toBe(1);
        if (process.env["USERS_RECOVERY_SHOTS"] === "1") {
          await saveAdminViewMatrix(
            page,
            "usersDirectory",
            `users-list-recovery-error-${short}`,
          );
        }

        failList = false;
        // A searched view names the search and the view it found nothing in.
        const noMatch = page.getByText(
          collectionStates.scopedT(locale).t("noRecordsInView", {
            search,
            view: scopedTranslation
              .scopedT(locale)
              .t(UsersDirectoryAudience.DEFAULT),
          }),
          { exact: true },
        );
        const [list] = await Promise.all([
          read(listPath),
          waitForAtlasRead(page, locale, noMatch),
        ]);
        expect(list.status()).toBe(200);
        const { data } = parsedList.parse(await list.json());
        expect(data.users).toEqual([]);
        expect(data.summary).toMatchObject({
          totalCount: 0,
          payingCount: 0,
          activeMonthCount: 0,
          creditsSpent30d: 0,
          totalPaidUsd: 0,
        });
        await noMatch.waitFor();
        if (process.env["USERS_RECOVERY_SHOTS"] === "1") {
          await saveAdminViewMatrix(
            page,
            "usersDirectory",
            `users-list-recovery-empty-${short}`,
          );
        }

        await show(`${USER_VIEW_ALIAS}?arg.id=${unavailableId}`);
        await failed.waitFor();
        await retryList.waitFor();
        failDetail = false;
        const back = page.getByRole("button", {
          name: toolsTranslation.scopedT(locale).t("admin.recordBackTo", {
            section: scopedTranslation.scopedT(locale).t("get.titleShort"),
          }),
          exact: true,
        });
        await Promise.all([
          page.waitForResponse((response) =>
            new URL(response.url()).pathname === recordPath &&
            response.status() === 404,
          ),
          waitForAtlasRead(page, locale, back),
        ]);
        if (process.env["USERS_RECOVERY_SHOTS"] === "1") {
          await saveAdminViewMatrix(
            page,
            "usersDirectory",
            `user-view-recovery-error-${short}`,
          );
        }
        await back.click();
        await page.waitForURL((url) =>
          url.pathname.endsWith("/tools/users-list"),
        );

        displayIntervalFixture = true;
        await show(`users-view?arg.userId=${unavailableId}`);
        const monthly = subscriptionLocale
          .scopedT(locale)
          .t(BillingInterval.MONTHLY);
        await page.getByText(monthly, { exact: true }).first().waitFor();
        if (locale !== "en-US") {
          expect(await page.getByText("monthly", { exact: true }).count()).toBe(
            0,
          );
        }
      },
      120_000,
    );
  }
});

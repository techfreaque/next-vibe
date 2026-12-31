import "server-only";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";

import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  getEndpointModule,
  type InstallationModuleId,
  installationModules,
  isDangerousModule,
} from "../../core/installation-modules/catalog";
import type modulesEndpoints from "../../core/installation-modules/definition";
import { scopedTranslation as moduleTranslation } from "../../core/installation-modules/i18n";
import { InstallationModulesRepository } from "../../core/installation-modules/repository";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import type { JwtPayloadType } from "../../identity/auth/types";
import { UserRole } from "../../identity/roles/enum";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import type { CategoryDefinitionSerialized } from "../category-types";
import { categoryLabel, localizedLabel } from "../localized-label";
import { HelpRepository } from "../repository";
import { loadEndpointsMeta } from "../repository/meta-loader";
import {
  buildToolsApps,
  launcherGroupOrder,
  launcherPlacement,
  type ToolsApp,
} from "../shell/apps";
import type { AppCard, AppsResponse } from "./definition";
import type { scopedTranslation } from "./i18n";

type AppsT = ReturnType<typeof scopedTranslation.scopedT>["t"];
type Modules = typeof modulesEndpoints.GET.types.ResponseOutput;

export class AppsRepository {
  static async list(
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    platform: Platform,
    t: AppsT,
  ): Promise<ResponseType<AppsResponse>> {
    if (user.isPublic) {
      return fail({
        message: t("unavailable"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    // A terminal has no cookies, and with it no company chosen on a device.
    const companyId =
      platform === Platform.CLI
        ? undefined
        : await HelpRepository.currentCompanyId(user.id);
    const isAdmin = user.roles.includes(UserRole.ADMIN);
    const [catalog, moduleOf, modules] = await Promise.all([
      HelpRepository.getTools(
        {
          page: 1,
          pageSize: 1,
          statsFilter: "webPinned",
          catalogNavigation: true,
          catalogCompanyId: companyId,
        },
        user,
        locale,
        Platform.NEXT_PAGE,
        logger,
      ),
      loadAppModules(),
      isAdmin ? InstallationModulesRepository.getSettings() : undefined,
    ]);
    if (!catalog.success) {
      return catalog;
    }
    const { libraryCatalog, hiddenAppKeys = [] } = catalog.data;
    if (!libraryCatalog) {
      return fail({
        message: t("unavailable"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const settings = modules?.success ? modules.data : undefined;
    const open = new Map(
      buildToolsApps(libraryCatalog, CATEGORY_REGISTRY, locale).map((app) => [
        app.key,
        app,
      ]),
    );
    const cards = CATEGORY_REGISTRY.filter(
      ({ launcher, mergeInto }) => launcher && !mergeInto,
    )
      .toSorted(byPlace)
      .flatMap((category): AppCard[] => {
        const app = open.get(category.key);
        const owner = moduleOf(category);
        const closed =
          settings !== undefined &&
          owner !== undefined &&
          settings.available.includes(owner) &&
          !settings.enabled.includes(owner);
        if (!closed && !app) {
          return [];
        }
        const pages = app
          ? app.sections.flatMap(({ entries }) =>
              entries.map(({ title }) => title),
            )
          : menuNames(category, locale);
        return [
          {
            key: category.key,
            name: categoryLabel(category.key, locale, category),
            line: localizedLabel(category.descriptions ?? {}, locale) ?? "",
            icon: category.icon,
            group: launcherPlacement(category).group,
            state: closed
              ? "off"
              : hiddenAppKeys.includes(category.key)
                ? "hidden"
                : "mine",
            path: app && pathOf(app),
            pages: [...new Set(pages)],
            module: owner,
          },
        ];
      });
    return success({
      apps: settings
        ? [...cards, ...moduleCards(settings, cards, locale)]
        : cards,
      companyId,
      modules: settings,
    });
  }
}

function byPlace(
  left: CategoryDefinitionSerialized,
  right: CategoryDefinitionSerialized,
): number {
  const [a, b] = [left, right].map(
    (category) => launcherPlacement(category).rank,
  );
  return (
    (a?.[0] ?? launcherGroupOrder.length) -
      (b?.[0] ?? launcherGroupOrder.length) || (a?.[1] ?? 0) - (b?.[1] ?? 0)
  );
}

function pathOf(app: ToolsApp): string {
  return app.link ?? `/tools/${app.defaultRoute}?app=${app.key}`;
}

/** An app that is off has no pages to list, only the names of its menus. */
function menuNames(
  { subcategories }: CategoryDefinitionSerialized,
  locale: CountryLanguage,
): string[] {
  return Object.values(subcategories ?? {})
    .filter(({ items }) => items?.length)
    .toSorted((left, right) => left.order - right.order)
    .map(({ label, labels }) => localizedLabel(labels, locale) ?? label);
}

/** Which module has to be on for an app: the one its first page belongs to. */
async function loadAppModules(): Promise<
  (category: CategoryDefinitionSerialized) => InstallationModuleId | undefined
> {
  const { endpointsMeta } = await loadEndpointsMeta("en");
  const paths = new Map(
    endpointsMeta.flatMap(({ aliases, path, toolName }) =>
      [path.join("_"), toolName, ...aliases].map(
        (alias) => [alias, path] as const,
      ),
    ),
  );
  return ({ appHome, appLinkModule, defaultEntryAlias }) => {
    if (appLinkModule) {
      return appLinkModule;
    }
    const path = [...(appHome ?? []), defaultEntryAlias ?? ""]
      .map((alias) => paths.get(alias))
      .find((candidate) => candidate !== undefined);
    const owner = path ? getEndpointModule(path) : undefined;
    return owner === "core" ? undefined : owner;
  };
}

/** Modules no app stands for, such as the public website. */
function moduleCards(
  { available, enabled }: Modules,
  cards: readonly AppCard[],
  locale: CountryLanguage,
): AppCard[] {
  const { t } = moduleTranslation.scopedT(locale);
  return available
    .filter((id) => !cards.some((card) => card.module === id))
    .map((id) => ({
      key: `module-${id}`,
      name: t(`modules.${id}.name`),
      line: isDangerousModule(id)
        ? `${t(`modules.${id}.description`)} ${t(`modules.${id}.danger`)}`
        : t(`modules.${id}.description`),
      icon: installationModules[id].icon,
      group: "installation",
      state: enabled.includes(id) ? "mine" : "off",
      pages: [],
      module: id,
    }));
}

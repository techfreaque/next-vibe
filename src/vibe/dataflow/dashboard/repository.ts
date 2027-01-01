import "server-only";

import { and, eq, isNull, or, type SQL } from "drizzle-orm";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";
import { getEndpoint } from "@/generated/endpoints/endpoint";

import { getFullPath } from "../../core/core-utils/path";
import type { CreateApiEndpointAny } from "../../core/definition/endpoint-base";
import { Methods } from "../../core/definition/enums";
import { loadRegisteredEndpoint } from "../../core/definition/loader";
import { makeHeadlessContext } from "../../core/execution-context";
import type { CountryLanguage } from "../../core/i18n/core/config";
import {
  getEndpointModule,
  type InstallationModuleId,
} from "../../core/installation-modules/catalog";
import { readInstallationModulePolicy } from "../../core/installation-modules/store.server";
import { permissionsRegistry } from "../../core/permissions/registry";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import { db } from "../../database";
import { RouteExecutionExecutor } from "../../execute-tool/repository/core";
import { categoryLabel } from "../../help-tool/localized-label";
import { appKeyOf } from "../../help-tool/shell/apps";
import type { EndpointLogger } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { runBlocks } from "../engine/blocks";
import type { SenseActor } from "../engine/executor";
import type { GraphNodeConfig } from "../graph/schema";
import type { TimeRange } from "../shared/fields";
import type { SenseLink } from "../views/contracts/schema";
import { senseDashboards } from "./db";
import { scopedTranslation } from "./i18n";
import {
  canDivide,
  dashboardAnswerSchema,
  type DashboardLink,
  type DashboardNotice,
  type DashboardView,
  displaysFor,
  divisorOf,
  figureHeading,
  type SenseBlock,
  type SenseFigure,
  type SensePeriod,
  sensePeriodRange,
  type SenseSource,
} from "./schema";
import { withoutLinkToItself } from "./self-link";
import { withReadTime } from "./shared-read";
import { figureFieldsOf, foreignFigureFieldsOf } from "./sources";

/** The shipped side of a dashboard: what it shows until somebody changes it. */
export interface DashboardDefault {
  /** Alias of the dashboard endpoint. */
  dashboard: string;
  /** Endpoints of its own area. They get its filters and lead the picker. */
  sources: readonly string[];
  blocks: readonly SenseBlock[];
}

export interface OpenDashboardInput {
  shipped: DashboardDefault;
  title: string;
  actor: SenseActor;
  /** The app has already checked that the viewer belongs to it. */
  companyId: string | null;
  canShare: boolean;
  period?: SensePeriod;
  /** Explicit dates override shared and per-block presets. */
  range?: TimeRange;
  /** Dates to use for blocks without their own preset. */
  defaultRange?: TimeRange;
  /** Dashboard filters forwarded to its shipped sources. */
  sourceParams?: GraphNodeConfig["params"];
  /** Filters to use only for blocks inheriting the default report period. */
  defaultSourceParams?: GraphNodeConfig["params"];
  editing?: boolean;
  notice?: DashboardNotice;
  actions?: SenseLink[];
  links?: DashboardLink[];
  logger: EndpointLogger;
}

export interface SaveDashboardInput {
  dashboard: string;
  companyId?: string;
  forCompany: boolean;
  /** Nothing means: back to the layout before. */
  blocks: SenseBlock[] | null;
}

const keyOf = ({ tool, figure }: SenseSource): string => `${tool}:${figure}`;

function sameOwner(
  dashboard: string,
  companyId: string | null,
  userId: string | null,
): SQL | undefined {
  return and(
    eq(senseDashboards.dashboard, dashboard),
    companyId
      ? eq(senseDashboards.companyId, companyId)
      : isNull(senseDashboards.companyId),
    userId
      ? eq(senseDashboards.userId, userId)
      : isNull(senseDashboards.userId),
  );
}

export class SenseDashboardRepository {
  /** Layout and results for one viewer: own, then the company's, then shipped. */
  static async open({
    shipped,
    title,
    actor,
    companyId,
    canShare,
    period,
    range,
    defaultRange,
    sourceParams,
    defaultSourceParams,
    editing = false,
    notice,
    actions = [],
    links = [],
    logger,
  }: OpenDashboardInput): Promise<ResponseType<{ view: DashboardView }>> {
    const layout = await this.stored(
      shipped.dashboard,
      companyId,
      actor.user.id,
    );
    const figures = await this.figures(
      {
        shipped: shipped.sources,
        // Adding a block needs all of them, showing the page only its own.
        others: editing
          ? "all"
          : new Set(
              layout.blocks?.flatMap((block) =>
                [block.source.tool, divisorOf(block)?.tool ?? []].flat(),
              ),
            ),
        withCompany: companyId !== null,
      },
      actor,
      logger,
    );
    const known = new Map(figures.map((item) => [keyOf(item), item]));
    const { t } = scopedTranslation.scopedT(actor.locale);
    // A figure this viewer may not see, or that no longer exists, is left out.
    const blocks = notice
      ? []
      : (layout.blocks ?? shipped.blocks).flatMap((block) => {
          if (block.display === "note") {
            return [
              {
                block,
                heading: block.title ?? t("edit.displays.note"),
                divisor: undefined,
              },
            ];
          }
          const by = divisorOf(block);
          const figure = known.get(keyOf(block.source));
          const divisor = by && known.get(keyOf(by));
          if (!figure || (by && !divisor)) {
            return [];
          }
          const names = [figure, ...(divisor ? [divisor] : [])];
          return [
            {
              block,
              heading: block.title ?? names.map(figureHeading).join(" ÷ "),
              divisor: divisor && figureHeading(divisor),
            },
          ];
        });
    const { value: outcomes, readAt } = await withReadTime(async () =>
      editing
        ? undefined
        : await runBlocks({
            blocks: blocks.flatMap(({ block }) =>
              block.display === "note" ? [] : [block],
            ),
            period,
            range,
            defaultRange,
            ownSources: shipped.sources,
            sourceParams,
            defaultSourceParams,
            companyId: companyId ?? undefined,
            actor,
            logger,
          }),
    );
    const shownRange =
      range ?? (period ? sensePeriodRange(period) : defaultRange);
    return success({
      view: {
        dashboard: shipped.dashboard,
        title,
        companyId,
        notice,
        origin: layout.origin,
        canShare,
        period: period ?? null,
        range: shownRange
          ? {
              from: shownRange.from.toISOString(),
              to: shownRange.to.toISOString(),
            }
          : null,
        readAt: readAt?.toISOString(),
        actions,
        links,
        blocks: blocks.map(({ block, heading, divisor }) => ({
          ...block,
          heading,
          divisor,
          result: null,
          ...withoutLinkToItself(
            outcomes?.get(block.id),
            block,
            shipped.dashboard,
            { ...sourceParams, companyId },
          ),
        })),
        ...(editing ? { figures } : {}),
      },
    });
  }

  /**
   * Store a layout. The dashboard endpoint itself, asked as the caller, says
   * whether they may see this company and set the layout for everyone.
   */
  static async save(
    input: SaveDashboardInput,
    actor: SenseActor,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ origin: DashboardView["origin"] }>> {
    const { t } = scopedTranslation.scopedT(actor.locale);
    // The name comes from the caller: a dashboard only reads, so nothing else
    // may run here past the gate of execute-tool.
    const shown = await getEndpoint(input.dashboard);
    if (shown?.method !== Methods.GET) {
      return fail({
        message: t("save.errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const current = await RouteExecutionExecutor.executeGenericHandler({
      toolName: input.dashboard,
      data: {
        editing: true,
        ...(input.companyId ? { companyId: input.companyId } : {}),
      },
      user: actor.user,
      locale: actor.locale,
      logger,
      platform: actor.platform ?? Platform.MCP,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    if (!current.success) {
      return current;
    }
    const parsed = dashboardAnswerSchema.safeParse(current.data);
    if (!parsed.success || parsed.data.view.notice) {
      return fail({
        message: t("save.errors.notFound.description"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    const { view } = parsed.data;
    if (input.forCompany && !view.canShare) {
      return fail({
        message: t("save.errors.forbidden.description"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const known = new Map(
      view.figures?.map((item) => [keyOf(item), item.shape]),
    );
    const fits = input.blocks?.every((block) => {
      if (block.display === "note") {
        return true;
      }
      const shape = known.get(keyOf(block.source));
      const divisor = divisorOf(block);
      return (
        shape !== undefined &&
        displaysFor(shape).includes(block.display) &&
        (!divisor || (canDivide(shape) && known.get(keyOf(divisor)) === shape))
      );
    });
    if (fits === false) {
      return fail({
        message: t("save.errors.validation.description"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const userId = input.forCompany ? null : (actor.user.id ?? null);
    const { blocks } = input;
    try {
      if (blocks) {
        await db
          .insert(senseDashboards)
          .values({
            dashboard: view.dashboard,
            companyId: view.companyId,
            userId,
            blocks,
          })
          .onConflictDoUpdate({
            target: [
              senseDashboards.dashboard,
              senseDashboards.companyId,
              senseDashboards.userId,
            ],
            set: { blocks, updatedAt: new Date() },
          });
      } else {
        await db
          .delete(senseDashboards)
          .where(sameOwner(view.dashboard, view.companyId, userId));
      }
      if (input.forCompany && blocks) {
        // The person who shares sees what everyone sees from now on.
        await db
          .delete(senseDashboards)
          .where(
            sameOwner(view.dashboard, view.companyId, actor.user.id ?? null),
          );
      }
      return success({
        origin: (
          await this.stored(view.dashboard, view.companyId, actor.user.id)
        ).origin,
      });
    } catch (error) {
      logger.error("Saving the dashboard failed", parseError(error));
      return fail({
        message: t("save.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** The stored layout that counts for a viewer, if there is one. */
  private static async stored(
    dashboard: string,
    companyId: string | null,
    userId: string | undefined,
  ): Promise<{ origin: DashboardView["origin"]; blocks?: SenseBlock[] }> {
    const rows = await db
      .select({
        userId: senseDashboards.userId,
        blocks: senseDashboards.blocks,
      })
      .from(senseDashboards)
      .where(
        or(
          sameOwner(dashboard, companyId, null),
          userId ? sameOwner(dashboard, companyId, userId) : undefined,
        ),
      );
    const own = rows.find((row) => row.userId !== null);
    if (own) {
      return { origin: "own", blocks: own.blocks };
    }
    const [company] = rows;
    return company
      ? { origin: "company", blocks: company.blocks }
      : { origin: "default" };
  }

  /**
   * The figures this viewer may read: those of the shipped sources first, then
   * those of the others that fit a dashboard with or without a company.
   */
  private static async figures(
    {
      shipped,
      others,
      withCompany,
    }: {
      shipped: readonly string[];
      others: "all" | ReadonlySet<string>;
      withCompany: boolean;
    },
    { user, locale, platform = Platform.MCP }: SenseActor,
    logger: EndpointLogger,
  ): Promise<SenseFigure[]> {
    const [{ disabled }, { figureSources }] = await Promise.all([
      readInstallationModulePolicy(),
      // Loaded late: the generators import routes before this file exists.
      import("@/generated/dataflow/figure-sources"),
    ]);
    const paths = new Map(figureSources.map(({ tool, path }) => [tool, path]));
    const load = async (
      tool: string,
      foreign: boolean,
    ): Promise<SenseFigure[]> => {
      if (isSwitchedOff(paths.get(tool), disabled)) {
        return [];
      }
      const path = getFullPath(tool);
      const endpoint = path ? await loadRegisteredEndpoint(path) : null;
      if (!endpoint) {
        // Another area may ship without a source; a dashboard not without its own.
        if (!foreign) {
          logger.error(
            "Dashboard figure source is missing from the endpoint registry",
            { tool, path },
          );
        }
        return [];
      }
      return permissionsRegistry.validateEndpointAccess(
        endpoint,
        user,
        platform,
        { disabledModules: disabled },
      ).allowed
        ? named(
            tool,
            endpoint,
            foreign
              ? foreignFigureFieldsOf(endpoint, withCompany)
              : figureFieldsOf(endpoint),
            locale,
            foreign,
          )
        : [];
    };
    const [own, foreign] = await Promise.all([
      Promise.all(shipped.map((tool) => load(tool, false))),
      Promise.all(
        figureSources
          .filter(
            (source) =>
              (withCompany ? source.company : source.platform) &&
              !shipped.includes(source.tool) &&
              (others === "all" || others.has(source.tool)),
          )
          .map(({ tool }) => load(tool, true)),
      ),
    ]);
    return [
      ...own.flat(),
      ...foreign
        .flat()
        .toSorted(
          (a, b) =>
            a.app.localeCompare(b.app, locale) ||
            a.group.localeCompare(b.group, locale),
        ),
    ];
  }
}

function isSwitchedOff(
  path: readonly string[] | undefined,
  disabled: ReadonlySet<InstallationModuleId>,
): boolean {
  const id = path && getEndpointModule(path);
  return id !== undefined && id !== "core" && disabled.has(id);
}

function appOf(category: string, locale: CountryLanguage): string {
  const byKey = new Map(CATEGORY_REGISTRY.map((item) => [item.key, item]));
  const app = appKeyOf(category, byKey);
  return categoryLabel(app, locale, byKey.get(app));
}

/** Figures of a source with their names in the viewer's language. */
function named(
  tool: string,
  endpoint: CreateApiEndpointAny,
  fields: ReturnType<typeof figureFieldsOf>,
  locale: CountryLanguage,
  foreign: boolean,
): SenseFigure[] {
  const scoped = endpoint.scopedTranslation.scopedT(locale);
  const t = (key: string): string => scoped.t(key);
  const app = appOf(endpoint.category, locale);
  const group = t(endpoint.title);
  return fields.map(({ figure, label, description, shape }) => ({
    tool,
    figure,
    label: label ? t(label) : "",
    ...(description ? { description: t(description) } : {}),
    app,
    group,
    ...(foreign ? { foreign } : {}),
    shape,
  }));
}

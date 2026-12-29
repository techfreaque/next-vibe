/**
 * Reads the till figures of one company. Only the figures asked for are
 * queried, so a dashboard pays for what it shows.
 */

import "server-only";

import { and, asc, count, desc, eq, sql, sum } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  countFigure,
  moneyColumns,
  moneyFigure,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import { sensePeriodRange } from "next-vibe/dataflow/dashboard/schema";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { inWindowSql } from "next-vibe/unified-ui/analytics/window-sql";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { posOrders, posRefunds, posSessions, posTerminals } from "../db";
import { PosOrderStatus, PosSessionStatus } from "../enum";
import { POS_ORDER_LIST_ALIAS } from "../order/list/constants";
import { POS_REGISTER_ALIAS } from "../session/[sessionId]/register/constants";
import { POS_SESSION_OPEN_ALIAS } from "../session/open/constants";
import { getPosSessionsCash } from "../session/shared/cash-totals";
import { POS_TERMINALS_ALIAS } from "../terminal/list/constants";
import type {
  PosFiguresRequestOutput,
  PosFiguresResponseOutput,
} from "./definition";
import { type PosFiguresT, scopedTranslation } from "./i18n";

const DAY = 86_400_000;
const INACTIVE_TILL: TillState = { tone: "quiet" };

interface Scope {
  companyId: string;
  locale: CountryLanguage;
  currency: string;
  canWrite: boolean;
  /** For figures about a period: the asked one, or today. */
  range: { from: Date; to: Date };
  t: PosFiguresT;
}

type Figures = PosFiguresResponseOutput;
type TillRow = NonNullable<Figures["tills"]>["rows"][number];
type TillState = Pick<TillRow, "tone" | "actions">;

export class PosFiguresRepository {
  static async read(
    userId: string,
    data: PosFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Figures>> {
    const { t } = scopedTranslation.scopedT(locale);
    const access = await CompanyAuthRepository.openCompany(
      userId,
      data.companyId,
      logger,
      locale,
    );
    if (!access.success) {
      return access;
    }
    if (!access.data) {
      return success({});
    }
    const { companyId, role } = access.data;
    const wants = (...names: (keyof Figures)[]): boolean =>
      wantsFigure(data.figures, ...names);
    try {
      const [company] = await db
        .select({ currency: companies.currency })
        .from(companies)
        .where(eq(companies.id, companyId))
        .limit(1);
      const scope: Scope = {
        companyId,
        locale,
        currency: company?.currency ?? "EUR",
        canWrite: role !== CompanyMemberRole.VIEWER,
        range: data.range ?? sensePeriodRange("today"),
        t,
      };
      const [takings, tills] = await Promise.all([
        wants("grossSales", "netSales", "refunds") ? readTakings(scope) : {},
        wants("openTills", "tills") ? readTills(scope, wants("tills")) : {},
      ]);
      return success({ ...takings, ...tills });
    } catch (error) {
      logger.error("Failed to read till figures", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/** The receipts behind an amount. The list can show one day, not a period. */
function salesLink({ companyId, range, t }: Scope): SenseLink {
  const oneDay = range.to.getTime() - range.from.getTime() === DAY;
  return {
    tool: POS_ORDER_LIST_ALIAS,
    label: t("get.links.sales"),
    data: {
      companyId,
      ...(oneDay ? { completedOn: range.from.toISOString().slice(0, 10) } : {}),
    },
  };
}

/** Completed sales and refunds, closed tills included. */
async function readTakings(
  scope: Scope,
): Promise<Pick<Figures, "grossSales" | "netSales" | "refunds">> {
  const { companyId, currency, range, t } = scope;
  const [sales, refunds] = await Promise.all([
    db
      .select({
        currency: posOrders.currency,
        amount: sum(posOrders.total).mapWith(Number),
        count: count(),
      })
      .from(posOrders)
      .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
      .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
      .where(
        and(
          eq(posTerminals.companyId, companyId),
          eq(posOrders.status, PosOrderStatus.COMPLETED),
          inWindowSql(posOrders.updatedAt, range),
        ),
      )
      .groupBy(posOrders.currency),
    db
      .select({
        currency: posRefunds.currency,
        amount: sum(posRefunds.total).mapWith(Number),
        count: count(),
      })
      .from(posRefunds)
      .innerJoin(posOrders, eq(posOrders.id, posRefunds.orderId))
      .innerJoin(posSessions, eq(posSessions.id, posOrders.sessionId))
      .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
      .where(
        and(
          eq(posTerminals.companyId, companyId),
          inWindowSql(posRefunds.createdAt, range),
        ),
      )
      .groupBy(posRefunds.currency),
  ]);
  const net = new Map(sales.map((row) => [row.currency, row.amount]));
  for (const row of refunds) {
    net.set(row.currency, (net.get(row.currency) ?? 0) - row.amount);
  }
  const saleCount = sales.reduce((all, row) => all + row.count, 0);
  const refundCount = refunds.reduce((all, row) => all + row.count, 0);
  const link = salesLink(scope);
  return {
    grossSales: moneyFigure(sales, currency, {
      note:
        saleCount === 1
          ? t("get.sales.one")
          : t("get.sales.many", { count: saleCount }),
      link,
      range,
    }),
    netSales: moneyFigure(
      [...net].map(([code, amount]) => ({
        currency: code,
        // Four places like the receipts: a sum of floats leaves a rest.
        amount: Math.round(amount * 10_000) / 10_000,
      })),
      currency,
      { link, range },
    ),
    refunds: moneyFigure(refunds, currency, {
      note:
        refundCount === 1
          ? t("get.refunds.one")
          : t("get.refunds.many", { count: refundCount }),
      link,
      range,
    }),
  };
}

async function readTills(
  scope: Scope,
  includeBalances: boolean,
): Promise<Pick<Figures, "openTills" | "tills">> {
  const { companyId, t } = scope;
  const rows = await db
    .select({
      id: posTerminals.id,
      name: posTerminals.name,
      location: posTerminals.location,
      currency: posTerminals.currency,
      isActive: posTerminals.isActive,
      sessionId: posSessions.id,
      openingFloat: posSessions.openingFloat,
    })
    .from(posTerminals)
    .leftJoin(
      posSessions,
      and(
        eq(posSessions.terminalId, posTerminals.id),
        eq(posSessions.status, PosSessionStatus.OPEN),
      ),
    )
    .where(eq(posTerminals.companyId, companyId))
    .orderBy(
      desc(sql<boolean>`${posSessions.id} is not null`),
      desc(posTerminals.isActive),
      asc(posTerminals.name),
      asc(posTerminals.id),
    );
  const shifts = rows.flatMap(({ sessionId, openingFloat }) =>
    sessionId && openingFloat !== null ? [{ id: sessionId, openingFloat }] : [],
  );
  const cash =
    includeBalances && shifts.length > 0
      ? await getPosSessionsCash(db, shifts)
      : undefined;
  const currencyNames = new Intl.DisplayNames(stableIntlLocale(scope.locale), {
    type: "currency",
  });
  const link: SenseLink = {
    tool: POS_TERMINALS_ALIAS,
    label: t("get.links.tills"),
    data: { companyId },
  };
  return {
    openTills: countFigure(rows.filter((row) => row.sessionId).length, {
      note: t("get.tillsActive", {
        active: rows.filter((row) => row.isActive).length,
        total: rows.length,
      }),
      link,
    }),
    tills: {
      kind: "records",
      columns: [
        textColumn("till", t("get.columns.till")),
        textColumn("location", t("get.columns.location")),
        textColumn("currencyName", t("get.columns.currency")),
        statusColumn("status", t("get.columns.status")),
        ...moneyColumns("expectedCash", t("get.columns.expectedCash")),
      ],
      filteredTotal: rows.length,
      nextCursor: null,
      link,
      rows: rows.map(
        ({ id, name, location, currency, isActive, sessionId }) => ({
          key: id,
          ...(sessionId
            ? openTill(scope, sessionId)
            : isActive
              ? readyTill(scope, id)
              : INACTIVE_TILL),
          cells: {
            till: name,
            location,
            currency,
            currencyName: currencyNames.of(currency) ?? currency,
            expectedCash: sessionId
              ? (cash?.get(sessionId)?.expectedCash ?? null)
              : null,
            status: sessionId
              ? t("get.states.selling")
              : isActive
                ? t("get.states.ready")
                : t("get.states.inactive"),
          },
        }),
      ),
    },
  };
}

function openTill({ canWrite, t }: Scope, sessionId: string): TillState {
  const register: SenseLink = {
    tool: POS_REGISTER_ALIAS,
    label: t("get.actions.openRegister"),
    urlPathParams: { sessionId },
  };
  const review: SenseLink = {
    tool: "pos_session_sessionId_get_GET",
    label: t("get.actions.reviewShift"),
    urlPathParams: { sessionId },
  };
  return {
    tone: "good",
    actions: canWrite
      ? [
          register,
          review,
          {
            tool: "pos_session_close_POST",
            label: t("get.actions.closeTill"),
            data: { details: { sessionId } },
          },
        ]
      : [review],
  };
}

function readyTill({ canWrite, t }: Scope, terminalId: string): TillState {
  return canWrite
    ? {
        actions: [
          {
            tool: POS_SESSION_OPEN_ALIAS,
            label: t("get.actions.openTill"),
            data: { details: { terminalId, openingFloat: 0 } },
            created: {
              tool: POS_REGISTER_ALIAS,
              param: "sessionId",
              idPath: ["result", "id"],
            },
          },
        ],
      }
    : {};
}

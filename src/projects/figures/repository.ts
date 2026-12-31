/**
 * Reads the project figures of one company. Hours, cost and revenue follow the
 * chosen period; tasks and what is left to invoice are as of now.
 */

import "server-only";

import { and, count, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  context,
  countFigure,
  moneyFigure,
  numberColumn,
  statusColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type {
  SenseColumn,
  SenseLink,
} from "next-vibe/dataflow/views/contracts/schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";

import { projects, projectTasks } from "../db";
import {
  ProjectTaskOpenStatuses,
  TaskInbox,
  TimesheetBillingState,
  TimesheetPeriod,
} from "../enum";
import { type ProjectsT, scopedTranslation } from "../i18n";
import { PROJECTS_LIST_ALIAS } from "../project/list/constants";
import {
  canSeeCost,
  projectsServerError,
  resolveProjectsCompany,
} from "../shared/access";
import {
  amountsByCurrency,
  figuresFor,
  hoursOf,
  money,
  type ProjectFigures,
  projectFigures,
  projectRevenues,
  releaseVoidedEntries,
} from "../shared/billing";
import { projectOverdue, taskOverdue } from "../shared/deadline";
import { PROJECTS_TASKS_ALIAS } from "../task/list/constants";
import { PROJECTS_TIMESHEETS_ALIAS } from "../timesheet/list/constants";
import type {
  ProjectFiguresRequestOutput,
  ProjectFiguresResponseOutput,
} from "./definition";

/** The most rows a table block can hold. */
const TABLE_LIMIT = 1000;

interface Scope {
  companyId: string;
  /** Cost and margin: owner, admin and accountant. */
  seesCost: boolean;
  range: ProjectFiguresRequestOutput["range"];
  t: ProjectsT;
  wants: (...names: (keyof ProjectFiguresResponseOutput)[]) => boolean;
}

export class ProjectFiguresRepository {
  static async read(
    userId: string,
    data: ProjectFiguresRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectFiguresResponseOutput>> {
    try {
      const access = await resolveProjectsCompany(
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
      const scope: Scope = {
        companyId,
        seesCost: canSeeCost(role),
        range: data.range,
        t: scopedTranslation.scopedT(locale).t,
        wants: (...names) => wantsFigure(data.figures, ...names),
      };
      const tasks = scope.wants("openTasks", "overdueTasks", "byProject")
        ? await openTasksByProject(companyId)
        : [];
      return success({
        ...taskFigures(scope, tasks),
        ...(await readBilling(scope, tasks)),
      });
    } catch (error) {
      logger.error("Failed to read project figures", parseError(error));
      return projectsServerError(locale);
    }
  }
}

interface ProjectTaskCounts {
  projectId: string;
  open: number;
  overdue: number;
}

async function openTasksByProject(
  companyId: string,
): Promise<ProjectTaskCounts[]> {
  return await db
    .select({
      projectId: projectTasks.projectId,
      open: count(),
      overdue: sql`count(*) filter (where ${taskOverdue})`.mapWith(Number),
    })
    .from(projectTasks)
    .innerJoin(projects, eq(projects.id, projectTasks.projectId))
    .where(
      and(
        eq(projectTasks.companyId, companyId),
        inArray(projectTasks.status, [...ProjectTaskOpenStatuses]),
      ),
    )
    .groupBy(projectTasks.projectId);
}

function taskFigures(
  { companyId, t, wants }: Scope,
  tasks: readonly ProjectTaskCounts[],
): Pick<ProjectFiguresResponseOutput, "openTasks" | "overdueTasks"> {
  const link = (inbox: string): SenseLink => ({
    tool: PROJECTS_TASKS_ALIAS,
    label: t("tags.task"),
    data: { companyId, inbox },
  });
  return {
    openTasks: wants("openTasks")
      ? countFigure(
          tasks.reduce((total, row) => total + row.open, 0),
          { link: link(TaskInbox.OPEN) },
        )
      : undefined,
    overdueTasks: wants("overdueTasks")
      ? countFigure(
          tasks.reduce((total, row) => total + row.overdue, 0),
          { link: link(TaskInbox.OVERDUE), better: "lower" },
        )
      : undefined,
  };
}

type BillingFigures = Omit<
  ProjectFiguresResponseOutput,
  "openTasks" | "overdueTasks"
>;

async function readBilling(
  scope: Scope,
  tasks: readonly ProjectTaskCounts[],
): Promise<BillingFigures> {
  const { companyId, range, seesCost, t, wants } = scope;
  const wantsCost = seesCost && wants("revenue", "cost", "margin", "byProject");
  if (
    !wantsCost &&
    !wants(
      "hoursLogged",
      "hoursToInvoice",
      "amountToInvoice",
      "invoicedHoursAmount",
      "byProject",
    )
  ) {
    return {};
  }
  await releaseVoidedEntries(db, companyId);
  const rows = await db
    .select({
      id: projects.id,
      name: projects.name,
      status: projects.status,
      customer: contactPartners.name,
      currency: projects.currency,
      overdue: projectOverdue,
    })
    .from(projects)
    .leftJoin(contactPartners, eq(contactPartners.id, projects.partnerId))
    .where(eq(projects.companyId, companyId))
    .orderBy(sql`lower(${projects.name})`, projects.id);
  const ids = rows.map(({ id }) => id);
  const [asOfNow, inPeriod, { currency, projects: revenues }] =
    await Promise.all([
      projectFigures(db, companyId, ids),
      range ? projectFigures(db, companyId, ids, range) : undefined,
      projectRevenues(db, companyId, wantsCost ? ids : [], range),
    ]);
  const period = inPeriod ?? asOfNow;
  const total = (
    figures: Map<string, ProjectFigures>,
    field: keyof ProjectFigures,
  ): number => ids.reduce((sum, id) => sum + figuresFor(figures, id)[field], 0);
  const amounts = (
    figures: Map<string, ProjectFigures>,
    field: "toInvoiceAmount" | "invoicedAmount",
  ): { currency: string; amount: number }[] =>
    amountsByCurrency(
      rows.map((row) => ({
        currency: row.currency,
        amount: figuresFor(figures, row.id)[field],
      })),
    );
  const hoursLink = (billingState?: string): SenseLink => ({
    tool: PROJECTS_TIMESHEETS_ALIAS,
    label: t("tags.timesheet"),
    data: {
      companyId,
      period: TimesheetPeriod.ALL,
      ...(billingState ? { billingState } : {}),
    },
  });
  const link: SenseLink = {
    tool: PROJECTS_LIST_ALIAS,
    label: t("tags.projects"),
    data: { companyId },
  };
  const toInvoice = hoursLink(TimesheetBillingState.TO_INVOICE);
  const flow = { range, supportsPeriod: true as const };

  const earned = [...revenues.values()];
  const revenue = earned.reduce((sum, row) => sum + row.revenue, 0);
  const unconverted = earned.reduce(
    (sum, row) => sum + row.unconvertedDocuments,
    0,
  );
  const cost = total(period, "costAmount");
  const unknownHours = hoursOf(total(period, "costUnknownHours"));
  // A sum that leaves something out says so.
  const costNote = unknownHours
    ? t("figures.hoursWithoutCost", { hours: String(unknownHours) })
    : undefined;
  const revenueNote = unconverted
    ? t("figures.documentsWithoutRate", { count: String(unconverted) })
    : undefined;
  const inCompanyCurrency = (
    amount: number,
    notes: (string | undefined)[],
  ): NonNullable<BillingFigures["cost"]> => ({
    ...moneyFigure([{ currency, amount: money(amount) }], currency, {
      link,
      note: notes.filter(Boolean).join(" ") || undefined,
    }),
    ...context(flow),
  });

  return {
    hoursLogged: wants("hoursLogged")
      ? {
          ...countFigure(hoursOf(total(period, "hoursLogged")), {
            link: hoursLink(),
          }),
          ...context(flow),
        }
      : undefined,
    hoursToInvoice: wants("hoursToInvoice")
      ? countFigure(hoursOf(total(asOfNow, "toInvoiceHours")), {
          link: toInvoice,
        })
      : undefined,
    amountToInvoice: wants("amountToInvoice")
      ? moneyFigure(amounts(asOfNow, "toInvoiceAmount"), currency, {
          link: toInvoice,
        })
      : undefined,
    invoicedHoursAmount: wants("invoicedHoursAmount")
      ? {
          ...moneyFigure(amounts(period, "invoicedAmount"), currency, {
            link: hoursLink(TimesheetBillingState.INVOICED),
          }),
          ...context(flow),
        }
      : undefined,
    revenue:
      seesCost && wants("revenue")
        ? inCompanyCurrency(revenue, [revenueNote])
        : undefined,
    cost:
      seesCost && wants("cost")
        ? inCompanyCurrency(cost, [costNote])
        : undefined,
    margin:
      seesCost && wants("margin")
        ? inCompanyCurrency(revenue - cost, [costNote, revenueNote])
        : undefined,
    byProject: wants("byProject")
      ? {
          kind: "records",
          columns: [
            textColumn("name", t("fields.name.label")),
            textColumn("customer", t("fields.partnerId.label")),
            statusColumn("status", t("fields.status.label")),
            numberColumn("openTasks", t("response.tasksOpen")),
            numberColumn("overdueTasks", t("figures.overdueTasks")),
            numberColumn("hours", t("response.hoursLogged")),
            moneyIn("currency", "toInvoice", t("response.toInvoiceAmount")),
            moneyIn("currency", "invoiced", t("figures.invoicedHoursAmount")),
            hiddenColumn("currency"),
            ...(seesCost
              ? [
                  moneyIn("companyCurrency", "revenue", t("response.revenue")),
                  moneyIn("companyCurrency", "cost", t("response.cost")),
                  moneyIn("companyCurrency", "margin", t("response.margin")),
                  hiddenColumn("companyCurrency"),
                  numberColumn("unknownHours", t("response.costUnknownHours")),
                ]
              : []),
          ],
          rows: rows.slice(0, TABLE_LIMIT).map((row) => {
            const now = figuresFor(asOfNow, row.id);
            const flowing = figuresFor(period, row.id);
            const task = tasks.find(({ projectId }) => projectId === row.id);
            const earnedHere = revenues.get(row.id)?.revenue ?? 0;
            return {
              key: row.id,
              cells: {
                name: row.name,
                customer: row.customer,
                status: row.overdue ? t("enums.inbox.overdue") : t(row.status),
                openTasks: task?.open ?? 0,
                overdueTasks: task?.overdue ?? 0,
                hours: flowing.hoursLogged,
                toInvoice: now.toInvoiceAmount,
                invoiced: flowing.invoicedAmount,
                currency: row.currency,
                ...(seesCost
                  ? {
                      revenue: earnedHere,
                      cost: flowing.costAmount,
                      margin: money(earnedHere - flowing.costAmount),
                      unknownHours: flowing.costUnknownHours,
                      companyCurrency: currency,
                    }
                  : {}),
              },
              tone: row.overdue ? ("warning" as const) : ("quiet" as const),
              link: {
                tool: "projects-project",
                label: t("tags.project"),
                urlPathParams: { projectId: row.id },
              },
            };
          }),
          filteredTotal: rows.length,
          nextCursor: null,
          link,
          note: seesCost ? costNote : undefined,
          ...context(flow),
        }
      : undefined,
  };
}

function moneyIn(
  currencyColumn: string,
  id: string,
  label: string,
): SenseColumn {
  return { id, type: "number", nullable: true, label, currencyColumn };
}

function hiddenColumn(id: string): SenseColumn {
  return { id, type: "text", nullable: true };
}

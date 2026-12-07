import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";

import type { EndpointMeta } from "../core/definition/endpoints-meta";
import { searchField, searchItems } from "../core/utils/in-memory-search";
import type { JwtPayloadType } from "../identity/auth/types";
import { UserPermissionRole } from "../identity/roles/enum";
import type { AdminStartView, AdminTask } from "./admin-task-types";
import { adminTaskRegistrations, adminTaskViews } from "./category";
import type { HelpT } from "./i18n";

interface BoundTask {
  tool: EndpointMeta;
  task: AdminTask;
  terms: string[];
}

function normalizeQuery(value: string): string {
  return value.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu, " ");
}

/** The tool pool is already filtered by platform, grants and discoverability. */
function bindAdminTasks(tools: readonly EndpointMeta[], t: HelpT): BoundTask[] {
  const aliases = new Map(
    tools.flatMap((tool) =>
      [tool.toolName, ...tool.aliases].map((alias) => [alias, tool] as const),
    ),
  );
  return Object.keys(adminTaskRegistrations).flatMap((key) => {
    if (!isTaskKey(key)) {
      return [];
    }
    const registration = adminTaskRegistrations[key];
    const tool = aliases.get(registration.alias);
    if (
      !tool ||
      tool.method !==
        ("method" in registration ? registration.method : "GET") ||
      tool.path.some((segment) => segment.startsWith("["))
    ) {
      return [];
    }
    const description =
      key === "recordBill" ||
      key === "topCustomers" ||
      key === "refundPayment" ||
      key === "refundTill" ||
      key === "takePayment"
        ? t(`taskHome.jobs.${key}.description`)
        : undefined;
    return [
      {
        tool,
        task: {
          key,
          alias: registration.alias,
          title: t(`taskHome.jobs.${key}.title`),
          description,
          scope: registration.scope,
          preset: "preset" in registration ? registration.preset : undefined,
        },
        terms: t(`taskHome.jobs.${key}.terms`).split(",").map(normalizeQuery),
      },
    ];
  });
}

function isTaskKey(key: string): key is keyof typeof adminTaskRegistrations {
  return Object.hasOwn(adminTaskRegistrations, key);
}

export function buildAdminHomeTasks(
  tools: readonly EndpointMeta[],
  t: HelpT,
  user: JwtPayloadType,
  companyRole?: typeof CompanyMemberRoleValue,
): Record<AdminStartView, AdminTask[]> {
  const platformAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const companyView =
    companyRole && companyRole !== CompanyMemberRole.VIEWER
      ? companyRole === CompanyMemberRole.MEMBER
        ? "support"
        : "accountant"
      : undefined;
  if (user.isPublic || (!platformAdmin && !companyView)) {
    return { all: [], accountant: [], ceo: [], support: [] };
  }

  const bound = new Map(
    bindAdminTasks(tools, t)
      .filter(({ task }) => platformAdmin || task.scope === "company")
      .map(({ task }) => [task.key, task]),
  );
  const view = (name: AdminStartView): AdminTask[] =>
    platformAdmin || name === companyView
      ? adminTaskViews[name].flatMap((key) => bound.get(key) ?? [])
      : [];
  return {
    all: view("all"),
    accountant: view("accountant"),
    ceo: view("ceo"),
    support: view("support"),
  };
}

export function rankAdminTaskSearch(
  candidates: EndpointMeta[],
  directoryMatches: EndpointMeta[],
  query: string,
  t: HelpT,
): { tools: EndpointMeta[]; matches: Record<string, AdminTask> } {
  const normalized = normalizeQuery(query);
  const exactLookup = (tool: EndpointMeta): boolean =>
    [tool.toolName, ...tool.aliases].some(
      (name) => name.toLowerCase() === normalized,
    );
  const exactTask = ({ task, terms }: BoundTask): boolean =>
    terms.includes(normalized) || normalizeQuery(task.title) === normalized;
  const jobs = searchItems(bindAdminTasks(candidates, t), {
    query: normalized,
    requireAllTerms: true,
    fields: [
      searchField(({ task }) => normalizeQuery(task.title), 1),
      searchField(({ terms }) => terms, 0.8),
    ],
  }).toSorted(
    (left, right) => Number(exactTask(right)) - Number(exactTask(left)),
  );
  const exact = directoryMatches.filter(exactLookup);
  const byTool = new Map(exact.map((tool) => [tool.toolName, tool]));
  const matches: Record<string, AdminTask> = {};
  for (const { tool, task } of jobs) {
    if (!byTool.has(tool.toolName)) {
      byTool.set(tool.toolName, tool);
      matches[tool.toolName] = task;
    }
  }
  for (const tool of directoryMatches) {
    byTool.set(tool.toolName, tool);
  }
  return { tools: [...byTool.values()], matches };
}

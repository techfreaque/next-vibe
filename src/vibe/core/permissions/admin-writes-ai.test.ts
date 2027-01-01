/**
 * Every write that only an admin may do is closed to AI tools, unless it is on
 * the list below with its reason. A model reads text from outsiders (tickets,
 * mails, pages) and can be talked into a call, and a run nobody watches skips
 * the confirmation question. Web, CLI and MCP stay open.
 *
 * A new admin write fails here until it gets `UserRole.AI_TOOL_OFF` or a reason.
 */
import { beforeAll, describe, expect, it } from "bun:test";

import { getEndpoint } from "@/generated/endpoints/endpoint";
import { getEndpoint as getDevEndpoint } from "@/generated/endpoints/endpoint-dev";
import { endpointsMeta } from "@/generated/endpoints/meta/en";

import {
  filterPlatformMarkers,
  filterUserPermissionRoles,
  PlatformMarker,
  UserPermissionRole,
} from "../../identity/roles/enum";
import { Platform } from "../../platforms/platforms";
import type { CreateApiEndpointAny } from "../definition/endpoint-base";
import { Methods } from "../definition/enums";
import { permissionsRegistry } from "./registry";

/** Parts of the catalog that are open as a whole. */
const OPEN_AREAS: readonly {
  path: RegExp;
  why: string;
  developmentOnly?: true;
}[] = [
  { path: /\/data-sources\//, why: "reads figures for a chart" },
  {
    path: /^analytics\/(evaluators|indicators|transformers)\//,
    why: "calculates with the numbers it is given",
  },
  {
    path: /^(browser|desktop)\//,
    why: "steers the computer of the admin who runs it",
    developmentOnly: true,
  },
];

/** `METHOD path` of each admin write an AI may call, and why. */
const OPEN_TO_AI: Readonly<Record<string, string>> = {
  // Reads, sent as POST
  "POST vibe/agent/ai-providers/usage": "reads quotas",
  "POST vibe/database/health": "reads the state of the database",
  "POST vibe/tooling/ops": "reads open tasks and errors",
  "POST messenger/preview/render": "renders a mail and sends nothing",

  // Fetch from a fixed source, the caller chooses nothing that is stored
  "POST chart-of-accounts/exchange-rates/sync-ecb": "loads official rates",
  "POST finance/ingest": "reads sales and balances at the providers",
  "POST messenger/providers/email/imap-client/sync": "fetches new mail",
  "POST status/probe": "checks the own website once",
  "POST vibe/agent/models/model-catalog-scan": "reads public model lists",

  // Sorting that is easy to take back and that no outsider sees
  "PATCH social/x/replies/[replyId]": "marks a reply as done",
  "POST leads/create": "adds a contact, sends nothing",
  "POST leads/growth/links": "builds a link with campaign tags",
  "POST leads/outreach/contact": "keeps a contact, sends nothing",
  "POST leads/outreach/import": "reads a sent log into contacts",
  "POST messenger/inbox/link-customer": "sorts a conversation",
  "POST messenger/inbox/mark-read": "sorts the inbox",
  "POST messenger/inbox/move": "sorts the inbox",
  "POST messenger/system-mailbox/mark-seen": "sorts the inbox",
  "POST messenger/system-mailbox/reply-draft":
    "saves a draft, a person sends it",
  "POST vibe/agent/chat/threads/[threadId]/messages/[messageId]/restore":
    "brings a deleted message back",
  "POST vibe/agent/cortex/embeddings/backfill": "fills the search index",
  "POST vibe/agent/cortex/embeddings/clean-up":
    "removes search rows whose file is gone",
  "POST vibe/agent/skills/favorites/coding-agent": "saves an own favorite",

  // What agents work with
  "POST vibe/execute-tool/complete": "an agent reports its own task",
  "POST vibe/tasks/watchdog/cancel": "stops a run",
  "POST vibe/tasks/watchdog/sweep": "stops runs that hang",
  "POST vibe/tasks/cron/tasks":
    "plans reminders and runs, only of tools an AI may call (ai-target.ts)",
  "PUT vibe/tasks/cron/[id]": "same limit as planning",
  "DELETE vibe/tasks/cron/[id]": "same limit as planning",
  "POST vibe/agent/cortex/exec":
    "the shell on machines the admin connected is what the tool is for",
  "POST ssh/connections/[id]/mounts/create":
    "names a folder the shell reaches anyway",
  "PATCH ssh/connections/[id]/mounts/[mountId]": "renames such a shortcut",
  "DELETE ssh/connections/[id]/mounts/[mountId]": "removes such a shortcut",
};

const isAdminWrite = (
  endpoint: Pick<CreateApiEndpointAny, "method" | "allowedRoles">,
): boolean => {
  const roles = filterUserPermissionRoles(endpoint.allowedRoles);
  return (
    endpoint.method !== Methods.GET &&
    roles.includes(UserPermissionRole.ADMIN) &&
    !roles.includes(UserPermissionRole.CUSTOMER) &&
    !roles.includes(UserPermissionRole.PUBLIC)
  );
};

const isOpenToAi = (endpoint: CreateApiEndpointAny): boolean =>
  permissionsRegistry.checkPlatformAccess(endpoint.allowedRoles, Platform.AI)
    .allowed;

/** The definitions themselves: the generated list can be older than they are. */
const writes = new Map<string, CreateApiEndpointAny>();
const unreadable: string[] = [];

describe("admin writes and AI tools", () => {
  beforeAll(async () => {
    for (const { toolName, method } of endpointsMeta) {
      if (method === Methods.GET) {
        continue;
      }
      const endpoint =
        (await getEndpoint(toolName)) ?? (await getDevEndpoint(toolName));
      if (!endpoint) {
        unreadable.push(toolName);
      } else if (isAdminWrite(endpoint)) {
        writes.set(`${endpoint.method} ${endpoint.path.join("/")}`, endpoint);
      }
    }
  }, 60_000);

  it("reads every write endpoint", () => {
    expect(unreadable).toEqual([]);
    expect(writes.size).toBeGreaterThan(200);
  });

  it("are closed to AI unless a reason is given", () => {
    const open = [...writes]
      .filter(
        ([name, endpoint]) =>
          isOpenToAi(endpoint) &&
          !Object.hasOwn(OPEN_TO_AI, name) &&
          !OPEN_AREAS.some((area) => area.path.test(endpoint.path.join("/"))),
      )
      .map(([name]) => name);
    expect(open).toEqual([]);
  });

  it("have no reason left over", () => {
    const stale = Object.keys(OPEN_TO_AI).filter((name) => {
      const endpoint = writes.get(name);
      return !endpoint || !isOpenToAi(endpoint);
    });
    expect(stale).toEqual([]);
  });

  it("that steer a computer never run in production", () => {
    for (const area of OPEN_AREAS.filter((entry) => entry.developmentOnly)) {
      const inArea = [...writes.values()].filter((endpoint) =>
        area.path.test(endpoint.path.join("/")),
      );
      expect(inArea.length).toBeGreaterThan(0);
      for (const endpoint of inArea) {
        expect(
          filterPlatformMarkers(endpoint.allowedRoles),
          endpoint.path.join("/"),
        ).toContain(PlatformMarker.PRODUCTION_OFF);
      }
    }
  });
});

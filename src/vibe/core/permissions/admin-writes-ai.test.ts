/**
 * Every write that only an admin may do is in one of three states for an AI:
 *
 * - asks first: `UserRole.AI_ASKS_FIRST`. A person says yes in the chat, and
 *   where nobody can answer the call is refused. The state of a normal write.
 * - closed: `UserRole.AI_TOOL_OFF`, and its area is named in CLOSED_AREAS.
 * - free: no marker, and the list OPEN_TO_AI gives the reason.
 *
 * A model reads text from outsiders (tickets, mails, pages) and can be talked
 * into a call. Web, CLI and MCP stay open. A new admin write without a marker
 * or a reason fails here.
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
import { generateInputSchema } from "../../platforms/ai/tool-input-schema";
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
  "POST leads/growth/links": "builds a link with campaign tags",
  "POST messenger/inbox/link-customer": "sorts a conversation",
  "POST messenger/inbox/mark-read": "sorts the inbox",
  "POST messenger/inbox/move": "sorts the inbox",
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

/** What stays with a person even after a yes, and why. */
const CLOSED_AREAS: readonly { path: RegExp; why: string }[] = [
  { path: /^payment\/(refund$|risk\/)/, why: "refunds and payment risk" },
  {
    path: /^(referral\/(admin\/(code|page|payouts)|earnings)|subscription\/admin\/referrals)/,
    why: "moves money to somebody",
  },
  {
    path: /^(credits\/(?!data-sources\/|public-cap\/)|subscription\/yearly-credits)/,
    why: "credit limits and grants",
  },
  { path: /^api-keys\/unlock\//, why: "decides ID checks" },
  {
    path: /^(users\/(create|user\/\[id\]\/roles)$|PUT users\/user)/,
    why: "accounts, roles and bans",
  },
  {
    path: /^vibe\/agent\/(chat\/moderation|skills\/moderation|text-to-speech\/voices\/\[id\]\/block)/,
    why: "moderation",
  },
  {
    path: /^(vibe\/agent\/(ai-providers|models\/access|usage-policy)|messenger\/accounts\/|social\/x\/connect$|vibe\/remote-connection\/)/,
    why: "keys, sign-ins, AI providers and their limits",
  },
  {
    path: /^(vibe\/env\/|vibe\/core\/installation-modules|vibe\/tasks\/watchdog\/budget-caps|vibe\/tooling\/infra\/|ssh\/)/,
    why: "server settings, infrastructure and system users",
  },
  {
    path: /^vibe\/execute-tool\/approval-rules$/,
    why: "says which tools ask",
  },
  {
    path: /^(finance\/bank-connections\/privacy|vibe\/agent\/media-studio\/owner-files)$/,
    why: "decides who sees private data",
  },
  {
    path: /^vibe\/(dataflow\/(graphs$|graphs\/\[id\]\/(backtest|edit|promote|trigger)|run-config)|tasks\/pulse\/execute|agent\/ai-stream\/run\/scheduling)/,
    why: "starts other tools past their question",
  },
];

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

type AiState = "free" | "asks" | "closed";

const stateOf = ({ allowedRoles }: CreateApiEndpointAny): AiState =>
  !permissionsRegistry.checkPlatformAccess(allowedRoles, Platform.AI).allowed
    ? "closed"
    : allowedRoles.includes(PlatformMarker.AI_ASKS_FIRST)
      ? "asks"
      : "free";

const isInClosedArea = (name: string, { path }: CreateApiEndpointAny): boolean =>
  CLOSED_AREAS.some(
    (area) => area.path.test(path.join("/")) || area.path.test(name),
  );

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

  it("ask first unless a reason is given", () => {
    const open = [...writes]
      .filter(
        ([name, endpoint]) =>
          stateOf(endpoint) === "free" &&
          !Object.hasOwn(OPEN_TO_AI, name) &&
          !OPEN_AREAS.some((area) => area.path.test(endpoint.path.join("/"))),
      )
      .map(([name]) => name);
    expect(open).toEqual([]);
  });

  it("are closed exactly in the named areas and on the command line", () => {
    const wrong = [...writes]
      .filter(([name, endpoint]) => {
        const isCommand = endpoint.allowedRoles.includes(PlatformMarker.WEB_OFF);
        const isClosed = stateOf(endpoint) === "closed";
        return isInClosedArea(name, endpoint)
          ? !isClosed && !Object.hasOwn(OPEN_TO_AI, name)
          : isClosed && !isCommand;
      })
      .map(([name, endpoint]) => `${name}: ${stateOf(endpoint)}`);
    expect(wrong).toEqual([]);
  });

  it("carry one marker at most", () => {
    const both = [...writes]
      .filter(
        ([, { allowedRoles }]) =>
          allowedRoles.includes(PlatformMarker.AI_ASKS_FIRST) &&
          allowedRoles.includes(PlatformMarker.AI_TOOL_OFF),
      )
      .map(([name]) => name);
    expect(both).toEqual([]);
  });

  it("never let an AI set the reward of a ticket", () => {
    const update = writes.get("PATCH contact/tickets/admin/[ticketId]");
    if (!update) {
      expect.unreachable("no such endpoint");
    }
    const { shape } = generateInputSchema(update, [UserPermissionRole.ADMIN]);
    expect(Object.keys(shape).toSorted()).toEqual([
      "assignedToUserId",
      "category",
      "feedbackSummary",
      "priority",
      "status",
      "ticketId",
    ]);
  });

  it("have no reason left over", () => {
    const stale = Object.keys(OPEN_TO_AI).filter((name) => {
      const endpoint = writes.get(name);
      return !endpoint || stateOf(endpoint) !== "free";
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

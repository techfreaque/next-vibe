import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { ChatMessage } from "../../../db";
import { toolCallForReaders, wireToolCallForReaders } from "./tool-calls-for-readers";
import {
  redactMessageForViewer,
  stripPrivateMetadataFromWire,
  stripProviderNamesFromWire,
} from "./usage-visibility";

const ownerId = "00000000-0000-4000-8000-000000000001";
const account = {
  id: ownerId,
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false as const,
  roles: [UserPermissionRole.CUSTOMER],
};
const admin = { ...account, roles: [UserPermissionRole.ADMIN] };
const guest = {
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: true as const,
  roles: [UserPermissionRole.PUBLIC],
};
const thread = { rootFolderId: DefaultFolderId.PRIVATE, userId: ownerId };
const metadata = {
  streamError: {
    key: "errorTypes.content_refused",
    status: 422,
    refusal: {
      code: "403",
      message: "OpenRouter prohibited the request",
      providerRoute: {
        model: "claude-sonnet-5.5",
        apiProvider: "openrouter",
        providerModel: "anthropic/claude-sonnet",
      },
    },
  },
  answerRun: { runId: "run-1", apiProvider: "openrouter" },
  usageMeter: { run: { evidence: { providerModel: "anthropic/claude" } } },
  turnTiming: {
    steps: [
      {
        attempts: [
          {
            apiProvider: "openrouter",
            providerModel: "anthropic/claude-sonnet",
            servingHost: "bedrock",
            sentAtMs: 1,
          },
        ],
      },
    ],
  },
};
const stored = { id: "m1", authorId: ownerId, metadata };
const NAMES = /openrouter|anthropic\/|bedrock/i;

function read(user: Parameters<typeof redactMessageForViewer>[2]): string {
  return JSON.stringify(
    redactMessageForViewer(
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the projection reads these fields only
      stored as never as ChatMessage,
      thread,
      user,
      toolCallForReaders,
    ),
  );
}

describe("provider names in stored messages", () => {
  it("reach an admin only", () => {
    expect(read(account)).not.toMatch(NAMES);
    expect(read(guest)).not.toMatch(NAMES);
    expect(read(account)).toContain('"code":"403"');
    expect(read(account)).toContain('"sentAtMs":1');
    expect(read(admin)).toMatch(NAMES);
    expect(JSON.stringify(stored)).toMatch(NAMES);
  });

  it("stay off the live channels", () => {
    for (const strip of [
      stripProviderNamesFromWire,
      (data: Parameters<typeof stripPrivateMetadataFromWire>[0]) =>
        stripPrivateMetadataFromWire(data, wireToolCallForReaders),
    ]) {
      const wire = JSON.stringify(strip({ messages: [stored] }));
      expect(wire).not.toMatch(NAMES);
      expect(wire).toContain('"sentAtMs":1');
    }
  });
});

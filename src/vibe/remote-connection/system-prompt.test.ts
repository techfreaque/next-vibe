/** A run without tools reads no tool name: DeepSeek and Kimi wrote the call as text (2026-12-30). */

import { describe, expect, it } from "bun:test";

import type {
  SystemPromptFragment,
  SystemPromptServerParams,
} from "../agent/ai-stream/system-prompt/types";
import { desktopFragment } from "../agent/tools/desktop/system-prompt";
import { DefaultFolderId, rootlessToolExecutionContext } from "../core/execution-context";
import { defaultLocale } from "../core/i18n/core/config";
import { UserPermissionRole } from "../identity/roles/enum";
import { createEndpointLogger } from "../logger/server";
import {
  remoteInstancesFragment,
  sshConnectionsFragment,
  systemContextFragment,
} from "./system-prompt";

function adminParams(
  overrides: Partial<SystemPromptServerParams>,
): SystemPromptServerParams {
  return {
    toolExecutionContext: rootlessToolExecutionContext(),
    user: {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.ADMIN],
    },
    logger: createEndpointLogger(false, defaultLocale),
    locale: defaultLocale,
    rootFolderId: DefaultFolderId.BACKGROUND,
    subFolderId: null,
    skillId: null,
    isIncognito: false,
    isExposedFolder: false,
    headless: true,
    suppressSelfIdentity: false,
    relayCallerInstanceId: null,
    subAgentDepth: 1,
    callMode: false,
    extraInstructions: "",
    memoryLimit: null,
    threadId: null,
    threadlessPreview: false,
    incognitoThreadTitle: null,
    incognitoThreadDescription: null,
    remoteInstancesContext: {
      remoteConnections: [{ instanceId: "peer" }],
      instanceId: "atlas",
      knownInstanceIds: ["peer"],
      isAdmin: true,
      appName: "Example",
      appUrl: "https://example.com",
      isLocalMode: false,
      isDev: true,
      totalModelCount: 1,
      sshConnectionCount: 1,
    },
    ...overrides,
  };
}

const fragments: SystemPromptFragment[] = [
  desktopFragment,
  remoteInstancesFragment,
  sshConnectionsFragment,
  systemContextFragment,
];

async function render(params: SystemPromptServerParams): Promise<string> {
  const parts = await Promise.all(fragments.map(({ build }) => build(params)));
  return parts.filter(Boolean).join("\n\n");
}

describe("admin prompt sections and the tools of the run", () => {
  it("names no tool when the run has none", async () => {
    const prompt = await render(adminParams({ toolsDisabled: true }));
    expect(prompt).toContain("## System Context");
    expect(prompt).not.toMatch(
      /desktop_|tool-help|execute-tool|cortex-|Desktop Control|cron dashboard|Task routing/,
    );
  });

  it("keeps every section for an admin with tools", async () => {
    const prompt = await render(adminParams({}));
    expect(prompt).toContain("## Desktop Control");
    expect(prompt).toContain('tool-help(instanceId="peer")');
    expect(prompt).toContain('cortex-exec(path="/ssh/<machine>"');
    expect(prompt).toContain('cortex-read(path="/ssh/<machine>/etc/hosts")');
    expect(prompt).toContain("Task routing");
  });
});

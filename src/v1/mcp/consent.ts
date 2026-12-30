/**
 * What the person is asked before something happens on their computer or
 * costs more than they allowed. The question goes to the person through the
 * client (MCP elicitation), never to the model.
 */

import type { Server } from "@modelcontextprotocol/sdk/server/index.js";

import { settings } from "./constants";

/** Null: the client cannot ask its person anything. */
async function ask(server: Server, message: string): Promise<boolean | null> {
  if (!server.getClientCapabilities()?.elicitation) {
    return null;
  }
  try {
    const answer = await server.elicitInput({
      mode: "form",
      message,
      requestedSchema: { type: "object", properties: {} },
    });
    return answer.action === "accept";
  } catch {
    return null;
  }
}

const GROUP_QUESTIONS: Record<string, string> = {
  browser:
    "Allow this assistant to control a Chrome browser on your computer until you restart the MCP server? It can open pages, click, type, run scripts and see everything in the tabs it opens, with the logins saved in that browser profile.",
  desktop:
    "Allow this assistant to control your computer until you restart the MCP server? It can see your whole screen, move the mouse, click and type in any window. What it sees goes to your AI provider.",
};

export class Consent {
  private readonly granted = new Set<string>();

  constructor(private readonly server: Server) {}

  /** The refusal for the model, or null when the group may run. */
  async refuseGroup(group: string): Promise<string | null> {
    if (this.granted.has(group) || settings.allowed().includes(group)) {
      return null;
    }
    const yes = await ask(
      this.server,
      GROUP_QUESTIONS[group] ??
        `Allow the ${group} tools until you restart the MCP server?`,
    );
    if (yes) {
      this.granted.add(group);
      return null;
    }
    return yes === false
      ? `The person did not allow the ${group} tools. Do not try again unless they ask for it.`
      : `The ${group} tools are off. This client cannot ask the person for permission, so they switch the tools on themselves: UNBOTTLED_MCP_ALLOW=${group} in the env block of this MCP server, then a restart. Tell them so.`;
  }

  /** True, false, or null when only the model can pass the question on. */
  acceptPrice(tool: string, credits: number): Promise<boolean | null> {
    return ask(
      this.server,
      `${tool} costs up to ${String(credits)} credits of your unbottled.ai balance. Run it?`,
    );
  }
}

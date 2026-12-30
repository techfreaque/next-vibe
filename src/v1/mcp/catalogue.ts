/** One list over the bundled tools and those of the service. */

import { AI_RUN_ALIAS } from "next-vibe/agent/ai-stream/run/constants";
import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";

import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import { settings } from "./constants";
import {
  listLocalTools,
  type LocalTool,
  textAnswer,
  type ToolAnswer,
} from "./local-tools";
import { listRemoteTools, type RemoteTool } from "./remote-tools";

type Found =
  | { kind: "local"; tool: LocalTool }
  | { kind: "remote"; tool: RemoteTool }
  | { kind: "none"; message: string };

const localAliases = new Map<string, string>(
  Object.entries(pathToAliasMap).map(([alias, name]) => [plain(alias), name]),
);

/** Models write generate-image and generate_image alike. */
function plain(name: string): string {
  return name.trim().toLowerCase().replaceAll("_", "-");
}

function firstSentence(text: string): string {
  return (
    /^[\s\S]*?(?<!e\.g)[.!?](?=\s|$)/.exec(text)?.[0].replaceAll(/\s+/g, " ") ??
    text
  );
}

function unreachable(): string {
  return `${settings.serviceUrl()} does not answer right now, so the media tools and ${AI_RUN_ALIAS} are missing here.`;
}

function section(
  title: string,
  tools: readonly { name: string; description?: string }[],
): string[] {
  return tools.length > 0
    ? [
        title,
        ...tools.map(
          ({ name, description }) =>
            `- ${name}: ${firstSentence(description ?? "")}`,
        ),
        "",
      ]
    : [];
}

function matches(
  words: readonly string[],
  tool: { name: string; description?: string },
): boolean {
  const text = `${plain(tool.name)} ${tool.description ?? ""}`.toLowerCase();
  return words.every((word) => text.includes(word));
}

export async function listTools(query: string | undefined): Promise<string> {
  const [local, remote] = await Promise.all([
    listLocalTools(),
    listRemoteTools(),
  ]);
  const words = plain(query ?? "")
    .split(/[\s-]+/)
    .filter(Boolean);
  const keep = <T extends { name: string; description?: string }>(
    tools: readonly T[],
  ): T[] => tools.filter((tool) => matches(words, tool));
  const lines = [
    ...section(
      `At ${settings.serviceUrl()}, paid with the person's API key:`,
      keep(remote ?? []),
    ),
    ...section("On this computer, free:", keep(local)),
  ];
  if (lines.length === 0 && remote) {
    return `No tool matches "${query ?? ""}". Call ${TOOL_HELP_ALIAS} without a query for the whole list.`;
  }
  return [
    ...lines,
    ...(remote ? [] : [unreachable(), ""]),
    `Next: ${TOOL_HELP_ALIAS} with toolName for the input fields, then ${EXECUTE_TOOL_ALIAS}.`,
  ].join("\n");
}

export async function findTool(name: string): Promise<Found> {
  const wanted = plain(name);
  const localName = localAliases.get(wanted);
  if (localName) {
    const tool = (await listLocalTools()).find(
      (entry) => entry.name === localName,
    );
    if (tool) {
      return { kind: "local", tool };
    }
  }
  const remote = await listRemoteTools();
  const tool = remote?.find((entry) => plain(entry.name) === wanted);
  return tool
    ? { kind: "remote", tool }
    : {
        kind: "none",
        message: remote
          ? `There is no tool "${name}". Call ${TOOL_HELP_ALIAS} for the list.`
          : `There is no tool "${name}" on this computer. ${unreachable()}`,
      };
}

export async function describeTool(name: string): Promise<ToolAnswer> {
  const found = await findTool(name);
  if (found.kind === "none") {
    return textAnswer(false, found.message);
  }
  const [schema, where] =
    found.kind === "remote"
      ? [
          found.tool.input_schema,
          found.tool.name === AI_RUN_ALIAS
            ? "Paid with the person's API key. The price depends on the answer and is reported with it."
            : `Paid tools need the person's API key. Above ${String(settings.askAboveCredits())} credits the person is asked first. Media fields take a URL or the absolute path of a file on this computer.`,
        ]
      : [found.tool.inputSchema, "Runs on this computer, free."];
  return textAnswer(
    true,
    [
      `${found.tool.name}: ${found.tool.description ?? ""}`,
      where,
      `Input schema: ${JSON.stringify(schema)}`,
    ].join("\n"),
  );
}

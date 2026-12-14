import { createHash } from "node:crypto";

import { z } from "zod";

const builtinName = z.enum([
  "bash",
  "browser_subagent",
  "call_mcp_tool",
  "discover_tools",
  "find_by_name",
  "grep_search",
  "list_mcp_tools",
  "mcp",
  "mcp_list_tools",
  "mcp_tool_discovery",
  "mcp_tool_lookup",
  "mcp_tool_search",
  "read_file",
  "read_mcp_resource",
  "run_command",
  "shell",
  "terminal",
  "terminal_command",
  "tool_search",
  "toolsearch",
  "write_file",
]);
const gatewayNameShape = z.enum([
  "mcp-underscore",
  "mcp-double-underscore",
  "bare-underscore",
  "bare-double-underscore",
  "mcp-dotted",
]);
const gatewayToolName = z.enum([
  "execute-tool",
  "execute_tool",
  "cortex-mkdir",
  "cortex_mkdir",
]);

export const acpToolSignatureSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("absent") }),
  z.strictObject({ kind: z.literal("builtin"), name: builtinName }),
  z.strictObject({
    kind: z.literal("gateway"),
    shape: gatewayNameShape,
    tool: gatewayToolName,
  }),
  z.strictObject({
    kind: z.literal("unrecognized"),
    fingerprint: z.string().regex(/^[0-9a-f]{12}$/),
  }),
]);

const acpMcpTargetFields = z.object({
  ServerName: z.string().optional(),
  ToolName: z.string().optional(),
  serverName: z.string().optional(),
  server_name: z.string().optional(),
  server: z.string().optional(),
  mcpServerName: z.string().optional(),
  mcp_server_name: z.string().optional(),
  toolName: z.string().optional(),
  tool_name: z.string().optional(),
  tool: z.string().optional(),
  name: z.string().optional(),
});

const acpField = z.enum([
  "Arguments",
  "ServerName",
  "ToolName",
  "_meta",
  "antigravity",
  "args",
  "arguments",
  "content",
  "input",
  "kind",
  "locations",
  "mcp",
  "mcpServerName",
  "mcp_server_name",
  "name",
  "rawInput",
  "rawOutput",
  "server",
  "serverName",
  "server_name",
  "sessionUpdate",
  "status",
  "target",
  "title",
  "tool",
  "toolCall",
  "toolCallId",
  "toolName",
  "tool_name",
]);
const acpKeys = z.strictObject({
  kind: z.enum(["absent", "object", "non-object"]),
  known: z.array(acpField),
  fingerprints: z.array(z.string().regex(/^[0-9a-f]{12}$/)),
});
const jsonRecord = z.record(z.string(), z.json());
export const acpToolShapeSchema = z.strictObject({
  fields: acpKeys,
  rawInput: acpKeys,
  meta: acpKeys,
  providerMeta: acpKeys,
});

export const acpMcpTargetSchema = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("absent") }),
  z.strictObject({
    kind: z.literal("registered"),
    tool: gatewayToolName,
    via: z.enum(["server-field", "qualified-name"]),
  }),
  z.strictObject({
    kind: z.literal("unrecognized"),
    fingerprint: z.string().regex(/^[0-9a-f]{12}$/),
  }),
]);

function fingerprint(name: string, gateway: string | undefined): string {
  return createHash("sha256")
    .update(gateway ? name.replaceAll(gateway, "<gateway>") : name)
    .digest("hex")
    .slice(0, 12);
}

function keys(
  value: z.infer<ReturnType<typeof z.json>> | undefined,
): z.infer<typeof acpKeys> {
  const record = jsonRecord.safeParse(value).data;
  const known: z.infer<typeof acpField>[] = [];
  const fingerprints: string[] = [];
  for (const key of Object.keys(record ?? {}).toSorted()) {
    const recognized = acpField.safeParse(key).data;
    if (recognized) {
      known.push(recognized);
    } else {
      fingerprints.push(fingerprint(key, undefined));
    }
  }
  return {
    kind: record ? "object" : value === undefined ? "absent" : "non-object",
    known,
    fingerprints,
  };
}

export function acpToolShape(
  params: z.infer<ReturnType<typeof z.json>> | undefined,
  location: "toolCall" | "update",
): z.infer<typeof acpToolShapeSchema> {
  const fields = jsonRecord.safeParse(params).data?.[location];
  const record = jsonRecord.safeParse(fields).data;
  const meta = record?.["_meta"];
  return {
    fields: keys(fields),
    rawInput: keys(record?.["rawInput"]),
    meta: keys(meta),
    providerMeta: keys(jsonRecord.safeParse(meta).data?.["antigravity"]),
  };
}

/** Diagnostic projection only. ACP permissions are decided by the runner. */
export function acpToolSignature(
  name: string | null | undefined,
  gateway: string | undefined,
): z.infer<typeof acpToolSignatureSchema> {
  if (!name) {
    return { kind: "absent" };
  }
  const known = builtinName.safeParse(name.toLowerCase());
  if (known.success) {
    return { kind: "builtin", name: known.data };
  }
  if (gateway) {
    const forms: Array<[z.infer<typeof gatewayNameShape>, string]> = [
      ["mcp-underscore", `mcp_${gateway}_`],
      ["mcp-double-underscore", `mcp__${gateway}__`],
      ["bare-underscore", `${gateway}_`],
      ["bare-double-underscore", `${gateway}__`],
      ["mcp-dotted", `mcp.${gateway}.`],
    ];
    for (const [shape, prefix] of forms) {
      if (name.startsWith(prefix)) {
        const tool = gatewayToolName.safeParse(name.slice(prefix.length));
        if (tool.success) {
          return { kind: "gateway", shape, tool: tool.data };
        }
      }
    }
  }
  return {
    kind: "unrecognized",
    fingerprint: fingerprint(name, gateway),
  };
}

export function acpMcpTarget(
  raw: z.infer<ReturnType<typeof z.json>> | undefined,
  gateway: string | undefined,
): z.infer<typeof acpMcpTargetSchema> {
  let parsed: z.infer<typeof acpMcpTargetFields> | undefined;
  try {
    parsed = acpMcpTargetFields.safeParse(
      typeof raw === "string" ? JSON.parse(raw) : raw,
    ).data;
  } catch {
    return { kind: "absent" };
  }
  const server =
    parsed?.ServerName ??
    parsed?.serverName ??
    parsed?.server_name ??
    parsed?.server ??
    parsed?.mcpServerName ??
    parsed?.mcp_server_name;
  const name =
    parsed?.ToolName ??
    parsed?.toolName ??
    parsed?.tool_name ??
    parsed?.tool ??
    parsed?.name;
  if (!server && !name) {
    return { kind: "absent" };
  }
  const tool = gatewayToolName.safeParse(name);
  if (gateway && server === gateway && tool.success) {
    return { kind: "registered", tool: tool.data, via: "server-field" };
  }
  const qualified = acpToolSignature(name, gateway);
  if (!server && qualified.kind === "gateway") {
    return { kind: "registered", tool: qualified.tool, via: "qualified-name" };
  }
  return {
    kind: "unrecognized",
    fingerprint: fingerprint(JSON.stringify([server, name]), gateway),
  };
}

import { realpathSync, statSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

import { z } from "zod";

import { nativeCwdSchema } from "../../../ai-stream/providers/native-agent/options/schema";
import {
  isPathWithinRoot,
  isSensitiveHostPath,
} from "../../../ai-stream/providers/native-agent/workspace";
import { jsonSchema } from "../codex/protocol";

export const acpToolIdentitySchema = z.object({
  toolCallId: z.string().min(1),
  name: z.string().nullish(),
  kind: z.string().optional(),
  rawInput: jsonSchema.optional(),
});
type AcpToolIdentity = z.infer<typeof acpToolIdentitySchema>;

const viewFileInput = z.strictObject({
  Path: z
    .string()
    .refine(
      (path) => path === path.trim() && nativeCwdSchema.safeParse(path).success,
    ),
  StartLine: z.number().int().optional(),
  EndLine: z.number().int().optional(),
});

const commandInput = z.strictObject({
  CommandLine: z.string().refine((command) => command.trim().length > 0),
  Cwd: z.string().optional(),
  WaitMsBeforeAsync: z.number().int().optional(),
  toolSummary: z.string().optional(),
});

const privateEntry =
  /^(?:\.git|\.aws|\.ssh|\.gnupg|\.claude|\.codex|\.gemini|\.netrc|\.npmrc|\.env(?:\..*)?|agents\.local\.md)$/i;

function workspaceFile(cwd: string, path: string): string | undefined {
  if (path.split(/[\\/]/).includes("..")) {
    return undefined;
  }
  try {
    const root = realpathSync(cwd);
    const file = resolve(root, path);
    if (
      !isPathWithinRoot(file, root) ||
      isSensitiveHostPath(file) ||
      relative(root, file)
        .split(sep)
        .some((entry) => privateEntry.test(entry)) ||
      realpathSync(file) !== file ||
      !statSync(file).isFile()
    ) {
      return undefined;
    }
    return file;
  } catch {
    return undefined;
  }
}

/** ACP's read kind with the provider's exact ViewFile arguments identifies a
 * local read even when the optional tool name is absent from the wire. */
export function canPermitAntigravityTool(params: {
  cwd: string;
  fullAccess: boolean;
  request: AcpToolIdentity;
  announced: AcpToolIdentity | undefined;
}): boolean {
  const { cwd, fullAccess, request, announced } = params;
  if (
    announced &&
    (announced.toolCallId !== request.toolCallId ||
      (request.kind !== undefined &&
        announced.kind !== undefined &&
        request.kind !== announced.kind) ||
      (request.name && announced.name && request.name !== announced.name))
  ) {
    return false;
  }
  const name = request.name || announced?.name;
  const kind = request.kind ?? announced?.kind;
  const input = request.rawInput ?? announced?.rawInput;
  // agy can omit the tool name from ACP updates. Its file operation kinds
  // cover single replacements, batched replacements and writes.
  if (
    fullAccess &&
    !name?.startsWith("mcp_") &&
    (kind === "read" || kind === "edit" || kind === "move" || kind === "delete")
  ) {
    return true;
  }
  if (
    kind === "read" &&
    (!name || name === "view_file" || name === "read_file")
  ) {
    const current = viewFileInput.safeParse(input);
    if (!current.success) {
      return false;
    }
    const target = workspaceFile(cwd, current.data.Path);
    if (announced?.rawInput !== undefined && request.rawInput !== undefined) {
      const earlier = viewFileInput.safeParse(announced.rawInput);
      return (
        !!target &&
        earlier.success &&
        workspaceFile(cwd, earlier.data.Path) === target
      );
    }
    return target !== undefined;
  }
  if (!fullAccess || kind !== "execute" || name !== "run_command") {
    return false;
  }
  const command = commandInput.safeParse(input);
  if (!command.success) {
    return false;
  }
  if (announced?.rawInput !== undefined && request.rawInput !== undefined) {
    const earlier = commandInput.safeParse(announced.rawInput);
    return (
      earlier.success &&
      earlier.data.CommandLine === command.data.CommandLine &&
      earlier.data.Cwd === command.data.Cwd
    );
  }
  return true;
}

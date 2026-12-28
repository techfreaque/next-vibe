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
export type AcpToolIdentity = z.infer<typeof acpToolIdentitySchema>;

const viewFileInput = z.strictObject({
  Path: z
    .string()
    .refine(
      (path) => path === path.trim() && nativeCwdSchema.safeParse(path).success,
    ),
  StartLine: z.number().int().optional(),
  EndLine: z.number().int().optional(),
});

const privateEntry =
  /^(?:\.git|\.aws|\.ssh|\.gnupg|\.claude|\.claude-accounts|\.codex|\.gemini|\.netrc|\.npmrc|\.env(?:\..*)?|agents\.local\.md)$/i;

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
export function canPermitAntigravityWorkspaceRead(params: {
  cwd: string;
  request: AcpToolIdentity;
  announced: AcpToolIdentity | undefined;
}): boolean {
  const { cwd, request, announced } = params;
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
  if (
    kind !== "read" ||
    (name && name !== "view_file" && name !== "read_file")
  ) {
    return false;
  }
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

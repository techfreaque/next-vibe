import { Platform } from "../../platforms/platforms";
import { getFullPath } from "../core-utils/path";
import { ErrorResponseTypes, type ResponseType } from "./response.schema";

interface ToolRefusalEvidence {
  targetTool: string;
  dispatch: "local-wait" | "non-local-dispatch" | "resolve-dispatch";
  caller: "guest" | "signed-in";
}

declare global {
  var __vibeToolRefusalEvidence:
    | WeakMap<WeakKey, ToolRefusalEvidence>
    | undefined;
}

const toolRefusalEvidence = (globalThis.__vibeToolRefusalEvidence ??=
  new WeakMap<WeakKey, ToolRefusalEvidence>());

/** Keep the execution stage private for HTTP errors and ambiguous AI failures. */
export function recordToolRefusal<T>(
  result: ResponseType<T>,
  context: {
    toolName: string;
    dispatch: ToolRefusalEvidence["dispatch"];
    isPublic: boolean;
    platform: Platform;
  },
): void {
  if (result.success || toolRefusalEvidence.has(result)) {
    return;
  }
  const { errorCode, errorKey } = result.errorType;
  const httpRefusal =
    context.platform === Platform.NEXT_API &&
    errorCode >= 400 &&
    errorCode < 600;
  const aiFailure =
    context.platform === Platform.AI &&
    (errorKey === ErrorResponseTypes.NOT_FOUND.errorKey ||
      (errorCode >= 500 && errorCode < 600));
  if (!httpRefusal && !aiFailure) {
    return;
  }

  const target = getFullPath(context.toolName.trim());
  toolRefusalEvidence.set(result, {
    targetTool: typeof target === "string" ? target : "[unrecognized]",
    dispatch: context.dispatch,
    caller: context.isPublic ? "guest" : "signed-in",
  });
}

export function getToolRefusalEvidence(
  result: WeakKey,
): ToolRefusalEvidence | undefined {
  return toolRefusalEvidence.get(result);
}

/** Preserve execution evidence when HTTP or the AI loop copies a result. */
export function copyToolRefusalEvidence(
  source: WeakKey,
  result: WeakKey,
): void {
  const evidence = toolRefusalEvidence.get(source);
  if (evidence) {
    toolRefusalEvidence.set(result, evidence);
  }
}

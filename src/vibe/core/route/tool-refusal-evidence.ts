import { Platform } from "../../platforms/platforms";
import { getFullPath } from "../core-utils/path";
import type { ErrorResponseType, ResponseType } from "./response.schema";
import { ErrorResponseTypes } from "./response.schema";

interface ToolNotFoundEvidence {
  targetTool: string;
  dispatch: "local-wait" | "non-local-dispatch";
  caller: "guest" | "signed-in";
}

const toolNotFoundEvidence = new WeakMap<
  ErrorResponseType,
  ToolNotFoundEvidence
>();

/** Keep the catalog target in the refusal log without putting it on the wire. */
export function recordToolNotFound<T>(
  result: ResponseType<T>,
  context: {
    toolName: string;
    dispatch: ToolNotFoundEvidence["dispatch"];
    isPublic: boolean;
    platform: Platform;
  },
): void {
  if (
    context.platform !== Platform.NEXT_API ||
    result.success ||
    result.errorType.errorKey !== ErrorResponseTypes.NOT_FOUND.errorKey ||
    toolNotFoundEvidence.has(result)
  ) {
    return;
  }

  const target = getFullPath(context.toolName.trim());
  toolNotFoundEvidence.set(result, {
    targetTool: typeof target === "string" ? target : "[unrecognized]",
    dispatch: context.dispatch,
    caller: context.isPublic ? "guest" : "signed-in",
  });
}

export function getToolNotFoundEvidence(
  result: ErrorResponseType,
): ToolNotFoundEvidence | undefined {
  return toolNotFoundEvidence.get(result);
}

"use client";

import type { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

import { mayStreamInRoot } from "../../../../../ai-stream/stream/guest-stream-roots";
import { useReadsByShareLink } from "../../../../hooks/context";

/** Whether reply, branch, retry and answer are offered in this chat. */
export function useMayContinue(
  user: JwtPayloadType,
  rootFolderId: DefaultFolderId | null | undefined,
  threadId: string,
): boolean {
  const onlyReads = useReadsByShareLink(threadId);
  return !onlyReads && mayStreamInRoot(user, rootFolderId);
}

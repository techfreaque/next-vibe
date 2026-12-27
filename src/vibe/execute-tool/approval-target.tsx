/**
 * Where a call that waits for approval will run.
 *
 * The chat knows it, the card of the tool does not: a card that shows the
 * state a change starts from has to ask the instance the change will reach.
 */

"use client";

import { createContext, useContext } from "react";

export interface ApprovalTarget {
  /** The instance the call names itself. */
  instanceId?: string | undefined;
  /** The chat it waits in, which can run on another instance as a whole. */
  threadId?: string | undefined;
}

const ApprovalTargetContext = createContext<ApprovalTarget>({});

export const ApprovalTargetProvider = ApprovalTargetContext.Provider;

export function useApprovalTarget(): ApprovalTarget {
  return useContext(ApprovalTargetContext);
}

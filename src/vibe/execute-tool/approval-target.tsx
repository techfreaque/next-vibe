/**
 * That a call waits for approval, and where it will run.
 *
 * The chat knows it, the card of the tool does not: a card that shows the
 * state a change starts from has to ask the instance the change will reach.
 */

"use client";

import { createContext, useContext, useLayoutEffect } from "react";

export interface ApprovalTarget {
  /** The person is being asked right now. */
  waiting: boolean;
  /** Keep approval disabled while required details are loading or unavailable. */
  block?: () => () => void;
  /** The instance the call names itself. */
  instanceId?: string | undefined;
  /** The chat it waits in, which can run on another instance as a whole. */
  threadId?: string | undefined;
}

const ApprovalTargetContext = createContext<ApprovalTarget>({ waiting: false });

export const ApprovalTargetProvider = ApprovalTargetContext.Provider;

export function useApprovalTarget(): ApprovalTarget {
  return useContext(ApprovalTargetContext);
}

export function useApprovalDetailsReady(ready: boolean): void {
  const { waiting, block } = useApprovalTarget();
  useLayoutEffect(() => {
    if (waiting && !ready) {
      return block?.();
    }
    return undefined;
  }, [waiting, ready, block]);
}

"use client";

import type { JSX, ReactNode, RefObject } from "react";
import { createContext, useContext } from "react";

/**
 * Lets a host page put the "create skill" call to action outside the skills
 * list widget (e.g. in the /skills page hero) while the widget keeps owning
 * the flow: signup prompt for guests, inline create form for members.
 *
 * The host passes a ref; the list widget fills it with its create handler and
 * hides its own create button while a host action is present.
 */
export type SkillCreateActionRef = RefObject<(() => void) | null>;

const SkillCreateActionContext = createContext<SkillCreateActionRef | null>(
  null,
);

export function SkillCreateActionProvider({
  actionRef,
  children,
}: {
  actionRef: SkillCreateActionRef;
  children: ReactNode;
}): JSX.Element {
  return (
    <SkillCreateActionContext.Provider value={actionRef}>
      {children}
    </SkillCreateActionContext.Provider>
  );
}

/** The host's action ref, or null when the widget owns its create button. */
export function useSkillCreateActionRef(): SkillCreateActionRef | null {
  return useContext(SkillCreateActionContext);
}

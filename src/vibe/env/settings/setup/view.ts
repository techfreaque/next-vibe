/**
 * Which part of /setup a request sees. Pure, so the redirect rules are testable.
 */

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { parseSetupStep, type SetupStep } from "next-vibe/identity/setup-state";

import type { SetupStatus } from "../setup-status";

export type SetupView =
  | { kind: "welcome" }
  | { kind: "ownPassword" }
  | { kind: "wizard"; step: SetupStep };

export function resolveSetupView({
  status,
  user,
  stepCookie,
  installerManaged = false,
}: {
  /** `firstRun`: nobody owns the installation yet. */
  status: Pick<
    SetupStatus,
    "pending" | "firstRun" | "alreadySetUp" | "complete"
  >;
  user: Pick<JwtPayloadType, "isPublic" | "roles">;
  stepCookie: string | null;
  installerManaged?: boolean;
}): SetupView | null {
  const isAdmin =
    !user.isPublic && user.roles.some((role) => role === UserRole.ADMIN);
  if (!status.pending) {
    // Setup just finished in this browser: the restart reloaded the page,
    // show the done screen once more. Everyone else goes home.
    return status.complete && isAdmin && stepCookie === "done"
      ? { kind: "wizard", step: "done" }
      : null;
  }
  if (status.firstRun) {
    return status.alreadySetUp
      ? { kind: "ownPassword" }
      : { kind: "wizard", step: "admin" };
  }
  if (!isAdmin) {
    return { kind: "welcome" };
  }
  const step = parseSetupStep(stepCookie);
  if (step === "admin" || step === "done") {
    return { kind: "wizard", step: installerManaged ? "modules" : "ai" };
  }
  return { kind: "wizard", step };
}

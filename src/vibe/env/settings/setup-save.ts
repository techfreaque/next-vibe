/** Restrict the setup marker to valid transitions of a first-run wizard. */
import { isDefaultAdminPassword } from "../../identity/default-admin-password";
import { type getSetupPhase, SETUP_STATE } from "../../identity/setup-state";

type SetupSave = "settings" | "continue" | "invalid";

/** The administrator's login has its own way in: `setup/repository.ts`. */
export function resolveSetupSave(
  phase: ReturnType<typeof getSetupPhase>,
  settings: Record<string, string>,
): SetupSave {
  if (isDefaultAdminPassword(settings["VIBE_ADMIN_USER_PASSWORD"])) {
    return "invalid";
  }
  const requested = settings["VIBE_SETUP_STATE"];
  if (requested === undefined) {
    return "settings";
  }
  return phase === "in-progress" &&
    (requested === SETUP_STATE.IN_PROGRESS ||
      requested === SETUP_STATE.COMPLETE) &&
    settings["VIBE_ADMIN_USER_EMAIL"] === undefined &&
    settings["VIBE_ADMIN_USER_PASSWORD"] === undefined
    ? "continue"
    : "invalid";
}

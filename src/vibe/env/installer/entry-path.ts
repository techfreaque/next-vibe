import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
} from "../../identity/default-admin-password";
import { getSetupPhase, SETUP_PATH_SEGMENT } from "../../identity/setup-state";

export function installerEntryPath(pending: boolean): string {
  return pending ? SETUP_PATH_SEGMENT : "user/login";
}

// Both bootstrap scripts run this from the target checkout so Bun loads its env.
if (import.meta.main) {
  const phase = getSetupPhase({
    VIBE_ADMIN_USER_EMAIL:
      process.env["VIBE_ADMIN_USER_EMAIL"] ?? DEFAULT_ADMIN_EMAIL,
    VIBE_ADMIN_USER_PASSWORD:
      process.env["VIBE_ADMIN_USER_PASSWORD"] ?? DEFAULT_ADMIN_PASSWORD,
    VIBE_SETUP_STATE: process.env["VIBE_SETUP_STATE"],
  });
  process.stdout.write(
    installerEntryPath(phase === "first-run" || phase === "in-progress"),
  );
}

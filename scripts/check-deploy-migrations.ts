// Compatibility entry point for installed node scripts and candidate images.
import { checkDeployMigrations } from "../src/vibe/database/migrate/check-deploy-migrations";

if (import.meta.main) {
  void (async (): Promise<void> => {
    process.exitCode = await checkDeployMigrations(
      process.argv.includes("--allow-pending"),
    );
  })();
}

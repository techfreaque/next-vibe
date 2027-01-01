export const translations = {
  category: "Database Operations",
  tag: "migration",
  post: {
    title: "Generate Migrations",
    titleShort: "Generate Migrations",
    description: "Generate Drizzle migration files from schema changes",
    form: {
      title: "Generate Configuration",
      description: "Configure migration generation options",
    },
    errors: {
      validation: {
        title: "Validation Error",
        description: "Invalid parameters",
      },
      network: {
        title: "Generation Failed",
        description: "drizzle-kit generate failed",
        detail: "drizzle-kit generate failed: {{error}}",
        exitCode: "drizzle-kit generate exited with code {{code}}",
        unanswered:
          'drizzle-kit stopped at a question (is a column new or renamed?) and wrote nothing. Run vibe dgen in a terminal and answer it. For a renamed column, keep its name in the database: text("old_name").',
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      forbidden: {
        title: "Forbidden",
        description: "Insufficient permissions",
      },
      notFound: { title: "Not Found", description: "Resources not found" },
      server: { title: "Server Error", description: "Internal server error" },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      conflict: {
        title: "Conflict",
        description: "Conflict detected",
        versionBefore:
          "The migration is written, but the version before cannot run on it:\n{{problems}}\nBoth versions share the database during a rollout and after a way back. Keep the old columns and keys, and give new required columns a default. Remove something only after no server and no kept image uses it, and say so in the file: -- contract: <reason>",
      },
    },
    success: {
      title: "Generation Successful",
      description: "Migration files generated successfully",
    },
  },
  fields: {
    success: { title: "Success Status" },
    output: { title: "Output" },
    duration: { title: "Duration (ms)" },
  },
};

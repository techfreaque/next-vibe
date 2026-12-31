export const translations = {
  category: "Server Management",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  post: {
    title: "Dev",
    titleShort: "Dev Server",
    description:
      "Start the development server. Each folder has one Atlas and one Hermes server per site: a new start replaces it. Default port 3000 for Atlas, 3002 for Hermes. If another instance or program uses it, 10 more: 3010, 3020.",
    form: {
      title: "Dev Configuration",
      description: "Configure dev parameters",
    },
    response: {
      title: "Response",
      description: "Dev response data",
    },
    fields: {
      debug: {
        title: "Debug Mode",
        description: "Enable debug mode for verbose output",
      },
      skipDbSetup: {
        title: "Skip DB Setup",
        description:
          "Skip the database setup, and keep saved instance connections closed",
      },
      skipNextCommand: {
        title: "Skip Next Command",
        description: "Skip running Next.js development server",
      },
      skipDbReset: {
        title: "Skip DB Reset",
        description: "Skip database reset operation",
      },

      port: {
        title: "Port",
        description:
          "Port of this start. If it is taken, the server uses one 10 higher.",
      },
      skipGeneratorWatcher: {
        title: "Skip Generator Watcher",
        description: "Skip automatic code generation watcher",
      },
      watch: {
        title: "Watch Source Files",
        description:
          "Reload changed source files. Set false for an instance that serves tools from a tree other agents edit; restart it to pick up code changes.",
      },
      generatorWatcherInterval: {
        title: "Generator Interval",
        description: "Interval for generator watcher in milliseconds",
      },
      skipTaskRunner: {
        title: "Skip Task Runner",
        description:
          "Run no scheduled tasks (saved instance connections still open: use skipDbSetup)",
      },
      skipMigrations: {
        title: "Skip Migrations",
        description: "Skip database migrations",
      },
      skipMigrationGeneration: {
        title: "Skip Migration Generation",
        description: "Skip automatic migration generation",
      },
      skipSeeding: {
        title: "Skip Seeding",
        description: "Skip database seeding with initial data",
      },
      framework: {
        title: "Framework",
        description: "Frontend framework/bundler to use",
      },
      profile: {
        title: "Profile",
        description:
          "Enable profiling: sets NEXT_TURBOPACK_TRACING=1 (trace file at .next/dev/trace-turbopack) and NEXT_CPU_PROF=1 (writes .cpuprofile on exit)",
      },
      success: {
        title: "Success",
      },
      output: {
        title: "Output",
      },
      duration: {
        title: "Duration",
      },
      serverUrl: {
        title: "Server URL",
      },
      databaseStatus: {
        title: "Database Status",
      },
      processes: {
        title: "Processes",
      },
      errors: {
        title: "Errors",
      },
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "Authentication required",
      },
      validation: {
        title: "Validation Error",
        description: "Invalid request parameters",
      },
      server: {
        title: "Server Error",
        description: "Internal server error occurred",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      network: {
        title: "Network Error",
        description: "Network error occurred",
      },
      forbidden: {
        title: "Forbidden",
        description: "Access forbidden",
      },
      notFound: {
        title: "Not Found",
        description: "Resource not found",
      },
      conflict: {
        title: "Conflict",
        description: "Data conflict occurred",
      },
    },
    success: {
      title: "Success",
      description: "Operation completed successfully",
    },
  },
};

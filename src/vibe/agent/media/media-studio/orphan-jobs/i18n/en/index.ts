export const translations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Studio Orphan Reaper",
    titleShort: "Studio Orphans",
    description:
      "Settles Studio videos, songs and sounds left running after the server process died. Asks the provider first: a finished job is delivered free, a dead one ends failed. Never charges.",
    container: {
      title: "Studio Orphan Reaper",
      description: "Preview or settle stuck Studio runs",
    },
    fields: {
      thresholdMinutes: {
        label: "Threshold (min)",
        description:
          "Only rows older than this; never below the longest live poll",
      },
      providerRunningCapMinutes: {
        label: "Audio polling limit (min)",
        description:
          "Keep checking music and sound jobs up to this age if the provider still reports them running.",
      },
      batchSize: {
        label: "Max rows",
        description: "Upper limit of rows settled per run",
      },
      dryRun: {
        label: "Dry run",
        description: "List the stuck rows, change nothing",
      },
    },
    response: {
      candidates: "Stuck rows found",
      recovered: "Recovered free",
      waiting: "Awaiting provider confirmation",
      failed: "Marked failed",
      generationIds: "Generation IDs",
      executionTimeMs: "Execution time (ms)",
    },
    success: {
      title: "Sweep done",
      description: "Stuck Studio runs settled",
    },
  },
  errors: {
    server: {
      title: "Sweep error",
      description: "The Studio orphan sweep failed",
    },
  },
  task: {
    name: "Studio Orphan Reaper",
    description:
      "Every minute: finishes chat media whose process ended and settles stuck Studio runs",
  },
};

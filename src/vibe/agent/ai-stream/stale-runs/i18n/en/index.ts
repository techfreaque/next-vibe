export const translations = {
  tags: {
    maintenance: "Maintenance",
  },
  post: {
    title: "Stale Run Reaper",
    titleShort: "Stale Runs",
    description:
      "Frees chat threads stuck in 'streaming' after the process writing the answer died. Keeps the partial answer, marks it interrupted, and starts any queued messages. Live runs on any node are never touched.",
    container: {
      title: "Stale Run Reaper",
      description: "Preview or free stuck threads",
    },
    fields: {
      localThresholdMinutes: {
        label: "Local threshold (min)",
        description:
          "Reap a local run once its owner has not sent a heartbeat for this long",
      },
      remoteThresholdMinutes: {
        label: "Remote threshold (min)",
        description:
          "Reap a run looped on another instance once nothing arrived for this long",
      },
      batchSize: {
        label: "Max threads",
        description: "Upper limit of threads freed per run",
      },
      dryRun: {
        label: "Dry run",
        description: "List the stuck threads, change nothing",
      },
    },
    response: {
      candidates: "Stuck threads found",
      reaped: "Threads freed",
      lost: "Skipped: came back to life",
      failed: "Failed",
      queuedStarted: "Queued messages started",
      threadIds: "Thread IDs",
      executionTimeMs: "Execution time (ms)",
    },
    success: {
      title: "Sweep done",
      description: "Stuck threads freed",
    },
  },
  interrupted: {
    serverLost:
      "The server stopped while answering. Retry to start the answer again.",
    lostRepeatedly:
      "The server stopped while answering this several times in a row, so the answer ends here. The text above stays. Retry to ask again.",
    toolNotFinished:
      "The server restarted before this finished. Nothing was changed, so it can simply be called again.",
    toolOutcomeUnknown:
      "The server restarted while this was running, so nobody knows whether it took effect. Check first whether it happened before you do it again.",
    subAgentCut:
      "The server restarted while this sub-agent was working. Its work so far is kept in chat {{threadId}}: call ai-run with appendThreadId {{threadId}} to let it go on.",
  },
  errors: {
    failed: "Stale run sweep failed: {{error}}",
    server: {
      title: "Sweep error",
      description: "The stale run sweep failed",
    },
  },
  task: {
    name: "Stale Run Reaper",
    description:
      "Every 5 minutes: frees chat threads left streaming by a process that died mid-answer",
  },
};

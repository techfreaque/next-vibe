export const translations = {
  title: "Operations snapshot",
  description:
    "Read open Projects tasks, coding agents, quota and unresolved logs for a heartbeat.",
  read: "Read snapshot",
  instance: "Production instance",
  instanceDescription: "Leave blank to use the configured production instance.",
  refresh: "Refresh quota",
  refreshDescription:
    "Request fresh quota measurements when the cached data is old.",
  snapshot: "Snapshot",
  tasks: "Open Projects tasks",
  agents: "Coding agents and recent results",
  quota: "Subscription quota",
  errors: "Unresolved logs",
  errorDescription:
    "Count unresolved error and warning groups without loading their contents.",
  open: "Open groups",
  recent: "Seen in the last hour",
  unavailable: "Unavailable",
  local: "Local",
  shown: "{{shown}} of {{total}} shown",
  recommendation: "Suggested source",
  error: "Could not read operations data.",
  deploy: "Live revision",
  head: "Local HEAD",
  deployed: "Running revision",
  commitsAhead: "Commits ahead of deployment",
  stale: "Stale measurement",
  started: "Started",
  readOnlyQuery: "Read-only query",
  quotaAge: "{{hours}} h old",
  release: {
    title: "Production release",
    description:
      "Check a commit, roll both production nodes and verify the release from both edges.",
    commit: "Commit",
    mode: "Action",
    modeDescription:
      "Verify the live release, check a commit, roll it out, resume an interrupted rollout or rollback, or roll back to the recorded previous image. Rollback drains and restores one node at a time, then verifies both.",
    commitDescription:
      "Commit to check, roll out or verify. For a rollback, leave it at HEAD to use the recorded image, or name the release to return to.",
    checked: "Commit passed the deploy gate",
    verified: "Both nodes and edges verified",
    complete: "Release complete",
    blocked: "Release needs attention",
    testRun: "GitHub test run",
    testsFailed:
      "The GitHub tests did not pass for this commit. Fix them, or rerun the failed jobs on GitHub, then start the release again.",
    testsUnavailable:
      "No GitHub test run could be started or read for this commit. Push the commit and check the gh login.",
    nodeMismatch: "The running nodes do not match the target commit.",
    browserFailed: "Browser verification failed on at least one edge.",
    edgeReportFailed: "Could not read the edge failure report.",
    rollFailed: "The rollout failed. Review the image-push log.",
    interruptedRoll:
      "A rollout started but the nodes have yet to converge. Inspect both nodes before retrying.",
    browser: "Browser checks passed · S1 {{s1}} · S2 {{s2}}",
    edge: "User-facing responses · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    configMissing:
      "Configure both HA nodes and the release verification commands.",
    locked: "Another release operation is running.",
    noCheckpoint: "No saved release or rollback for this commit.",
    takeover: "Take over a dead rollout",
    takeoverDescription:
      "Take the node lock from a rollout that died without releasing it. Works only when its heartbeat has been silent for 2 minutes and none of its steps still runs on the node.",
    rollbackNodes: "Rollback scope: {{nodes}}",
    migrationsSince:
      "The database has migrations this release does not know: {{migrations}}. The older code runs against the newer schema.",
    migrationsUnknown:
      "Could not tell whether migrations ran since this release. Check the schema before relying on the older code.",
    nodeUnavailable:
      "Could not read the app containers of both nodes. Nothing was changed by this step.",
    noRollbackImage:
      "A node has no recorded rollback image. Roll out a fixed commit instead.",
    rollbackIsRunning:
      "The recorded rollback image is the one already running.",
    rollbackAmbiguous:
      "The nodes do not share one release to return to. Name it with --commit.",
    rollbackChanged:
      "A node now runs an image this rollback did not start from. Start a new rollback or roll out a commit.",
    rollbackFailed:
      "The rollback stopped. Review the drain log, then continue with --mode=resume.",
  },
};

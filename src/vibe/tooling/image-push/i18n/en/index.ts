export const translations = {
  category: "Server Management",
  enum: {
    framework: {
      next: "Next.js",
      tanstack: "TanStack/Vite",
    },
  },
  tags: {
    imagePush: "Image Push",
  },
  post: {
    title: "Build & Push Image",
    titleShort: "Push Image",
    description:
      "Build the production Docker image and deliver it to the registry or directly to a server via SSH, so the deploy server only pulls (or already has) it instead of building it",
    form: {
      title: "Image Push Configuration",
      description: "Configure the image name, tag, and target platform",
      submit: "Build & Push",
      runAgain: "Run again",
    },
    fields: {
      image: {
        title: "Image",
        description:
          "Registry + image name to build and push. Defaults to DOCKER_IMAGE_NAME from your .env.",
      },
      commit: {
        title: "Commit",
        description:
          "Commit to build: a sha, tag or branch name. Defaults to HEAD of the current branch. Only committed code ships. Uncommitted changes in the working tree are never included.",
      },
      tag: {
        title: "Tag",
        description:
          "Image tag. Defaults to the short sha of the built commit. The short sha and 'latest' are always tagged as well.",
      },
      push: {
        title: "Push",
        description:
          "Push to the registry (or transfer to the SSH target) after building. Disable to build locally only: no push, no SSH transfer, no deploy.",
      },
      platform: {
        title: "Platform",
        description:
          "Target platform for the build (docker buildx --platform). Must match the deploy server's architecture - usually linux/amd64.",
      },
      framework: {
        title: "Framework",
        description:
          "Choose the web framework for the production image. The default is Next.js.",
      },
      sshTarget: {
        title: "SSH Target",
        description:
          "user@host to transfer the built image to directly over SSH instead of a registry (e.g. root@203.0.113.5) - defaults to SSH_SERVER if set. Offers the SSH_SERVER_KEY key first, then SSH_SERVER_PWD as the password fallback; neither set = your own SSH key/config. Leave empty to push to the registry instead.",
      },
      secondary: {
        title: "Roll Server 2",
        description:
          "After Server 1 is live and healthy, also roll the second HA node (SSH_SERVER2): load the image under SSH_SERVER2_IMAGE_TAG (never :latest), sync Server 1's .env, recreate, health-check, auto-rollback. Each box's Caddy serves from the other box meanwhile, so nobody sees a gap. Ignored when SSH_SERVER2 is unset or --sshTarget is given.",
      },
      primary: {
        title: "Deploy Server 1",
        description:
          "Default on. Off = Server 1 is down or fenced after a failover: ship the image from this machine straight to Server 2 (SSH_SERVER2) and roll only that node, keeping its own .env and failover overrides. Slow (home upload, no box-to-box relay).",
      },
      drain: {
        title: "Drain before restart",
        description:
          "Default on (both HA nodes). Each node leaves rotation first (Caddy sends new requests to the peer, DNS drops it), finishes its in-flight AI streams and tasks, moves its WebSocket clients over, and only then gets the new image. Server 1 first, then Server 1 takes the traffic back while Server 2 drains. Off = recreate without waiting (old behaviour).",
      },
      drainStall: {
        title: "Drain stall limit (seconds)",
        description:
          "A node keeps waiting as long as its in-flight work makes progress (AI tokens, steps, streamed responses). Work silent for this long counts as stuck: the deploy of that node fails at once, names the stuck ids and leaves the running app in place.",
      },
      drainMaxWait: {
        title: "Drain ceiling (seconds)",
        description:
          "Safety net: the longest a node waits for work that still makes progress. When it is reached, the deploy of that node fails and the running app stays up.",
      },
      cleanup: {
        title: "Clean up locally",
        description:
          "Keep the current and previous image builds and commit exports after a push. Cleanup also preserves rollback tags and images used by containers. It removes older tags owned by image-push and trims the dedicated build cache to 30 GB. Cleanup starts before the build if the Docker filesystem has less than 40 GB free.",
      },
      remoteCleanup: {
        title: "Clean up prod servers",
        description:
          "Keep the current image, rollback tags and images used by containers. On the configured HA servers, remove old tags recorded by image-push after a healthy deploy. With less than 30 GB free before a load, also remove old tags while keeping three recent builds. Turn this off to report low disk space without removing tags.",
      },
      skipCheck: {
        title: "Skip safety gate",
        description:
          "Explicit escape hatch to bypass the pre-build safety gate (vibe gen drift check and repo-wide vibe check). Requires a non-empty reason, which is logged. Does not write the .checked cache marker.",
      },
      duringMaintenance: {
        title: "Roll during the hoster's work",
        description:
          "Reason to go on although the hoster's status page names work on the servers now or within two hours. The reason is logged. Leave it empty to stop in that case.",
      },
      takeover: {
        title: "Take over a dead rollout",
        description:
          "Take the node lock from a rollout that died without releasing it. Works only when its heartbeat has been silent for 2 minutes and none of its steps still runs on the node.",
      },
      checkOnly: {
        title: "Check only",
        description:
          "Export the commit, run the pre-build safety gate (vibe gen drift check and repo-wide vibe check), write the .checked marker on pass, and stop before building or pushing the Docker image.",
      },
      browserTests: {
        title: "Browser tests",
        description:
          "With checkOnly: run the browser tests that no release runs instead of the release checks. A build or check that needs the export ends the run after the current file; the next run goes on there. The report is in .tmp/image-build/browser-tests/report.md.",
      },
      success: {
        title: "Success",
      },
      output: {
        title: "Output",
      },
      resolvedImage: {
        title: "Image",
      },
      tags: {
        title: "Tags Pushed",
      },
      duration: {
        title: "Duration (ms)",
      },
    },
    errors: {
      validation: {
        title: "Validation Failed",
        description: "Invalid image push parameters provided",
      },
      network: {
        title: "Network Error",
        description: "Network connection failed during the image push",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to build and push the image",
      },
      forbidden: {
        title: "Forbidden",
        description: "You don't have permission to build and push the image",
      },
      notFound: {
        title: "Not Found",
        description: "Image push resources not found",
      },
      server: {
        title: "Server Error",
        // Declared errorTypes label - rendered param-free, so no placeholder.
        description: "Docker build or push failed",
      },
      unknown: {
        title: "Unknown Error",
        description: "An unknown error occurred during the image push",
      },
      conflict: {
        title: "Conflict",
        description: "Image push conflict detected",
      },
      unsavedChanges: {
        title: "Unknown Error",
        description: "An unknown error occurred during the image push",
      },
    },
    success: {
      title: "Image Pushed",
      description: "Docker image built and pushed successfully",
    },
    repository: {
      messages: {
        sideSiteNeedsNoPush:
          "The servers of this installation run another site. Build an image of \"{{site}}\" with --push=false.",
        tanstackRollingDeployUnavailable:
          "The HA rollout stages Next.js assets. Build the TanStack candidate locally with --push=false for the isolated S2 canary.",
        buildStart: "🐳 Building {{image}}:{{tag}} ...",
        buildSuccess: "✅ Built {{refs}} (not pushed)",
        pushSuccess: "🚀 Pushed {{refs}}",
        buildMemoryExceeded: "Build stopped at the {{gb}} GB memory ceiling.",
        buildExitCode: "docker buildx exited with code {{code}}",
        buildKilled: "docker buildx was killed by signal {{signal}}",
        dockerBuildFailed: "Docker build failed: {{error}}",
        commitResolveFailed: "Could not resolve commit '{{ref}}'",
        commitResolveFailedDetail:
          "Could not resolve commit '{{ref}}': {{error}}",
        commitResolved: "📌 Building commit {{sha}} ({{ref}}): {{subject}}",
        dirtyTreeWarning:
          "⚠️ Working tree has {{count}} uncommitted change(s). They are EXCLUDED from the image. Only commit {{sha}} is built.",
        deployedShaRecorded: "📝 Recorded deployed commit {{sha}} in {{path}}",
        deployedShaRecordFailed:
          "Deploy succeeded, but writing {{path}} failed: {{error}}",
        exportStart: "📦 Exporting commit {{sha}} to {{dir}} ...",
        exportReused: "📦 Reusing exported tree for {{sha}} at {{dir}}",
        exportFailed: "Exporting commit {{sha}} failed: {{error}}",
        sshTransferStart: "📡 Transferring {{refs}} to {{target}} via ssh ...",
        sshTransferSuccess: "🚀 Transferred {{refs}} to {{target}} via ssh",
        sshTransferFailed: "ssh transfer to {{target}} failed: {{error}}",
        scriptSynced: "📜 Synced {{script}} on {{target}} from commit {{sha}}",
        scriptSyncFailed:
          "Syncing {{script}} to {{target}} failed, deploy aborted: {{error}}",
        scriptMissing: "{{path}} is missing from commit {{sha}}",
        scriptSyntaxInvalid:
          "bash -n rejected {{path}} from commit {{sha}}. Live script untouched.",
        pgGuardFailed:
          "Postgres guard on {{target}} refused the deploy, nothing was changed: {{error}}",
        pgGuardMissing: "{{path}} is missing from this checkout",
        pgGuardPassed: "🛡️ Postgres guard passed on {{target}}",
        scriptRemoteExit: "remote command exited with code {{code}}",
        secondaryStart: "🔁 Server 1 live. Rolling Server 2 ({{target}}) ...",
        secondarySuccess:
          "🚀 Rolled {{refs}} to {{target}} and Server 2 ({{secondary}})",
        secondaryOnlyMissing:
          "--primary=false rolls Server 2 only, but SSH_SERVER2 is not set",
        secondaryOnlySuccess:
          "🚀 Server 1 skipped. Rolled {{refs}} to Server 2 ({{secondary}})",
        secondaryOnlyFailed:
          "Rolling Server 2 ({{secondary}}) alone failed: {{error}}. Server 2 kept or restored its previous image.",
        secondaryFailed:
          "Server 1 ({{target}}) is LIVE on the new image, but rolling Server 2 ({{secondary}}) failed: {{error}}. Server 2 kept or restored its previous image.",
        drainStart:
          "🚰 Draining {{node}}: new traffic goes to the peer. In-flight AI work finishes as long as it makes progress (stuck after {{stall}}s of silence, ceiling {{maxWait}}s)",
        drainSoft:
          "🌗 Soft drain on {{node}}: it keeps serving, new AI runs start on {{peer}}. Waiting for its older AI runs (stuck after {{stall}}s of silence, ceiling {{maxWait}}s), then the full drain only waits for short requests",
        drainSwap:
          "🔀 {{from}} is live on the new image and takes the traffic back. Draining {{to}} (stuck after {{stall}}s of silence, ceiling {{maxWait}}s)",
        drainUndrained: "{{node}} is back in rotation on its previous image",
        drainLeftDrained:
          "{{node}} stays DRAINED (out of rotation, the peer serves everything): {{error}}. Fix it, then run on both boxes: bash scripts/ha-node-drain.sh edge-off {{node}}",
        deployScriptFailed: "Deploy script on {{target}} failed: {{error}}",
        secondaryOnlyMixedBuild:
          "Server 2's rotation state is unchanged: Server 1 serves build {{primary}}, Server 2 now runs {{secondary}}. Roll Server 1 to this commit, or run on both boxes: bash scripts/ha-node-drain.sh edge-off s2",
        secondaryOnlyPrimaryUnreachable:
          "Server 1 ({{target}}) is unreachable: Server 2 is back in rotation on its own box only. Once Server 1 is up again, run there: bash scripts/ha-node-drain.sh edge-off s2",
        drainPreflightFailed:
          "Drain pre-check on {{target}} refused the deploy, nothing was changed: {{error}}",
        drainScriptMissing:
          "scripts/ha-node-drain.sh is missing from commit {{sha}}: deploying without drain",
        rolloutLockHeld:
          "Another rollout holds {{target}}: {{holder}}. No step ran. Wait for it, then run `vibe ops-deploy --mode=resume`. If its machine is dead, add --takeover.",
        rolloutLockAlive:
          "Takeover refused, the rollout on {{target}} is alive or was too recently: {{holder}}. It must be silent for 120 s.",
        rolloutLockStep:
          "A step of the previous rollout still runs on {{target}}: {{holder}}. Wait until it ends, or end it with --takeover.",
        rolloutStopped:
          "Stopping the rollout. A step that only waits puts its server back. Go on with `vibe ops-deploy --mode=resume`, go back with `--mode=rollback`.",
        hosterNotice: "{{name}} ({{start}} to {{end}})",
        hosterNoticeOpen: "{{name}} (since {{start}}, no end announced)",
        hosterUnreadable:
          "Could not read the hoster's status page: {{error}}. The rollout goes on without this check.",
        hosterMaintenance:
          'The hoster works on the servers: {{notices}}. No further server leaves rotation. Once it is over, go on with `vibe ops-deploy --mode=resume`. To go on now, add --duringMaintenance="<reason>".',
        hosterOverridden:
          "The rollout goes on during the hoster's work: {{notices}}. Reason: {{reason}}",
        rolloutLockUnreachable:
          "Could not take the rollout lock on {{target}}: the node is unreachable or lacks flock.",
        drainStepFailed:
          "ha-node-drain.sh {{step}} on {{target}} failed: {{error}}",
        envSyncFailed: "Copying Server 1's .env to Server 2 failed: {{error}}",
        cleanupSkippedImage:
          "🧹 Local cleanup skipped: {{image}} is not {{allowed}}",
        cleanupListFailed:
          "Local cleanup skipped, could not list images of {{image}}: {{error}}",
        cleanupCurrentMissing:
          "Skipped local image cleanup because the build just loaded for {{image}} could not be found.",
        cleanupTagFailed: "Could not remove local {{ref}}: {{error}}",
        cleanupTagsRemoved:
          "🧹 Removed {{count}} old local refs for {{image}} ({{tags}})",
        cleanupCachePruned:
          "🧹 Pruned Docker build cache unused for at least {{hours}} hours ({{reclaimed}} reclaimed)",
        cleanupCacheCapped:
          "🧹 Pruned Docker build cache to target {{size}} GB ({{reclaimed}} reclaimed)",
        cleanupCacheFailed: "Pruning the Docker build cache failed: {{error}}",
        cleanupExportsParked:
          "🧹 Deleted {{count}} old build export(s) under {{dir}}",
        cleanupExportFailed:
          "Moving old commit export {{dir}} failed: {{error}}",
        diskLow:
          "⚠️ Only {{free}} GB free on {{path}} (minimum {{min}} GB). Pruning old local images and build cache before the build ...",
        diskLowNoCleanup:
          "⚠️ Only {{free}} GB free on {{path}} (minimum {{min}} GB). Cleanup is off, nothing pruned. The build may fill the disk.",
        diskAfterPrune: "💽 {{free}} GB free on {{path}} after pruning",
        diskCheckFailed: "Could not read free space on {{path}}: {{error}}",
        remoteDiskOk: "💽 {{target}}: {{free}} GB free before the load",
        remoteDiskLow:
          "⚠️ {{target}}: only {{free}} GB free (minimum {{min}} GB). Dropping old images before the load ...",
        remoteDiskLowNoCleanup:
          "⚠️ {{target}}: only {{free}} GB free (minimum {{min}} GB). remoteCleanup is off, nothing removed. The load may fill the disk.",
        remoteDiskAfter: "💽 {{target}}: {{free}} GB free after retention",
        remoteListFailed:
          "Image retention on {{target}} skipped, nothing removed: {{error}}",
        remoteTagFailed: "{{target}}: could not remove {{ref}}: {{error}}",
        remoteRetained:
          "{{target}} removed {{count}} old app image tags: {{tags}}",
        gateSkipped:
          "⚠️ Deploy safety gate SKIPPED for commit {{sha}} (--skipCheck): {{reason}}",
        gateCached:
          "✅ Deploy safety gate already passed for commit {{sha}} (cached marker: {{marker}})",
        gateGenStart:
          "🔍 Checking generated files for drift in exported commit {{sha}} ...",
        gateGenPassed: "✅ Generated files are up to date for commit {{sha}}",
        gateGenFailed:
          "Deploy blocked: vibe gen check failed for commit {{sha}}: {{error}}",
        gateGenStale:
          "Deploy blocked: generated files are stale in commit {{sha}} ({{count}} file(s) changed by vibe gen): {{files}}",
        gateCheckStart:
          "🔍 Running repo-wide vibe check in exported commit {{sha}} ...",
        gateCheckPassed: "✅ Repo-wide vibe check passed for commit {{sha}}",
        gateCheckFailed:
          "Deploy blocked: vibe check failed for commit {{sha}}: {{error}}",
        gateCheckIncomplete:
          "Deploy blocked: vibe check did not complete for commit {{sha}}: {{error}}",
        gateTestsStart:
          "🧪 Running the release tests for {{sha}}, logs in {{dir}} ...",
        gateTestsPassed: "✅ Release tests passed for commit {{sha}}",
        gateTestsFailed:
          "Deploy blocked: release tests failed for commit {{sha}} (logs in {{dir}}): {{error}}",
        gateMigrationJournal:
          "Deploy blocked: migrations in commit {{sha}} do not match their journal: {{error}}. Commit drizzle/<tag>.sql together with drizzle/meta/_journal.json.",
        gateSetupFailed:
          "Deploy blocked: could not prepare exported commit {{sha}} for safety gate: {{error}}",
        gateCleanupWarn:
          "⚠️ Safety gate cleanup warning for {{dir}}: {{error}}",
        gateMarkerWarn:
          "⚠️ Safety gate passed for {{sha}}, but writing cache marker {{path}} failed: {{error}}",
        gatePassed: "✅ Deploy safety gate passed for commit {{sha}}",
        checkOnlySuccess:
          "✅ Safety gate {{status}} for commit {{sha}} (Docker build and push skipped via --checkOnly)",
      },
    },
  },
};

export const translations = {
  category: "Agent",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Idle",
  running: "Running",
  completed: "Completed",
  interrupted: "Interrupted",
  failed: "Failed",
  "read-only": "Read only",
  "workspace-write": "Workspace write",
  "danger-full-access": "Full access",
  start: "Started",
  message: "Message",
  tool: "Tool activity",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Follow Coding Agents",
      description:
        "Stream agent events as JSON lines in the CLI. Use poll mode to replay events by cursor on any surface.",
      all: "All agents",
      since: "After cursor",
      sinceDescription:
        "Use the last returned cursor to resume. Use 0 to replay from the beginning.",
      poll: "Poll once",
      pollDescription: "Return one page and its next cursor, then exit.",
      events: "Events",
      cursor: "Cursor",
      nextCursor: "Next cursor",
      more: "More events available",
      turnId: "Turn ID",
      at: "Time",
      type: "Event",
      text: "Message or tool summary",
      invalidFilter: "Choose an agent name or all agents.",
      readFailed: "Could not read the coding-agent event journal.",
    },
    accounts: {
      title: "Claude accounts",
      description:
        "List the Claude accounts agents can use, with each one's quota and which account the next run takes.",
      intro:
        "Each run uses the account that has to be used fastest to reach 100% by its weekly reset. A running conversation stays on its account while its cache is warm.",
      refresh: "Measure again",
      refreshDescription:
        "Check accounts whose last measurement is at least an hour old. This costs one short reply per account.",
      account: "Account",
      email: "Email",
      main: "Main account",
      numbered: "Account {{number}}",
      add: "Add account",
      back: "Back",
      next: "Used next",
      signedOut: "Not signed in",
      signInAgain: "Sign in again",
      unmeasured: "Not measured in the last hour.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Get a new link",
        titleFor: "Sign in to {{provider}}",
        provider: "Subscription",
        providerDescription:
          "Which subscription to sign in to. Claude Code if left empty.",
        finish: "Finish sign-in",
        finishDescription:
          "For Codex: set this after the code was entered on the website.",
        introSingle:
          "You get a link to sign in with your account. If you are already signed in, the new sign-in replaces the old one.",
        stepOpenSingle: "1. Open the link and sign in.",
        userCode: "Code for the website",
        stepUserCode: "2. Enter this code on the page:",
        stepReturn: "3. Come back here when the page says you are done.",
        signedInButton: "I have signed in",
        title: "Sign in to a subscription",
        description:
          "Sign in to Claude, Codex or Antigravity, or add a Claude account. Call it without a code to get a link. Then call it again with the code the browser shows, or for Codex with finish.",
        accountDescription:
          "Account number to sign in again. Leave empty to add a new account.",
        intro:
          "You get a link to sign in with the account you want to add. Your other accounts stay signed in.",
        getLink: "Get sign-in link",
        gettingLink: "Getting the link…",
        stepOpen:
          "1. Open the link and sign in with the account you want to add.",
        openLink: "Open sign-in page",
        stepCode: "2. Copy the code the page shows and paste it here.",
        code: "Code",
        codeDescription:
          "The code from the browser. It works once and only for the last link.",
        done: "{{account}} is signed in. The next runs can use it.",
      },
      remove: {
        title: "Remove Claude account",
        description:
          "Signs the account out on this machine and deletes its saved agent sessions. Chats stay.",
        accountDescription: "Number of the account to remove.",
        submit: "Remove",
        done: "Account removed.",
      },
      errors: {
        waiting:
          "The sign-in is not finished yet. Enter the code on the page, then try again.",
        unsupported:
          "Signing in here does not work on Windows. Run the server on Linux or macOS.",
        noCli:
          "{{provider}} is not installed on this machine. Install it first.",
        mainAccount:
          "The main account is already signed in. To switch it, run `claude auth login` in a terminal.",
        unknownAccount: "This account does not exist.",
        noLink: "{{provider}} did not return a sign-in link. {{detail}}",
        expired: "This sign-in link has expired. Get a new one.",
        rejected: "Sign-in failed. {{detail}} Get a new link and try again.",
        duplicate:
          "{{email}} is already signed in. In the browser, switch to the other Claude account first.",
      },
    },
    usage: {
      title: "Coding Agent Usage",
      description:
        "Check weekly and five-hour quotas, reset times and even-pace targets. See which provider has the most weekly quota left.",
      refresh: "Refresh provider quotas",
      refreshDescription:
        "Measure Antigravity now. Check Claude Code and Codex if their last measurement is at least an hour old.",
      weekly: "Weekly",
      fiveHour: "Five hours",
      capturedAt: "Snapshot time",
      snapshotAgeHours: "Snapshot age in hours",
      stale: "Stale snapshot",
      probeError: "Last quota check failed",
      probeErrorSummary: "Quota check failed: {{error}}",
      recommend: "Recommended provider",
      unavailable: "Unavailable",
      windowSummary:
        "{{title}} · {{used}}% used · target {{target}} · resets {{reset}}",
      windowSummaryNoTarget: "{{title}} · {{used}}% used · resets {{reset}}",
      snapshot: "Captured {{at}}",
      recommended: "Most weekly quota left: {{provider}}",
      recommendOwner: "Recommended for owner",
      recommendedOwner: "Owner interactive recommendation: {{provider}}",
      evaluatedAt: "Evaluated at",
      policy: "Pacing policy",
      reserve: "Owner reserve",
      reserveSummary: "{{percent}}% reserve",
      override: "Active override",
      overrideActive: "{{mode}} until {{expiresAt}}",
      overrideNone: "None",
      status: "Status",
      ceiling: "Autonomous ceiling {{ceiling}}%",
      manageProviders: "AI providers",
      managePolicy: "Policy Settings",
      overrideModes: {
        "free-today": "Free today",
        "burn-until-reset": "Burn until reset",
        pause: "Paused",
      },
      reasons: {
        eligible: "Eligible",
        paused: "Paused",
        unknown: "Quota unknown",
        exhausted: "Exhausted",
        reserve: "Owner reserve",
        pace: "Over pace",
        source_weekly_budget: "Weekly budget reached",
      },
    },
    tags: {
      tasks: "Tasks",
    },
    run: {
      post: {
        standaloneNotice:
          "This agent ran in standalone mode. The app did not save a chat or record usage for this run.",
        title: "Run Coding Agent",
        titleShort: "Coding Agent",
        dynamicTitle: "Coding Agent: {{prompt}}",
        description:
          "Run Claude Code, OpenCode, Codex or Antigravity. Reuse a name to resume Claude Code, Codex or Antigravity. Use interactiveMode=true to open a terminal.",
        fields: {
          name: {
            label: "Agent Name",
            description:
              "Optional persistent agent name (1 to 40 letters, digits, dashes or underscores). Reusing the name resumes the conversation.",
          },
          prompt: {
            label: "Prompt",
            description:
              "The task or question to send to the coding agent. Include file paths, context and expected verification.",
          },
          promptFile: {
            label: "Prompt File",
            description:
              "Path to a brief file relative to the current working directory. Alternative to inline prompt.",
          },
          provider: {
            label: "Provider",
            description:
              "Which coding agent CLI to use: claude-code, open-code, codex or antigravity. Defaults to codex for new named agents and claude-code for unnamed runs.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Model",
            description:
              "Provider model ID. Leave empty for the provider default (Antigravity defaults to Gemini 4 Neon High; Codex defaults to gpt-6.2-sol).",
          },
          effort: {
            label: "Reasoning Effort",
            description:
              "Reasoning effort for Codex or Antigravity (e.g. low, medium, high).",
          },
          sandbox: {
            label: "Codex Sandbox",
            description:
              "Filesystem sandbox for Codex runs (read-only, workspace-write or danger-full-access).",
          },
          cwd: {
            label: "Working Directory",
            description:
              "Directory where the coding agent runs. Defaults to the current working directory.",
          },
          fresh: {
            label: "Start Fresh",
            description:
              "Start a new conversation instead of resuming the saved thread for this agent name.",
          },
          taskTitle: {
            label: "Task Title",
            description:
              "Short title for archiving this task (e.g. 'Fix login bug'). Auto-generated from the prompt if omitted.",
          },
          interactiveMode: {
            label: "Interactive Mode",
            description:
              "false (DEFAULT): runs headlessly and returns output when done. true: opens a terminal window for a live session and reports back when it ends.",
          },
          output: {
            label: "Output",
            description:
              "Final reply or combined stdout from the coding agent process. Empty when escalated to background execution.",
          },
          durationMs: {
            label: "Duration (ms)",
            description: "Total wall-clock time the process ran.",
          },
          threadId: {
            label: "Conversation ID",
            description:
              "Saved provider thread or session ID for resuming a named agent.",
          },
          status: {
            label: "Status",
            description: "Outcome of the persistent agent turn.",
          },
          taskId: {
            label: "Task ID",
            description:
              "For interactive mode: the tracking task ID. Result is delivered automatically when complete.",
          },
          hint: {
            label: "Hint",
            description:
              "Guidance for the AI on how the result will be delivered.",
          },
        },
        errors: {
          validation: {
            title: "Validation Error",
            description:
              "Invalid request parameters. Check the agent name, prompt and options.",
          },
          unauthorized: {
            title: "Unauthorized",
            description:
              "Authentication required. Sign in with an admin account or provider CLI.",
          },
          internal: {
            title: "Execution Failed",
            description:
              "Coding agent process failed to start or crashed unexpectedly.",
          },
          binaryMissing: {
            title:
              "{{bin}} is not installed on this instance. Install it or pick another provider.",
            description:
              "The coding agent CLI binary was not found on this server's PATH.",
          },
          internalExitCode: {
            title: "Execution Failed (exit {{exitCode}})",
            description:
              "Coding agent process exited with a non-zero exit code.",
          },
          forbidden: {
            title: "Forbidden",
            description:
              "Access denied. Check permissions for the selected provider.",
          },
          notFound: {
            title: "Not Found",
            description:
              "Agent, brief file or working directory was not found.",
          },
          vibeCoderRedirect: {
            title: "Use ai-run with vibe-coder instead",
            description:
              "Coding agent is set to vibe-coder. Use the ai-run tool with the vibe-coder skill.",
          },
          network: {
            title: "Network Error",
            description: "Provider or coding agent is unavailable right now.",
          },
          unknown: {
            title: "Unknown Error",
            description: "An unexpected error occurred during execution.",
          },
          unsaved: {
            title: "Unsaved Changes",
            description: "Unsaved changes conflict detected.",
          },
          conflict: {
            title: "Conflict",
            description:
              "Another session is already running under this name, or the saved thread uses a different provider.",
          },
          detail: "Coding agent operation failed: {{detail}}",
        },
        backButton: {
          label: "Back",
        },
        submitButton: {
          label: "Submit",
          loadingText: "Running...",
        },
        success: {
          title: "Coding Agent Completed",
          description:
            "Coding agent finished successfully. If output is empty, the result will arrive via thread injection.",
        },
        widget: {
          runningBatch: "Running...",
          runningInteractive: "Launching interactive terminal session...",
          escalated:
            "Running in background. The result will be injected when complete.",
          taskIdLabel: "Task ID",
          outputLabel: "Output",
          interactiveSessionLaunched:
            "Interactive session launched in terminal.",
          copyOutput: "Copy",
          copied: "Copied!",
          interactive: "Interactive",
          emptyPromptHint: "Enter a prompt below to run the coding agent",
          agentNamePlaceholder: "Agent name (optional)",
        },
      },
    },
    say: {
      post: {
        title: "Steer Coding Agent",
        titleShort: "Steer Agent",
        description:
          "Send guidance to a running agent. Codex and Antigravity receive it during the turn. If no turn can take it, and always for Claude Code, it waits for the next run of that name.",
        success: {
          title: "Message Delivered",
          description: "Steering message delivered to the running agent.",
        },
        fields: {
          message: {
            label: "Message",
            description: "Guidance to inject into the active turn.",
          },
          messageFile: {
            label: "Message File",
            description:
              "Path to a file containing the steering message, relative to the current working directory.",
          },
          queued: { label: "Queued for the next turn" },
          delivered: {
            label: "Delivered",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Interrupt Coding Agent",
        titleShort: "Interrupt Agent",
        description:
          "Interrupt a running Codex, Antigravity or Claude Code turn. Reuse the name to resume.",
        success: {
          title: "Interrupt Requested",
          description: "Interrupt signal processed for the coding agent.",
        },
        fields: {
          interrupted: {
            label: "Interrupt Sent",
          },
          noInterrupt: {
            label: "No active turn",
          },
        },
      },
    },
    list: {
      post: {
        title: "List Coding Agents",
        titleShort: "List Agents",
        description:
          "List active and saved agents. Use --name=<name> --lines=0 to retrieve the latest final reply without the transcript.",
        success: {
          title: "Agents Listed",
          description: "Loaded active and saved coding agents.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agents",
          },
          noAgents: {
            label: "No persistent coding agents yet.",
          },
          lines: {
            label: "Transcript Lines",
            description:
              "Set to 0 with an agent name to retrieve its latest final reply without the transcript.",
          },
          tail: {
            label: "Recent Transcript",
          },
          emptyTail: {
            label: "The transcript is empty.",
          },
          lastMessage: {
            label: "Latest Reply",
          },
          lastError: {
            label: "Last Error",
          },
          startedAt: {
            label: "Started",
          },
          finishedAt: {
            label: "Finished",
          },
        },
      },
    },
  },
};

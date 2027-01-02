// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/en";

export const translations = {
  widget: {
    selectEndpoint: "Select endpoint...",
    searchEndpoints: "Search endpoints...",
    value: "{{value}}",
    selectEndpointHint: "Select an endpoint to configure its parameters.",
    resolvingEndpoint: "Resolving endpoint...",
    preCallsDescription:
      "Tool calls executed before the prompt. Results injected as context.",
    addPreCall: "Add Pre-Call",
    preCalls: "Pre-calls",
    instructions: "Instructions",
    instructionsTooltip: "System instructions override",
    preCallsTooltip: "Pre-call tool executions",
    more: "More",
    moreTooltip: "Advanced options",
    ownPlan: "Own plan",
    ownPlanTooltip: "Run on your own Claude, ChatGPT or Gemini plan",
    emptyState: {
      title: "Pick a skill or favorite to get started",
      description:
        "Use the selector below to choose a skill or load a saved favorite. The model resolves automatically.",
    },
    noResponse: "No response",
    steps: "Steps: {{steps}}",
    notSaved: "Not saved: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "skill ",
      promptHint: "enter: submit  ·  esc: exit  ·  tab: switch field",
      promptPlaceholder: "Enter your prompt...",
      skillLabel: "skill: {{skill}}",
    },
  },
  answered: "Answered",
  noFinalAnswer: "No final answer",
  stoppedByProvider: "Stopped by the provider",
  idle: "Idle",
  running: "Running",
  completed: "Completed",
  interrupted: "Interrupted",
  failed: "Failed",
  start: "Started",
  message: "Message",
  tool: "Tool activity",
  category: "Agent",
  tags: {
    tasks: "Tasks",
  },
  agent: {
    name: {
      label: "Agent Name",
      description:
        "Optional persistent agent name (1 to 40 letters, digits, dashes or underscores). Reusing the name resumes the conversation.",
    },
    title: "Title",
    status: "Status",
    cwd: "Working Directory",
    threadId: "Conversation ID",
    model: "Model",
    errors: {
      validation: {
        title: "Validation Error",
        description: "Check the name, the task and the options.",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Sign in to work with your agents.",
      },
      internal: {
        title: "Execution Failed",
        description: "The agent could not start or ended unexpectedly.",
      },
      forbidden: {
        title: "Forbidden",
        description: "These agents belong to someone else.",
      },
      notFound: {
        title: "Not Found",
        description: "Agent, brief file or working directory was not found.",
      },
      network: {
        title: "Network Error",
        description: "The model or its provider is not reachable right now.",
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
          "The agent is still running or has not confirmed the last request.",
      },
      confined:
        "This run works in {{folder}}. An agent it starts gets the same folder and access, or less. Name only paths inside it, no wider sandbox and no terminal.",
      busy: "{{name}} is still running. Send it a message with agent-say, stop it, or use another name.",
      missing:
        "There is no agent named {{name}} on this instance. A name counts only on the instance that started the agent.",
      missingSimilar:
        "There is no agent named {{name}} on this instance. Similar names here: {{names}}.",
      outOfPublicReach:
        "{{name}} is not an agent this chat started. Others can read what this chat answers, so it reaches only its own agents.",
      outOfReach:
        "{{name}} is not an agent this run started. A run that works in {{folder}} reaches only its own agents, and only those with the same folder and access or less.",
      stopPending: "{{name}} has not confirmed the stop yet. Stop it again.",
      message:
        "Write a message or name a file, not both. A message has at most 16,384 characters.",
    },
  },
  say: {
    title: "Message a running agent",
    titleShort: "Message agent",
    description:
      "Send a message to one of your agents, by its name or conversation ID. A running agent reads it after its current tool call and acts on it. If it is not running, the message is saved and read when you start it again with ai-run.",
    notRunning:
      "{{name}} is not running. Your message is saved in its chat. Start it with ai-run so that it reads and answers it.",
    success: {
      title: "Message Delivered",
      description: "The running agent has the message.",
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
      queued: {
        label: "Waiting for the agent's next step or run",
      },
      hint: {
        label: "Note",
      },
      delivered: {
        label: "Delivered",
      },
    },
  },
  stop: {
    title: "Stop an agent",
    titleShort: "Stop agent",
    description:
      "Stop a running agent's turn and every command it is running. Reuse the name to resume.",
    success: {
      title: "Agent Stopped",
      description: "The turn and its commands have ended.",
    },
    fields: {
      interrupted: {
        label: "Stopped",
      },
      noInterrupt: {
        label: "No active turn",
      },
    },
  },
  list: {
    title: "AI agents",
    titleShort: "AI agents",
    description:
      "List active and saved agents. Use --name=<name> --lines=0 to retrieve the latest final reply without the transcript.",
    success: {
      title: "Agents Listed",
      description: "Loaded running and saved agents.",
    },
    fields: {
      agents: {
        label: "Agents",
      },
      noAgents: {
        label: "No named agents yet.",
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
  follow: {
    title: "Follow agents",
    description:
      "Stream agent events as JSON lines in the CLI. Use poll mode to replay events by cursor on any surface.",
    since: "After cursor",
    sinceDescription:
      "Use the last returned cursor to resume. Use 0 to replay from the beginning.",
    before: "Before cursor",
    beforeDescription:
      "Read the events before this cursor. Use “end” for the newest ones.",
    earlierCursor: "Earlier cursor",
    showEarlier: "Show earlier",
    noEvents: "No events yet.",
    poll: "Poll once",
    pollDescription: "Return one page and its next cursor, then exit.",
    events: "Events",
    cursor: "Cursor",
    nextCursor: "Next cursor",
    more: "More events available",
    at: "Time",
    type: "Event",
    text: "Message or tool summary",
    readFailed: "The agents' chats could not be read.",
  },
  models: { names: modelTranslations.names },
};

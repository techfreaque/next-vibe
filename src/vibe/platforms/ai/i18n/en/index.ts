export const translations = {
  executeTool: {
    post: {
      title: "Execute Tool",
      titleShort: "Execute Tool",
      dynamicTitle: "Execute: {{toolName}}",
      description:
        "Execute any registered endpoint by name. Pass the tool's name and its input parameters. The target route enforces its own authentication - this endpoint is a universal dispatcher for MCP, AI agents, and automation.",
      container: {
        title: "Tool Execution",
        description: "Route name and input parameters",
      },
      fields: {
        toolName: {
          label: "Tool Name",
          description:
            "The registered tool name or alias to execute (e.g. 'vibe_agent_skills_GET'). Use tool-help to discover available tools. Never 'execute-tool' itself: name the tool the input belongs to.",
          placeholder: "vibe_agent_skills_GET",
        },
        input: {
          label: "Input",
          description:
            "JSON object containing only the named tool's arguments. Run a second tool in a separate call. URL path parameters such as id are extracted from this object.",
        },
        instanceId: {
          label: "Instance ID",
          description:
            'Optional remote instance ID. When set, creates an async task on the remote instance instead of executing locally. Result will be {taskId, status:"pending"}.',
        },
        callbackMode: {
          label: "Callback Mode",
          description:
            "OMIT for normal tool calls - result is returned synchronously, loop continues. Only set when you need async: 'wait' - wait synchronously for the result. 'detach' - fire-and-forget, returns {taskId}, use await-task later. 'wakeUp' - fire-and-forget, result auto-injected when ready, do NOT call await-task. 'endLoop' - ends your turn with this call: you never see the result and cannot write anything after it. 'approve' - requires user confirmation before executing.",
        },
      },
      response: {
        result:
          "The result data returned by the target route. On failure this field is absent - the response itself will be an error.",
        resultLabel: "Result",
      },
      errors: {
        validation: {
          title: "Validation Error",
          description: "toolName or input parameters are invalid",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required to call this endpoint",
        },
        forbidden: {
          title: "Forbidden",
          description: "Access denied",
        },
        toolDeniedHere: {
          title:
            "{{toolName}} is not available in this thread. Call the tools in your tool list directly.",
        },
        toolPrivateChatOnly: {
          title:
            "Everyone can read this chat, so {{toolName}} does not run here. Tell the user in one sentence that this works only in a private chat.",
        },
        toolNotInSkill: {
          title:
            '{{toolName}} is not in the tool list of the {{skill}} skill, even if an earlier turn of this chat used it. This skill can use: {{tools}}. Only the user can change that: pick another skill, or edit this one, turn the tool on under "Tools" and press "Save & Use". Tell them that instead of trying another way.',
        },
        toolNotInSlot: {
          title:
            '{{toolName}} is switched off in the tool settings the user saved for the {{skill}} skill ("Override tool settings for this slot"). This chat can use: {{tools}}. Only the user can change that: edit the saved skill, turn the tool on under "Tools" and press "Save & Use". Tell them that instead of trying another way.',
        },
        inputFixedForRun: {
          title:
            "{{toolName}} is held to fixed values in this run. Call it again with: {{values}}.",
        },
        toolNotInRun: {
          title:
            "{{toolName}} is not in this run's tool list. This run can use: {{tools}}.",
        },
        guardrailForbiddenTool: {
          title:
            'Blocked by skill guardrail (forbidden tool): "{{toolName}}" cannot be called. Reason: {{reason}}',
          defaultReason: "This tool is forbidden by the active skill.",
        },
        guardrailRequiredOrder: {
          title:
            'Blocked by skill guardrail (required order): "{{toolName}}" can only run after "{{requiredTool}}" succeeds in this turn. Reason: {{reason}}',
          defaultReason:
            'Call "{{requiredTool}}" first in this turn before calling this tool.',
        },
        guardrailForbiddenArgPattern: {
          title:
            'Blocked by skill guardrail (forbidden argument pattern): "{{toolName}}" matched forbidden pattern "{{pattern}}" on field "{{field}}". Reason: {{reason}}',
          defaultReason:
            "The tool arguments violate a forbidden pattern rule on the active skill.",
        },
        guardrailVerbatimFragment: {
          title:
            'Blocked by skill guardrail (verbatim check): "{{toolName}}" must include the protected fragment "{{label}}" unchanged. Reason: {{reason}}',
          defaultReason:
            "Protected text fragments must appear verbatim without paraphrasing.",
        },
        pickedMediaModel: {
          title:
            "{{picked}} is the model the user picked for this, and only the user can switch to another one. Nothing ran and nothing was charged. Nobody can approve a switch here, so stop and use no other model: your answer says what {{picked}} cannot do, and that {{requested}} could do it for about {{credits}} credits if the user picks it.",
        },
        emptyInput: {
          title:
            '{{error}} Your call sent no input. Put the arguments of {{toolName}} inside input: {"toolName": "{{toolName}}", "input": { ... }}.',
        },
        onConnectedInstance: {
          title:
            '{{error}} Your connected instance {{instanceId}} has this tool. Call it there: {"toolName": "{{instanceId}}__{{toolName}}", "input": { ... }}.',
        },
        notFound: {
          title: "Tool Not Found",
          description: "No registered tool matches the given toolName",
          // `title` is the definition's declared NOT_FOUND label and renders
          // param-free there, so the tool name gets its own key.
          detail:
            'Tool "{{toolName}}" not found. Do not retry this call — check available tools with tool-help.',
        },
        remoteFailed: {
          title: "Remote tool failed: {{message}}",
          description: "The remote instance rejected or failed the call",
          detail: 'Remote tool "{{toolName}}" failed: {{message}}',
        },
        resultChannelLost: {
          detail:
            'No local server at {{hubUrl}} to receive the result of "{{toolName}}" from {{instanceId}} ({{detail}}). Start it first (`vibe dev`, or `vibe --hermes dev` for Hermes), then retry.',
        },
        peerOffline: {
          detail:
            'Instance "{{instanceId}}" is offline: it has no open connection to this server, so "{{toolName}}" was not sent. Start or reconnect that instance, then retry.',
        },
        peerLost: {
          detail:
            'Instance "{{instanceId}}" went offline before "{{toolName}}" returned a result, so the result will not arrive. Start or reconnect that instance, then retry.',
        },
        remoteDeadline: {
          detail:
            'Instance "{{instanceId}}" sent no result for "{{toolName}}" before the deadline. The call was stopped; retry it, or check that instance.',
        },
        instanceNotConnected: {
          detail:
            'No connected instance "{{instanceId}}". Drop instanceId to run "{{toolName}}" here, or use an instance id from your connections.',
        },
        remoteToolNotFound: {
          detail:
            'Tool "{{toolName}}" is not available on instance "{{instanceId}}". Check available tools on that instance with tool-help (pass instanceId: "{{instanceId}}").',
        },
        server: {
          title: "Execution Error",
          description: "The target route encountered a server error",
        },
        network: {
          title: "Network Error",
          description: "Network error during tool execution",
        },
        unknown: {
          // `title` is a declared errorTypes label and renders param-free, so
          // the cause lives in `detail` instead.
          title: "Unknown Error",
          description: "An unexpected error occurred during execution",
          detail: "Unknown error during execution: {{error}}",
        },
      },
      success: {
        title: "Tool Executed",
        description: "The tool was executed successfully",
      },
      widget: {
        enterToolName: "Enter a tool name to load its form.",
        resolving: "Resolving endpoint…",
        unknownTool: "Unknown tool: {{toolName}}",
      },
      actions: {
        confirm: "Confirm",
        cancel: "Cancel",
      },
    },
  },
  dismissTask: {
    post: {
      title: "Dismiss Task",
      titleShort: "Dismiss",
      description:
        "Cancel a pending wakeUp revival. The tool keeps running in the background but the thread unblocks immediately. The result is silently discarded when the tool completes.",
      errors: {
        validation: {
          title: "Validation Error",
          description: "callId is required",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        forbidden: {
          title: "Forbidden",
          description: "Access denied",
        },
        notFound: {
          title: "Not Found",
          description: "No pending call found for this callId",
        },
        server: {
          title: "Server Error",
          description: "Failed to dismiss the pending call",
        },
        network: {
          title: "Network Error",
          description: "Network error while dismissing task",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
      },
      success: {
        title: "Task Dismissed",
        description: "Thread unblocked. Tool continues in the background.",
      },
    },
  },
  cancelTool: {
    post: {
      title: "Cancel Tool Call",
      titleShort: "Cancel Tool",
      description:
        "Interrupt a single in-flight tool call by its callId while it is still running. The call stops and returns an error as its result; the turn and any sibling parallel tool calls keep running.",
      errors: {
        validation: {
          title: "Validation Error",
          description: "callId is required",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        forbidden: { title: "Forbidden", description: "Access denied" },
        notFound: {
          title: "Not Found",
          description: "No in-flight call for this callId",
        },
        server: {
          title: "Server Error",
          description: "Failed to cancel the tool call",
        },
        network: {
          title: "Network Error",
          description: "Network error while cancelling",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
      },
      success: {
        title: "Tool Call Cancelled",
        description: "The running tool call was interrupted.",
      },
    },
  },
  detachCall: {
    post: {
      title: "Detach Tool Call",
      titleShort: "Detach Call",
      description:
        "Upgrade a still-running tool call to detached by its callId: it keeps running in the background, its result is discarded, and the turn is unblocked now. Use resume-when-done instead if you need the result.",
      errors: {
        validation: {
          title: "Validation Error",
          description: "callId is required",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        notOwner: {
          title:
            "This call belongs to another user. You can only detach your own calls.",
        },
        forbidden: { title: "Forbidden", description: "Access denied" },
        notFound: {
          title: "Not Found",
          description: "No in-flight call for this callId",
        },
        server: {
          title: "Server Error",
          description: "Failed to detach the tool call",
        },
        network: {
          title: "Network Error",
          description: "Network error while detaching",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
      },
      success: {
        title: "Tool Call Detached",
        description:
          "The call continues in the background; its result is discarded.",
      },
    },
  },
  resumeWhenDone: {
    post: {
      title: "Move Tool Call to Background",
      titleShort: "Background Tool",
      description:
        "Let a still-running tool call finish in the background by its callId. The turn ends and the thread revives with the result when the work completes.",
      errors: {
        validation: {
          title: "Validation Error",
          description: "callId is required",
        },
        unauthorized: {
          title: "Unauthorized",
          description: "Authentication required",
        },
        forbidden: { title: "Forbidden", description: "Access denied" },
        notFound: {
          title: "Not Found",
          description: "No in-flight call for this callId",
        },
        server: {
          title: "Server Error",
          description: "Failed to background the tool call",
        },
        network: {
          title: "Network Error",
          description: "Network error while backgrounding",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
      },
      success: {
        title: "Tool Call Backgrounded",
        description: "The tool call continues in the background.",
      },
    },
  },
  tools: {
    // Translations moved to system/help/get - see system/help/i18n/en/index.ts
    get: {
      title: "Tool Help - Discover Available Tools",
      description:
        "Search and discover all AI tools available to you. Use query to search by name, description, or alias. Use category to filter by tool category. Returns tool names, descriptions, aliases, and metadata.",
      category: "AI Tools",
      tags: {
        tools: "tools",
      },
    },
  },
  executor: {
    errors: {
      toolNotFound: "Tool not found: {{toolName}}",
      paymentRefusedStop:
        "{{refusal}} Do not call {{toolName}} again in this reply. Tell the user it needs more credits and finish the answer without it.",
      paymentRefusedSkip:
        "Not run: {{toolName}} was already refused for missing credits in this reply. Tell the user it needs more credits and finish the answer without it.",
      parameterValidationFailed: "Parameter validation failed: {{errors}}",
      executionFailed: "Tool execution failed",
    },
  },
  factory: {
    errors: {
      executionFailed: "Tool execution failed",
    },
    descriptions: {
      noParametersRequired: "No parameters required for this endpoint",
    },
  },
  converter: {
    constants: {
      examplePrefix: "\n\nExample: ",
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
      space: " ",
      endpointForPrefix: "Endpoint for ",
      hiddenPlaceholder: "[hidden]",
    },
  },
  discovery: {
    constants: {
      underscore: "_",
      dollarOne: "$1",
      dollarTwo: "$2",
    },
  },
  registry: {
    errors: {
      initializationFailed: "Tool registry initialization failed",
    },
  },
};

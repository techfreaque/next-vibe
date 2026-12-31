export const translations = {
  category: "Agent",
  tags: {
    policy: "Usage Policy",
  },
  sources: {
    "claude-code": "Claude Code",
    codex: "Codex",
    "antigravity-google": "Antigravity (Google)",
    "antigravity-claude": "Antigravity (Claude)",
  },
  overrideModes: {
    "free-today": "Free today (until midnight)",
    "burn-until-reset": "Burn until reset",
    pause: "Pause source",
    clear: "Clear override",
    none: "None",
  },
  reasons: {
    eligible: "Eligible",
    paused: "Paused",
    unknown: "Quota unknown",
    exhausted: "Exhausted",
    reserve: "Owner reserve",
    pace: "Over pace",
    source_weekly_budget: "Source weekly budget reached",
    source_run_budget: "Run value cap exceeded",
    grant_required: "User grant required",
    grant_denied: "User grant disabled",
    grant_weekly_budget: "User weekly budget reached",
    raw_host_tools_forbidden: "Host tools require owner",
  },
  windows: {
    weekly: "Weekly",
    fiveHour: "Five-hour",
  },
  settings: {
    get: {
      title: "Rules for your own subscriptions",
      titleShort: "Subscription rules",
      description:
        "How fast automatic runs may use up your Claude, Codex and Antigravity subscriptions, how much stays for you and who else may use them.",
      success: {
        title: "Usage Policies Loaded",
        description: "Loaded source pacing policies and user grants.",
      },
      fields: {
        refresh: {
          label: "Refresh provider quotas",
          description:
            "Request fresh Codex and Antigravity snapshots before evaluating pacing.",
        },
        policies: { label: "Source policies" },
        grants: { label: "User source grants" },
        recommend: { label: "Recommended autonomous source" },
        recommendOwnerInteractive: { label: "Recommended owner source" },
        evaluatedAt: { label: "Evaluated at" },
      },
      widget: {
        back: "Back",
        refreshButton: "Refresh",
        editPolicy: "Change rule",
        setOverride: "Make an exception",
        manageGrants: "People",
        configuredSources: "Configured sources",
        activeOverrides: "Exceptions right now",
        grantedUsers: "Other people",
        recommendedLabel: "Automatic runs use now",
        ownerRecommendedLabel: "Best for you right now",
        unavailable: "Unavailable",
        usedTargetSummary: "{{used}}% used, {{target}}% planned by now",
        usedNoTargetSummary: "{{used}}% used",
        ceilingSummary: "Autonomous ceiling {{ceiling}}%",
        reserveValue: "{{percent}}%",
        resetDayReserveValue: "{{percent}}% on the last day",
        burnHoursValue: "No brake in the last {{hours}} hours",
        overrideActive: "{{mode}} until {{expiresAt}}",
        overrideNone: "None",
        budgetsSummary: "Weekly {{weekly}} · Per run {{perRun}}",
        noLimit: "No cap",
        hostToolsNotice:
          "These people may use the models. The server and its files stay closed to them.",
        emptyGrants: "Nobody else yet",
        grantAllowed: "Allowed",
        grantDenied: "Denied",
        grantBudget: "Weekly value cap: {{budget}}",
        noGrantsYet:
          "Only you use your subscriptions until you add somebody under “People”.",
        pausedLabel: "Paused",
        enabledLabel: "Spread over the week",
        disabledLabel: "Not spread",
        timezoneLabel: "Timezone",
        resetsAtLabel: "Resets at",
        statusLabel: "Status",
        reserveLabel: "Kept for you",
        overrideLabel: "Exception right now",
        budgetsLabel: "Spending limits",
      },
    },
    put: {
      title: "Change the rule for a subscription",
      titleShort: "Change rule",
      description:
        "Configure pacing, owner reserve, reset-day reserve, end-window burn hours, timezone, and optional USD budgets for a source.",
      success: {
        title: "Source Policy Saved",
        description: "Updated pacing and budget policy for the source.",
      },
      submit: "Save rule",
      fields: {
        source: {
          label: "Subscription",
          description:
            "Subscription or provider source identifier (for example claude-code, codex, antigravity-google, antigravity-claude).",
        },
        enabled: {
          label: "Spread over the week",
          description:
            "Pace autonomous usage evenly across the weekly and five-hour windows. When off, no owner reserve is kept either.",
        },
        reservePercent: {
          label: "Kept for you (%)",
          description:
            "Percentage kept back for direct owner interactive requests (0-100).",
        },
        resetDayReservePercent: {
          label: "Kept for you on the last day (%)",
          description:
            "Optional lower reserve percentage applied after local midnight on the weekly reset day.",
        },
        burnHours: {
          label: "Hours without a brake at the end",
          description:
            "Hours before weekly reset when linear pacing lifts up to the owner reserve (0-168).",
        },
        timezone: {
          label: "Owner Timezone",
          description:
            "IANA timezone used for local midnight override expiry and reset-day reserve (for example Europe/Vienna).",
        },
        maxValuePerRunUsd: {
          label: "Max Value Per Run (USD)",
          description:
            "Optional ceiling on the list-price value of each run, in USD.",
        },
        weeklyBudgetUsd: {
          label: "Weekly Value Budget (USD)",
          description:
            "Optional weekly monetary/value budget cap in USD for this source.",
        },
      },
    },
  },
  override: {
    post: {
      title: "Set Source Override",
      titleShort: "Source Override",
      description:
        "Temporarily override source pacing with free-today, burn-until-reset, pause, or clear the active override.",
      success: {
        title: "Override Updated",
        description: "Source pacing override updated.",
      },
      submit: "Apply Override",
      cleared: "Override cleared for {{source}}.",
      applied: "Override {{mode}} active for {{source}} until {{expiresAt}}.",
      fields: {
        source: {
          label: "Source",
          description: "Source to apply or clear the override on.",
        },
        mode: {
          label: "Override Mode",
          description:
            "free-today expires at local midnight or reset; burn-until-reset expires at weekly reset; pause blocks all calls; clear removes the override.",
        },
        override: { label: "Active override" },
        timezone: { label: "Timezone" },
      },
      errors: {
        burnRequiresReset:
          "Cannot set burn-until-reset for {{source}}: no active future weekly reset timestamp is available. Refresh usage first.",
      },
    },
  },
  grants: {
    get: {
      title: "User Source Grants",
      titleShort: "User Grants",
      description:
        "List per-user source access grants and optional weekly value budgets.",
      success: {
        title: "Grants Loaded",
        description: "Loaded per-user source grants.",
      },
      fields: {
        userId: {
          label: "User ID",
          description: "Optional user UUID filter.",
        },
        source: {
          label: "Source",
          description: "Optional source filter.",
        },
        grants: { label: "Grants" },
      },
      widget: {
        back: "Back",
        addGrant: "Set Grant",
        revoke: "Revoke",
        empty: "No matching user grants found.",
        hostToolsNotice:
          "Grants permit subscription/source model access only; raw host tools and repository options remain owner-only.",
      },
    },
    put: {
      title: "Set User Source Grant",
      titleShort: "Set Grant",
      description:
        "Grant or deny a specific user access to a source with an optional weekly USD value budget. Never unlocks raw host tools.",
      success: {
        title: "Grant Saved",
        description: "Saved per-user source grant.",
      },
      submit: "Save Grant",
      fields: {
        userId: {
          label: "User ID",
          description: "UUID of the local user receiving this source grant.",
        },
        source: {
          label: "Source",
          description: "Source identifier (for example claude-code or codex).",
        },
        allowed: {
          label: "Allowed",
          description:
            "Allow or explicitly deny this user access to the source.",
        },
        weeklyValueBudgetUsd: {
          label: "Weekly Value Budget (USD)",
          description:
            "Optional weekly USD list-value budget for this user on this source.",
        },
      },
      errors: {
        userNotFound: "User {{userId}} was not found.",
      },
    },
    delete: {
      title: "Delete User Source Grant",
      titleShort: "Delete Grant",
      description: "Remove a per-user source grant.",
      success: {
        title: "Grant Deleted",
        description: "Removed the per-user source grant.",
      },
      submit: "Delete Grant",
      fields: {
        userId: {
          label: "User ID",
          description: "UUID of the user whose grant to remove.",
        },
        source: {
          label: "Source",
          description: "Source identifier of the grant to remove.",
        },
        deleted: { label: "Deleted" },
      },
    },
  },
  errors: {
    unknownSource:
      "Unknown usage policy source '{{source}}'. Valid sources: {{validSources}}.",
    policyUnavailable:
      "The source policy could not be read. Try again after the policy store is available.",
    validation: {
      title: "Validation Error",
      description:
        "Check the source, pacing values, timezone, or grant inputs.",
    },
    unauthorized: {
      title: "Unauthorized",
      description: "Sign in as an instance owner to manage usage policies.",
    },
    forbidden: {
      title: "Forbidden",
      description: "Only instance owners can view or edit usage policies.",
    },
    notFound: {
      title: "Not Found",
      description: "The requested user or policy record was not found.",
    },
    internal: {
      title: "Policy Error",
      description: "Could not read or save the usage policy.",
    },
    network: {
      title: "Network Error",
      description: "Unable to reach the server.",
    },
    unknown: {
      title: "Unknown Error",
      description: "An unexpected error occurred.",
    },
    unsaved: {
      title: "Unsaved Changes",
      description: "Unsaved changes conflict detected.",
    },
    conflict: {
      title: "Conflict",
      description: "A conflicting update occurred.",
    },
    admission: {
      paused:
        "{{model}} ({{source}}) is paused by override until {{overrideExpiry}}. {{details}}",
      exhausted:
        "{{model}} ({{source}}) {{window}} quota is exhausted ({{used}}% used, resets {{resetsAt}}). {{details}}",
      reserve:
        "{{model}} ({{source}}) {{window}} quota reached the owner reserve ({{used}}% used, {{reserve}}% reserve, target {{target}}, resets {{resetsAt}}). Direct owner interactive requests may still use the reserve. {{details}}",
      pace: "{{model}} ({{source}}) {{window}} quota is ahead of pace ({{used}}% used vs {{target}} target, {{reserve}}% reserve, resets {{resetsAt}}). Autonomous runs can start again from {{resumesAt}}. {{details}}",
      sourceWeeklyBudget:
        "{{model}} ({{source}}) reached its weekly budget ({{usedUsd}} / {{budgetUsd}}). {{details}}",
      sourceRunBudget:
        "{{model}} ({{source}}) exceeds its per-run value cap ({{estimatedUsd}} > {{maxUsd}}). {{details}}",
      grantRequired:
        "{{model}} ({{source}}) requires an explicit owner source grant for your account.",
      grantDenied:
        "Your account's access to {{model}} ({{source}}) is disabled by owner policy.",
      grantWeeklyBudget:
        "Your weekly value budget for {{model}} ({{source}}) is reached ({{usedUsd}} / {{budgetUsd}}).",
      rawHostToolsForbidden:
        "{{model}} ({{source}}) cannot unlock raw host tools for non-owner accounts.",
      overrideDetail: "Active override: {{mode}} until {{expiresAt}}.",
      noOverrideDetail: "Active override: none.",
      unavailable: "unavailable",
    },
    noEligibleRoute: {
      header:
        "No installed native subscription is eligible right now: {{summary}}",
      notInstalled: "{{source}}: CLI not installed",
      candidateDetail:
        "{{source}}: {{reason}} (used {{used}}, target {{target}}, reserve {{reserve}}%, override {{override}})",
    },
  },
};

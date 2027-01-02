export const translations = {
  figureNames: {
    fiveHourQuotas: "Five-hour AI plan quotas",
    weeklyQuotas: "Weekly AI plan quotas",
  },
  tags: { providers: "AI providers" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Remove key",
    models: "Models: {{count}}.",
    more: "More providers: {{group}}",
    connected: "Connected",
    title: "AI providers",
    description:
      "See every AI provider in one place: sign-ins, quotas, API keys and balances, with what needs attention first.",
    refresh: "Check again",
    refreshDescription:
      "Ask every provider again instead of using readings from the last minute.",
    subscriptions: "Coding subscriptions on this server",
    subscriptionsHint:
      "Claude, Codex and Antigravity accounts that agents of the administrator run on.",
    servers: "Own AI servers",
    facts: "Location and agreement",
    editFacts: "Location and agreement",
    quotas: "Quotas",
    keys: "API keys",
    writable: "Keys can be saved here",
    attention: "Needs attention",
    rules: "Usage rules",
    back: "Back",
    signedOut: "Signed out",
    signedIn: "Signed in",
    signIn: "Sign in",
    signInAgain: "Sign in again",
    addAccount: "Add account",
    addKey: "Add key",
    replaceKey: "Replace key",
    topUp: "Top up",
    moreActions: "More for {{name}}",
    openAccount: "Open account",
    readOnly:
      "This server reads its keys from its environment. Change them there.",
    balance: "Balance {{amount}}",
    credits: "{{amount}} credits",
    lowBelow: "Low at {{amount}} or less",
    pausedUntil: "Skipped until {{time}}",
    asOf: "As of {{time}}",
    search: "Search by provider or what it offers",
    noMatch: "No provider matches your search.",
    states: {
      removed: "Removed, used until the next restart",
      rejected: "Key rejected",
      empty: "Balance used up",
      paused: "Refused by the provider",
      low: "Balance low",
      unreachable: "Could not be reached",
      restart: "Saved, active after a restart",
      working: "Works",
      saved: "Saved, not tested",
      missing: "No key",
    },
  },
  key: {
    remove: {
      done: "Key removed. Restart the server so that it stops using it.",
      submit: "Remove key",
      description:
        "The key is deleted here. After the next restart, models that only this provider runs no longer answer. The key itself stays valid with the provider until you delete it there.",
      title: "Remove provider key",
    },
    bringsSome: "Models this key brings: {{count}}, among them {{models}}.",
    brings: "This key brings: {{models}}.",
    title: "Provider key",
    description:
      "Check an API key with the provider and save it. A rejected key is not saved.",
    envKey: "Setting",
    envKeyDescription: "Name of the key's setting, such as OPENROUTER_API_KEY.",
    apiKey: "API key",
    apiKeyDescription: "Checked with a free request before it is saved.",
    provider: "Provider",
    checked: "Checked by the provider",
    balance: "Balance",
    submit: "Check and save",
    checking: "Checking the key…",
    saved: "Key saved.",
    savedWorks: "{{provider}} accepted the key. It is saved.",
    savedUnchecked:
      "The {{provider}} key is saved. This provider has no free check, so the first request will show whether it works.",
    restart: "Restart the server to use it.",
    restartInSetup:
      "The server restarts at the end of the setup and then uses it. You do not have to do anything now.",
    getKey: "Get a key from {{provider}}",
    errors: {
      unknownProvider: "There is no provider with this setting.",
      rejected:
        "{{provider}} rejected this key. Nothing was changed. Check that you copied all of it.",
    },
  },
  accounts: {
    title: "Claude accounts",
    description:
      "List the Claude accounts agents can use, with each one's quota and which account the next run takes.",
    intro:
      "Each run uses the account that has to be used fastest to reach 100% by its weekly reset. A running conversation stays on its account while its cache is warm.",
    refresh: "Measure again",
    refreshDescription:
      "Check accounts whose last measurement is at least an hour old. This costs one short reply per account. A reading from before a reset is checked at once.",
    account: "Account",
    email: "Email",
    main: "Main account",
    numbered: "Account {{number}}",
    add: "Add account",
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
      noCli: "{{provider}} is not installed on this machine. Install it first.",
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
      "Measure Antigravity now. Check Claude Code and Codex if their last measurement is at least an hour old. A reading from before a reset is checked at once.",
    weekly: "Weekly",
    fiveHour: "Five hours",
    capturedAt: "Snapshot time",
    snapshotAgeHours: "Snapshot age in hours",
    stale: "Stale snapshot",
    probeError: "Last quota check failed",
    recommend: "Recommended provider",
    unavailable: "Unavailable",
    windowSummary:
      "{{title}} · {{used}}% used · target {{target}} · resets {{reset}}",
    windowReset: "{{title}} · reset, not measured yet",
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
  errors: {
    validation: {
      title: "Check your input",
      description: "A value is missing or not valid.",
    },
    network: {
      title: "No connection",
      description: "The server could not be reached.",
    },
    unauthorized: {
      title: "Not signed in",
      description: "Sign in to manage providers.",
    },
    forbidden: {
      title: "No access",
      description: "Only admins can manage providers.",
    },
    notFound: {
      title: "Not found",
      description: "This provider does not exist.",
    },
    server: {
      title: "Server error",
      description: "The providers could not be loaded or saved.",
    },
    unknown: {
      title: "Unknown error",
      description: "Something unexpected went wrong.",
    },
    unsavedChanges: {
      title: "Unsaved changes",
      description: "You have changes that are not saved.",
    },
    conflict: {
      title: "Conflict",
      description:
        "The settings changed in the meantime. Reload and try again.",
    },
  },
};

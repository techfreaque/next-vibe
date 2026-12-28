export const translations = {
  tags: { providers: "AI providers" },
  list: {
    title: "AI providers",
    description:
      "See every AI provider in one place: sign-ins, quotas, API keys and balances, with what needs attention first.",
    refresh: "Check again",
    refreshDescription:
      "Ask every provider again instead of using readings from the last minute.",
    subscriptions: "Subscriptions",
    quotas: "Quotas",
    keys: "API keys",
    writable: "Keys can be saved here",
    attention: "Needs attention",
    rules: "Usage rules",
    back: "Back",
    notInstalled: "Not installed on this server",
    signedOut: "Signed out",
    signedIn: "Signed in",
    signIn: "Sign in",
    signInAgain: "Sign in again",
    addAccount: "Add account",
    addKey: "Add key",
    replaceKey: "Replace key",
    openAccount: "Open account",
    readOnly:
      "This server reads its keys from its environment. Change them there.",
    balance: "Balance {{amount}}",
    credits: "{{amount}} credits",
    lowBelow: "Low below {{amount}}",
    pausedUntil: "Skipped until {{time}}",
    asOf: "As of {{time}}",
    states: {
      rejected: "Key rejected",
      empty: "Balance used up",
      paused: "Refused by the provider",
      low: "Balance low",
      unreachable: "Could not be reached",
      restart: "Saved, active after a restart",
      working: "Works",
      saved: "Saved, no free check",
      missing: "No key",
    },
  },
  key: {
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
    saved: "Key saved.",
    savedWorks: "{{provider}} accepted the key. It is saved.",
    savedUnchecked:
      "The {{provider}} key is saved. This provider has no free check, so the first request will show whether it works.",
    restart: "Restart the server to use it.",
    getKey: "Get a key from {{provider}}",
    errors: {
      unknownProvider: "There is no provider with this setting.",
      rejected:
        "{{provider}} rejected this key. Nothing was changed. Check that you copied all of it.",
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

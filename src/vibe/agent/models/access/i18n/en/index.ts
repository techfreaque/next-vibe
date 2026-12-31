export const translations = {
  title: "Approved models",
  description:
    "Choose which AI models people may use, for everyone or by role, and which ones start when nobody picks a model.",
  revision: "Version of these settings",
  saved: "Saved. It applies to every new request.",
  unsaved: "Not saved yet",
  scope: {
    title: "Which models may people use?",
    all: "All models that run here",
    allHint: "New models are available as soon as a provider offers them.",
    selected: "Only the ones I choose",
    selectedHint:
      "Applies to chat, API, agents, pictures and sound, and to administrators too. You can open each model to certain roles only.",
  },
  kinds: {
    chat: "Chat",
    image: "Pictures",
    video: "Video",
    music: "Music",
    voice: "Reading aloud",
    transcription: "Dictation",
    sound: "Sound effects",
    enlarge: "Enlarging pictures and videos",
    search: "Search in notes and files",
  },
  defaults: {
    title: "Default models",
    hint: "They start when a person has not picked a model.",
    automatic: "Automatic: {{model}}",
    none: "No approved model",
    search: "Search models",
  },
  list: {
    title: "Models",
    search: "Search by model or provider",
    allKinds: "All",
    provider: "Provider",
    allProviders: "All providers",
    approvedOnly: "Approved only",
    count: "{{approved}} of {{total}} approved",
    approveShown: "Approve all shown",
    removeShown: "Remove all shown",
    approve: "Approve {{model}}",
    everyone: "Everyone",
    mixed: "Different per model",
    whoShown: "Who may use the approved models shown",
    who: "Who may use {{model}}",
    noProvider: "No key for a provider of this model",
    empty: "No model matches your search.",
    nothingRuns: "No model runs here yet",
    nothingRunsHint: "Connect a provider first. Its models then appear here.",
    connect: "Connect a provider",
    showMore: "Show {{count}} more",
  },
  save: {
    title: "Save approved models",
    description:
      "Set which models people may use and the default models. Leave out what should stay as it is.",
    submit: "Save",
    discard: "Discard",
    onlyApproved:
      "True: only the approved models run. False: every model that runs here is allowed.",
    approved:
      "The complete list of approved models. No roles means everyone may use it.",
    defaults:
      "Model id per job (chat, image, video, music, voice, transcription). Null goes back to automatic.",
    expectedRevision:
      "Version you read before. The save stops when somebody changed the settings since.",
  },
  errors: {
    chatApprovalNeeded:
      "New chats need a model that everyone may use. Approve a chat model for everyone in the list below.",
    invalid: "Check the models you chose.",
    failed: "The settings could not be loaded or saved. Try again.",
    adminsOnly: "Only administrators can change this.",
    changed:
      "Somebody changed these settings in the meantime. Reload the page and try again.",
    unknownModel: "There is no model called {{model}} here.",
    nothingApproved: "Approve at least one model first.",
    defaultNotApproved:
      "{{model}} cannot be a default: approve it for everyone first.",
    chatDefaultNeeded:
      "New chats need a model that everyone may use. Pick one as default for chat.",
  },
};

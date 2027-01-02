export const translations = {
  title: "Story imports",
  description:
    "Track indexing, search passages, and preview canon suggestions from imported stories.",
  uploadDescription:
    "Choose a UTF-8 Markdown or plain text file up to 1 MiB. Enter its name with the extension.",
  indexDescription:
    "Index the next batch of passages. You can resume from this project's Knowledge files.",
  fields: {
    folder: "Project folder",
    file: "Story file",
    name: "File name with extension",
    page: "Page",
    query: "Search story passages",
    indexed: "Passages already indexed",
  },
  errors: {
    invalid:
      "The file has no readable text. Choose a UTF-8 file with text in it, up to 1 MiB.",
    invalidName:
      "End the file name in .md, .markdown or .txt. It cannot start with a dot or contain quotes, slashes or two dots in a row.",
    denied: "You need permission to manage this project.",
    missing: "This project or imported source is unavailable.",
    changed:
      "The passage layout changed. Remove and import the source again to rebuild the index.",
    failed: "Could not update the story import.",
  },
  ui: {
    saved: "Story import updated.",
    back: "Back",
    upload: "Import story",
    saving: "Saving story…",
    duplicate:
      "These bytes are already in this project. Previously indexed passages were reused.",
    progress: "{{indexed}} of {{total}} passages indexed",
    estimate: "Estimated indexing cost: {{credits}} credits",
    open: "View source",
    continue: "Index next batch",
    indexing: "Indexing passages…",
    download: "Download original",
    passages: "Indexed passages",
    suggestions: "Canon suggestions",
    noSuggestions:
      "No new canon annotations on this page. Use lines like Character: Iona: Keeps the lighthouse to propose facts.",
    lines: "Lines {{first}}–{{last}}",
    current: "Current: {{value}}",
    proposed: "Suggested: {{value}}",
    empty: "No stories imported yet.",
    search: "Search",
    noMatches: "No passages match this search.",
    previous: "Previous",
    next: "Next",
  },
};

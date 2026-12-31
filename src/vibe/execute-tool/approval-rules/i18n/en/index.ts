export const translations = {
  title: "Always ask first",
  description:
    "Choose the tools the AI may only use after a person says yes. Nobody can switch this off for themselves.",
  how: "The AI shows what it wants to do and waits for a yes or no. If it works in the background, the request waits in its chat and the person gets a notification.",
  schedules:
    "A tool somebody scheduled without the AI runs on time and does not ask.",
  add: {
    title: "Add a tool",
    label: "Tool",
    search: "Search tools",
    placeholder: "Choose a tool",
  },
  list: {
    title: "These tools always ask",
    empty: "No tool on the list yet",
    emptyHint:
      "Each person decides in their own chat which tools ask first. Add a tool above to make it ask everybody.",
    everyone: "Everyone",
    who: "Who is asked before {{tool}} runs",
    remove: "Remove {{tool}} from the list",
    gone: "This tool no longer exists",
  },
  save: {
    title: "Save a tool that always asks",
    description:
      "Make one tool ask a person first, for everyone or for some roles, or take it off the list.",
    tool: "Name of the tool",
    asks: "Whether it always asks first",
    roles: "Who is asked. Empty means everyone.",
  },
  saved: "Saved. It applies to the next tool call.",
  refused:
    "{{tool}} only runs here after a person says yes, and nobody can answer in this place. Start it from a chat, where the request appears.",
  unread:
    "The list of tools that always ask first could not be read, so {{tool}} did not run. Try again in a moment.",
  errors: {
    unknownTool: "There is no tool called {{tool}}.",
    adminsOnly: "Only administrators can change this.",
    failed: "That did not work. Try again.",
    invalid: "Choose a tool from the list.",
  },
};

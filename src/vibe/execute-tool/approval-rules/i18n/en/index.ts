export const translations = {
  title: "Always ask first",
  description:
    "Choose the tools the AI may only use after a person says yes. Nobody can switch this off for themselves.",
  how: "The AI shows what it wants to do and waits for a yes or no. If it works in the background, the request waits in its chat and the person gets a notification.",
  schedules:
    "A tool somebody scheduled without the AI runs on time and does not ask.",
  add: {
    title: "Add another tool",
    label: "Tool",
    search: "Search tools",
    placeholder: "Choose a tool",
  },
  list: {
    otherAsks: "{{app}}. The AI asks before it runs.",
    title: "Which tools ask first",
    hint: "Switched on, a tool asks whoever uses it for a yes first. Every change counts at once.",
    asks: "{{tool}} always asks first",
    empty: "No tool on the list yet",
    everyone: "Everyone",
    who: "Who is asked before {{tool}} runs",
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
  refusedUnwatched:
    "{{tool}} needs a person's yes, and nobody is watching this run, so it did not run. Call it in a chat, where the request appears. For a schedule or a background run, a person can allow it beforehand by naming it among the run's allowed tools. An AI cannot give that permission.",
  unread:
    "The list of tools that always ask first could not be read, so {{tool}} did not run. Try again in a moment.",
  errors: {
    unknownTool: "There is no tool called {{tool}}.",
    adminsOnly: "Only administrators can change this.",
    failed: "That did not work. Try again.",
    invalid: "Choose a tool from the list.",
  },
  tools: {
    messenger_send_POST: {
      name: "Send a mail or message",
      asks: "The AI asks before it reaches the recipient.",
    },
    "support-ticket-admin-reply": {
      name: "Reply to a support request",
      asks: "The AI asks before the customer gets the answer.",
    },
    "outreach-send-batch": {
      name: "Send mails to several contacts",
      asks: "The AI asks before the mails go out.",
    },
    "x-post": {
      name: "Post on X",
      asks: "The AI asks before anybody can read the post.",
    },
    "skill-publish": {
      name: "Publish a skill",
      asks: "The AI asks before others can see and use it.",
    },
    "invoice-refund": {
      name: "Refund an invoice",
      asks: "The AI asks before money goes back.",
    },
    "payment-batch-approve": {
      name: "Approve payments",
      asks: "The AI asks before a list of payments is approved.",
    },
    "user-delete": {
      name: "Delete an account",
      asks: "The AI asks before a person's account is gone.",
    },
    "cortex-delete": {
      name: "Delete files",
      asks: "The AI asks before something goes to the trash.",
    },
    "cortex-exec": {
      name: "Run commands on a server",
      asks: "The AI asks before it does something on a connected machine.",
    },
  },
};

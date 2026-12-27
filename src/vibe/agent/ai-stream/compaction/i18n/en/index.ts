export const translations = {
  title: "Shorten chat",
  description: "Choose what to do before older messages become a summary.",
  fields: {
    threadId: "Chat ID",
    id: "Notice ID",
    save: "Save state before shortening",
    sent: "Choice sent",
  },
  notice: {
    title: "This chat is about to be shortened",
    body: "Older messages will become a summary. You can save the working state to Cortex first.",
    threshold: "Shortening threshold: {{tokens}} tokens",
    change: "Change threshold",
    save: "Save state first",
    shorten: "Shorten now",
    saveFailed:
      "The working state could not be saved to Cortex. The chat is still intact.",
    chooseFailed: "Could not send your choice. Try again.",
  },
  tags: {
    chat: "Chat",
  },
};

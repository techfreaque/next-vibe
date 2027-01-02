export const translations = {
  post: {
    title: "Save Media to Cortex",
    titleShort: "Save to Cortex",
    description:
      "Keep a picture, video or recording for good, even if you delete the chat it came from.",
    aiDescription:
      "Keep a generated or uploaded file for good. /gens/ and /uploads/ are automatic collections tied to chats: deleting a chat deletes its media. This tool stores an independent copy of the file and writes a Cortex file that shows it (default folder /documents/media/). Deleting the chat later does not touch the copy. Pass source: a /gens/ or /uploads/ path from cortex-list, or the exact stored file URL (imageUrl, audioUrl, videoUrl) of a file made or uploaded here. Optional path: where the Cortex file goes, under /documents/ or /memories/, ending in .md. Optional title. Not available in incognito chats. Returns path, link (put it into a note to point at the file; it survives a move or a new name) and mediaUrl (use mediaUrl as input for other media tools). Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id. Use the Cortex path to delete the saved copy. To check first, run cortex-preview with change=delete.",
    dynamicTitle: "Saved to {{path}}",
    status: {
      loading: "Saving...",
      done: "Saved",
    },
    tags: {
      cortex: "Cortex",
    },
    fields: {
      source: {
        label: "File to keep",
        description:
          "A /gens/ or /uploads/ path, or the stored file URL of one of your files",
        placeholder: "/gens/images/2026-12/red-fox-...md",
      },
      path: {
        label: "Save as",
        description:
          "Cortex file under /documents/ or /memories/. Empty: /documents/media/<name>.md",
        placeholder: "/documents/media/red-fox.md",
      },
      title: {
        label: "Title",
        description:
          "Heading of the Cortex file. Empty: the prompt or file name",
      },
    },
    submitButton: {
      label: "Save to Cortex",
      loadingText: "Saving...",
    },
    response: {
      path: { content: "Cortex path" },
      link: { content: "Link for notes" },
      mediaUrl: { content: "Media URL" },
      mimeType: { content: "Type" },
      size: { text: "Size" },
    },
    errors: {
      validation: {
        title: "Check the input",
        description: "Pass a /gens/ or /uploads/ path, or a stored file URL",
      },
      network: { title: "Offline", description: "Can't reach the server" },
      unauthorized: { title: "Not logged in", description: "Log in first" },
      forbidden: {
        title: "Not allowed",
        description: "This file can't be saved to your Cortex",
      },
      notFound: {
        title: "File not found",
        description: "The file does not exist or is not yours",
      },
      server: { title: "Server error", description: "Saving failed" },
      unknown: { title: "Error", description: "Something went wrong" },
      unsavedChanges: {
        title: "Unsaved changes",
        description: "Save or discard first",
      },
      conflict: {
        title: "Name taken",
        description: "A Cortex file with this path already exists",
      },
      sourceNotFound:
        "That file was not found. Use a /gens/ or /uploads/ path from cortex-list, or the exact stored file URL of a file you made or uploaded.",
      incognito:
        "Incognito media is never stored in your account. Open the file in a normal chat to keep it.",
      tooLarge: "The file is larger than {{limit}} MB.",
      destinationNotWritable:
        "Save the file under /documents/ or /memories/, for example /documents/media/name.md.",
      destinationExists:
        "{{path}} already exists. Pick another path or leave it empty.",
      storeFailed: "The copy could not be stored. Try again.",
    },
    success: {
      title: "Saved to Cortex",
      description: "The file now stays even if its chat is deleted",
    },
    widget: {
      deleteHint:
        "Use the Cortex path to delete the saved copy. To check first, run cortex-preview with change=delete.",
      keptHint:
        "This copy is yours: deleting the chat it came from does not remove it.",
      open: "Open in Cortex",
    },
  },
};

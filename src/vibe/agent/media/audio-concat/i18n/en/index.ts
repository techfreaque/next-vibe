export const translations = {
  tags: {
    audio: "Audio",
    concat: "Join",
    ai: "AI",
  },
  post: {
    title: "Join Audio Clips",
    titleShort: "Join Audio",
    dynamicTitle: "Join {{count}} clips",
    description:
      "Join several MP3 clips into one file, for an audiobook or a long story. Free.",
    aiDescription:
      "Join 2 to 50 MP3 clips into one MP3 file, in the order given. Use it to turn several text-to-speech parts into one audiobook or story file. Pass audioUrls: the exact audioUrl values of clips made here or uploaded by this user (or a public https link; other people's files are refused). All clips need the same sample rate and channel count, which clips from the same voice always have. Free. Returns audioUrl, durationSeconds and clipCount. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    form: {
      title: "Join audio",
      description: "Paste the clip links in playing order",
    },
    audioUrls: {
      label: "Clips in playing order",
      description:
        "One MP3 link per line, first clip first. Only your own clips: files made or uploaded in your chats or the studio. A public https link works too.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Join clips",
      loadingText: "Joining...",
    },
    response: {
      audioUrl: "Joined file",
      durationSeconds: "Length in seconds",
      clipCount: "Clips joined",
    },
    errors: {
      validation_failed: {
        title: "Check your clips",
        description: "Give between 2 and 50 clip links.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to join audio clips.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Clip not found",
        description: "One of the clips does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while joining the clips.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The clips could not be joined.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      clipUnavailable:
        "Clip {{position}} could not be opened. Use the exact audioUrl of a clip you made or uploaded here.",
      notMp3:
        "Clip {{position}} is not an MP3 file. Only MP3 clips can be joined.",
      formatMismatch:
        "Clip {{position}} is {{found}}, clip 1 is {{expected}}. Join only clips with the same format, for example clips from the same voice.",
      tooLong:
        "The joined file would be {{minutes}} minutes long. The limit is {{limit}} minutes.",
      tooLarge:
        "The clips add up to more than {{limit}} MB. Join fewer clips at once.",
      storeFailed: "The joined file could not be saved. Try again.",
    },
    success: {
      title: "Audio joined",
      description: "Your clips are now one file.",
    },
  },
  widget: {
    format: "{{rate}} Hz, {{channels}}",
    mono: "mono",
    stereo: "stereo",
    clips: "{{count}} clips",
    duration: "{{minutes}}:{{seconds}}",
    free: "Free",
    download: "Download",
    joining: "Joining your clips...",
  },
};

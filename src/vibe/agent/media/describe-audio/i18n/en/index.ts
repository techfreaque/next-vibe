export const translations = {
  tags: {
    audio: "Audio",
    analysis: "Analysis",
    ai: "AI",
  },
  post: {
    title: "Describe Audio",
    titleShort: "Describe Audio",
    dynamicTitle: "Listen: {{filename}}",
    description:
      "Find out what is said or played in a recording, and whether it sounds clean.",
    aiDescription:
      "Listen to an audio file with an audio-capable AI model and get a written description: what is said, voices, music, sounds, plus a quality check (muffled or dull sound, clipping, noise, artifacts, clicks, cut-off words) with timestamps and a one-line verdict. Use it to check text-to-speech clips before joining them with concat_audio. Pass fileUrl: the exact audioUrl of a file made or uploaded here, or a direct HTTP(S) audio link. Use context for what to listen for. Billed by the model's token price. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id. It takes fileUrl and context only: there is no model field, and a call cannot choose another model.",
    fileUrl: {
      label: "Audio URL",
      description:
        "The audio file: an audioUrl or attachment path from this chat, or a direct link to an audio file. A page with a player (Spotify, SoundCloud, YouTube) is not a file.",
    },
    context: {
      label: "What to listen for",
      description: "Optional: guide the check, for example a specific problem",
      placeholder: "Check whether the voice sounds muffled...",
    },
    submitButton: {
      label: "Describe audio",
      loadingText: "Listening...",
    },
    response: {
      text: "Description",
      model: "Model used",
      creditCost: "Credits used",
    },
    errors: {
      authenticatedAudioLink:
        "Upload the audio here, then use its upload link, or provide a direct audio link that opens without signing in.",
      validation_failed: {
        title: "Check the link",
        description: "Give a valid audio link",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the audio model",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to use this tool",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool",
      },
      not_found: {
        title: "Audio not found",
        description: "The audio file was not found or is not yours",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while listening to the audio",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The audio could not be described",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time",
      },
      noVisionModel: "No audio model is set up for this account",
      audioPayloadTooLarge:
        "The audio exceeds the size limit for {{model}}. Upload a smaller file or use a shorter clip.",
      descriptionFailed: "The audio could not be described: {{error}}",
      contentRefused:
        "{{model}} refused to describe this audio. Models that can describe it: {{models}}. Ask the user to pick one as their audio model, then try again.",
      pickedModelUnavailable:
        "Your audio model {{model}} can't run here right now. Models that can describe audio: {{models}}. Pick one and try again.",
      insufficientCredits:
        "Not enough credits. Balance: {{balance}}, needed: {{minimum}}",
      balanceCheckFailed: "Your credit balance could not be checked",
      creditsFailed: "The credits could not be charged",
    },
    success: {
      title: "Audio described",
      description: "Here is what the model heard",
    },
  },
};

export const translations = {
  tags: {
    video: "Video",
    vision: "Vision",
    ai: "AI",
  },
  post: {
    title: "Describe Video",
    titleShort: "Describe Video",
    dynamicTitle: "Describe: {{filename}}",
    description:
      "Find out what happens in a video, in words. The vision model from your settings watches it.",
    aiDescription:
      "Describe a video with the vision model selected in your settings. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id. It takes fileUrl and context only: there is no model field, and a call cannot choose another model.",
    fileUrl: {
      label: "Video URL",
      description:
        "The video file: a videoUrl or attachment path from this chat, or a direct link to an MP4 or WebM file. A page that shows a video (TikTok, YouTube, a post) is not a file.",
    },
    context: {
      label: "Context",
      description: "Optional context to guide the description",
      placeholder: "Describe this video focusing on...",
    },
    submitButton: {
      label: "Describe Video",
      loadingText: "Describing...",
    },
    response: {
      text: "Description",
      model: "Model used",
      creditCost: "Credits used",
    },
    errors: {
      validation_failed: {
        title: "Validation Error",
        description: "Please provide a valid video URL",
      },
      network_error: {
        title: "Network Error",
        description: "Failed to connect to vision service",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "Please sign in to use this feature",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to use this feature",
      },
      not_found: {
        title: "Not Found",
        description: "The video was not found",
      },
      server_error: {
        title: "Server Error",
        description: "An unexpected error occurred during video description",
      },
      unknown_error: {
        title: "Unknown Error",
        description: "An unknown error occurred",
      },
      unsaved_changes: {
        title: "Unsaved Changes",
        description: "Please save your changes before describing",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      noVisionModel: "No video vision model is configured",
      inlineVideoSizeLimit:
        "This video is too large to send to the vision model.",
      descriptionFailed: "Failed to describe the video: {{error}}",
      contentRefused:
        "{{model}} refused to describe this video. Models that can describe it: {{models}}. Ask the user to pick one as their video vision model, then try again.",
      pickedModelUnavailable:
        "Your video model {{model}} can't run here right now. Models that can describe videos: {{models}}. Pick one and try again.",
      insufficientCredits:
        "Insufficient credits. Balance: {{balance}}, required: {{minimum}}",
      balanceCheckFailed: "Failed to check your credit balance",
      unplayableVideo:
        "This file has no playable video picture (audio only, or a video with no frames), so it can't be described. Send an MP4 or WebM with real footage.",
      stillImageNotVideo:
        "This file is a still image, not a video. Use describe_image for pictures.",
      webPageNotVideo:
        "This link returned a web page, not a video file. Pass a direct MP4 or WebM video URL, or ask the user to upload the video.",
      creditsFailed: "Failed to deduct credits",
    },
    success: {
      title: "Video Described",
      description: "The video has been described successfully",
    },
  },
};

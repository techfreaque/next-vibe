export const translations = {
  tags: {
    image: "Image",
    vision: "Vision",
    ai: "AI",
  },
  post: {
    title: "Describe Image",
    titleShort: "Describe Image",
    dynamicTitle: "Describe: {{filename}}",
    description:
      "Find out what a picture shows, in words. The vision model from your settings looks at it.",
    aiDescription:
      "Describe an image with the vision model selected in your settings. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id. It takes fileUrl and context only: there is no model field, and a call cannot choose another model.",
    fileUrl: {
      label: "Image URL",
      description:
        "Required image URL or path. Copy the exact attachment path, Cortex path, imageUrl, or direct HTTP(S) image URL (not a web page) verbatim; do not call describe_image without one.",
    },
    context: {
      label: "Context",
      description: "Optional context to guide the description",
      placeholder: "Describe this image focusing on...",
    },
    submitButton: {
      label: "Describe Image",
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
        description:
          "Upload the image or provide a direct link to a publicly accessible image.",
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
        description: "The image was not found",
      },
      remoteDownloadTimedOut:
        "The image download timed out. Upload the image or provide another direct link to the original file.",
      server_error: {
        title: "Server Error",
        description: "An unexpected error occurred during image description",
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
      noVisionModel: "No image vision model is configured",
      descriptionFailed: "Failed to describe the image: {{error}}",
      contentRefused:
        "{{model}} refused to describe this image. Models that can describe it: {{models}}. Ask the user to pick one as their image vision model, then try again.",
      pickedModelUnavailable:
        "Your image model {{model}} can't run here right now. Models that can describe images: {{models}}. Pick one and try again.",
      insufficientCredits:
        "Insufficient credits. Balance: {{balance}}, required: {{minimum}}",
      balanceCheckFailed: "Failed to check your credit balance",
      creditsFailed: "Failed to deduct credits",
    },
    success: {
      title: "Image Described",
      description: "The image has been described successfully",
    },
  },
};

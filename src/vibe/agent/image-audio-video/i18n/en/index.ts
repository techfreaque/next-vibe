export const translations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Image + Audio to Video",
    titleShort: "Image + Audio",
    description:
      "Turn one image and one audio file into an MP4 video: the image stays on screen for the whole audio. No video model, no cost: the files are only combined. Use it for audiobook chapters, podcasts or songs with cover art. Pass imageUrl and audioUrl: the exact URLs of an image and an audio file made here or uploaded by this user (other people's files and outside links are refused). The video is H.264 + AAC, as long as the audio (max 2 hours); large images are scaled down to 1920 px. Free. Returns videoUrl, durationSeconds, width and height.",
    imageUrl: {
      label: "Image",
      description:
        "Link of the picture to show. Only your own images: made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link of the sound track. The video lasts exactly as long as this audio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Make video",
      loadingText: "Making video...",
    },
    response: {
      videoUrl: "Video",
      durationSeconds: "Length in seconds",
      width: "Width",
      height: "Height",
    },
    errors: {
      validation_failed: {
        title: "Check your files",
        description: "Give one image link and one audio link.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to make a video.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "File not found",
        description: "The image or the audio does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while making the video.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The video could not be made.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      imageUnavailable:
        "The image could not be opened. Use the exact URL of an image you made or uploaded here.",
      audioUnavailable:
        "The audio could not be opened. Use the exact URL of an audio file you made or uploaded here.",
      notImage: "The image file is not a still picture. Use PNG, JPEG or WebP.",
      notAudio: "The audio file has no sound track this tool can read.",
      imageTooLarge: "The image is larger than {{limit}} MB.",
      audioTooLarge: "The audio is larger than {{limit}} MB.",
      tooLong:
        "The audio is {{minutes}} minutes long. The limit is {{limit}} minutes.",
      ffmpegMissing:
        "Video making is not set up on this server yet (ffmpeg is missing).",
      muxFailed: "The video could not be made. Try again.",
      storeFailed: "The video could not be saved. Try again.",
    },
    success: {
      title: "Video ready",
      description: "Your image and audio are now one video.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    size: "{{width}} x {{height}}",
    free: "Free",
    download: "Download",
    working: "Making your video...",
  },
};

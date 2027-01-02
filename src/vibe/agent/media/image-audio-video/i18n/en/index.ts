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
      "Turn a picture and a recording into a video, for a song, a podcast or an audiobook. Free.",
    aiDescription:
      "Turn one image and one audio file into an MP4 video: the image stays on screen for the whole audio. No video model, no cost: the files are only combined. Use it for audiobook chapters, podcasts or songs with cover art. Pass imageUrl and audioUrl: the exact URLs of an image and an audio file made here or uploaded by this user (or a public https link; other people's files are refused). Defaults to the compact still-image preset (10 fps constant frame rate, closed keyframes every 5 s, 128 kbps 48 kHz stereo AAC, faststart) for small files that play smoothly on mobile. Optional quality (compact, balanced, high), crf (0-51) and fps (5-60) let you trade size against sharpness. Max 2 hours; large images are scaled down to 1920 px. Free. Returns videoUrl, durationSeconds, width and height. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    imageUrl: {
      label: "Image",
      description:
        "Link of the picture to show. Only your own images: made or uploaded in your chats or the studio. A public https link works too.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    audioUrl: {
      label: "Audio",
      description:
        "Link of the sound track. The video lasts exactly as long as this audio. A public https link works too.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp3",
    },
    quality: {
      label: "Quality preset",
      description:
        "Optional. compact (default) makes small files for still images (10 fps, 128k audio). balanced uses 12 fps and 160k audio. high uses 25 fps and 192k audio.",
      options: {
        compact: "Compact (smallest file, default)",
        balanced: "Balanced (sharper image, 160k audio)",
        high: "High (25 fps, 192k audio)",
      },
    },
    crf: {
      label: "Video quality (CRF)",
      description:
        "Optional override from 0 (lossless) to 51 (smallest). Defaults to the preset (30 for compact, 26 for balanced, 22 for high).",
    },
    fps: {
      label: "Frame rate (FPS)",
      description:
        "Optional constant frame rate from 5 to 60. Defaults to the preset (10 for compact, 12 for balanced, 25 for high).",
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

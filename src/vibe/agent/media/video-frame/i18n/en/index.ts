export const translations = {
  tags: {
    video: "Video",
    frame: "Frame",
    image: "Image",
  },
  post: {
    title: "Save a Video Frame",
    titleShort: "Video Frame",
    dynamicTitleAt: "Frame at {{timestamp}}",
    dynamicTitleFirst: "First frame",
    description:
      "Save one frame of a video as a picture, for example to start the next clip with it. Free.",
    aiDescription:
      "Save one frame of a video as an image: the last frame (default), the first frame, or the frame at a timestamp. Use the last frame as the start frame of the next generate_video clip to chain clips into a longer scene. Pass videoUrl: the exact videoUrl of a clip made here or uploaded by this user (or a public https link; other people's files are refused). Optional position (last, first, timestamp), timestamp (seconds or m:ss, e.g. 14.9 or 0:14.9) and format (webp default, jpeg, png lossless). Free, no AI. Returns imageUrl (usable as frameReferences [{url, role: first}] in generate_video), timestampSeconds, videoDurationSeconds, width and height. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    videoUrl: {
      label: "Video",
      description:
        "Link to your video: a clip you made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    position: {
      label: "Frame",
      description:
        "Last frame starts the next clip. First frame shows the opening. Timestamp takes the frame at the time you enter.",
      options: {
        last: "Last frame",
        first: "First frame",
        timestamp: "At a timestamp",
      },
    },
    timestamp: {
      label: "Timestamp",
      description: "Seconds or minutes:seconds, e.g. 14.9 or 0:14.9.",
      placeholder: "0:14.9",
    },
    format: {
      label: "Image format",
      description:
        "WebP is small. PNG keeps every pixel. JPEG opens everywhere.",
      options: {
        webp: "WebP (smaller)",
        png: "PNG (lossless)",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Save frame",
      loadingText: "Saving frame...",
    },
    response: {
      imageUrl: "Frame image",
      timestampSeconds: "Taken at (seconds)",
      videoDurationSeconds: "Video length (seconds)",
      width: "Width",
      height: "Height",
    },
    errors: {
      validation_failed: {
        title: "Check your input",
        description: "Give a video link and a valid timestamp.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to save video frames.",
      },
      forbidden: {
        title: "Not allowed",
        description: "You do not have permission to use this tool.",
      },
      not_found: {
        title: "Video not found",
        description: "The video does not exist or is not yours.",
      },
      server_error: {
        title: "Server error",
        description: "Something broke while saving the frame.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The frame could not be saved.",
      },
      unsaved_changes: {
        title: "Unsaved changes",
        description: "Save your changes first.",
      },
      conflict: {
        title: "Conflict",
        description: "Another request changed this at the same time.",
      },
      videoUnavailable:
        "The video could not be opened. Use the exact videoUrl of a clip you made or uploaded here.",
      notVideo: "This file is not a video this tool can read. Use an MP4 clip.",
      badTimestamp:
        "{{timestamp}} is not a timestamp. Use seconds or minutes:seconds, e.g. 14.9 or 0:14.9.",
      timestampMissing:
        "Enter a timestamp, e.g. 0:14.9, or pick the first or last frame.",
      pastEnd:
        "{{timestamp}} is past the end of the video. The video is {{duration}} long.",
      tooLarge: "The video is larger than {{limit}} MB.",
      ffmpegMissing:
        "Frame export is not set up on this server yet (ffmpeg is missing).",
      extractFailed: "The frame could not be read from this video. Try again.",
      storeFailed: "The frame could not be saved. Try again.",
    },
    success: {
      title: "Frame saved",
      description: "The frame is saved as an image.",
    },
  },
  widget: {
    saveFrame: "Save frame",
    saveFrameHint:
      "Save the last frame, the first frame or one at a timestamp as an image",
    takenAt: "Taken at {{timestamp}} of {{duration}}",
    size: "{{width}} x {{height}}",
    free: "Free",
    download: "Download",
    extracting: "Reading the frame...",
    useAsStart: "Start a new clip with it",
  },
};

export const translations = {
  tags: {
    video: "Video",
    audio: "Audio",
    ai: "AI",
  },
  post: {
    title: "Extract Audio from Video",
    titleShort: "Extract Audio",
    dynamicTitle: "Extract audio as {{format}}",
    description: "Save the sound of a video as an audio file. Free.",
    aiDescription:
      "Save the sound track of a video as an audio file. Keeps the original track by stream copy when it is AAC (.m4a) or MP3 (.mp3); any other codec is re-encoded to 192 kbps AAC .m4a. Set format to mp3 when the file goes into concat_audio (it joins MP3 only), or m4a to always get AAC. Pass inputVideoUrl: the exact URL of a video made here or uploaded by this user (or a public https link; other people's files are refused). Fails with a clear message when the video has no sound track. Up to 2 hours of audio, 500 MB of video. Free, no AI. Returns audioUrl, durationSeconds, codec, sourceCodec and reencoded. Copy file paths character for character from an imageUrl, videoUrl, audioUrl or fileUrl you were shown; never type or rebuild a file id.",
    inputVideoUrl: {
      label: "Video",
      description:
        "Link to your video: a clip you made or uploaded in your chats or the studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...mp4",
    },
    format: {
      label: "Audio format",
      description: "Keep the original track, or always write MP3 or M4A (AAC).",
      options: {
        auto: "Keep original (AAC or MP3)",
        mp3: "MP3",
        m4a: "M4A (AAC)",
      },
    },
    backButton: {
      label: "Back",
    },
    submitButton: {
      label: "Extract audio",
      loadingText: "Extracting...",
    },
    response: {
      audioUrl: "Audio file",
      durationSeconds: "Length in seconds",
      codec: "Codec",
      sourceCodec: "Source codec",
      reencoded: "Re-encoded",
    },
    errors: {
      validation_failed: {
        title: "Check the video link",
        description: "Give the link of a video you made or uploaded here.",
      },
      network_error: {
        title: "Network error",
        description: "Could not reach the server.",
      },
      unauthorized: {
        title: "Sign in required",
        description: "Sign in to extract audio.",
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
        description: "Something broke while extracting the audio.",
      },
      unknown_error: {
        title: "Unknown error",
        description: "The audio could not be extracted.",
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
      notVideo:
        "This file is not a video this tool can read. Use an MP4 or another video clip.",
      noAudioTrack:
        "This video has no sound track, so there is no audio to extract.",
      tooLong:
        "The sound track is {{minutes}} minutes long. The limit is {{limit}} minutes.",
      tooLarge: "The video is larger than {{limit}} MB.",
      ffmpegMissing:
        "Audio extraction is not set up on this server yet (ffmpeg is missing).",
      extractFailed: "The audio could not be extracted. Try again.",
      storeFailed: "The audio file could not be saved. Try again.",
    },
    success: {
      title: "Audio extracted",
      description: "Your audio file is ready.",
    },
  },
  widget: {
    duration: "{{minutes}}:{{seconds}}",
    free: "Free",
    download: "Download",
    extracting: "Extracting the sound track...",
    copied: "Original track, no quality loss",
    reencoded: "Re-encoded from {{codec}}",
  },
};

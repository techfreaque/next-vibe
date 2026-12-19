/**
 * Speech-to-Text English translations
 */

export const translations = {
  category: "Agent",

  hotkey: {
    post: {
      title: "Speech-to-Text Hotkey",
      titleShort: "STT Hotkey",
      description: "Record and transcribe audio with automatic text insertion",
      form: {
        title: "Hotkey Configuration",
        description: "Configure speech-to-text hotkey settings",
      },
      action: {
        label: "Action",
        description: "Action to perform (start/stop/toggle)",
      },
      provider: {
        label: "Provider",
        description: "AI provider for transcription",
      },
      language: {
        label: "Language",
        description: "Language of the audio",
      },
      insertPrefix: {
        label: "Insert Prefix",
        description: "Text to insert before transcription",
        placeholder: "e.g., '> '",
      },
      insertSuffix: {
        label: "Insert Suffix",
        description: "Text to insert after transcription",
        placeholder: "e.g., ' '",
      },
      response: {
        title: "Result",
        description: "Recording and transcription result",
        success: "Success",
        status: "Status",
        message: "Message",
        text: "Transcribed Text",
        recordingDuration: "Recording Duration (ms)",
      },
      errors: {
        unauthorized: {
          title: "Unauthorized",
          description: "You must be logged in to use this feature",
        },
        validation: {
          title: "Validation Error",
          description: "Invalid request parameters",
        },
        server: {
          title: "Server Error",
          description: "Failed to process recording",
        },
        conflict: {
          title: "Conflict",
          description: "Recording already in progress",
        },
        forbidden: {
          title: "Forbidden",
          description: "You don't have permission to use this feature",
        },
        network: {
          title: "Network Error",
          description: "Failed to connect to transcription service",
        },
        notFound: {
          title: "Not Found",
          description: "Session not found",
        },
        unsaved: {
          title: "Unsaved Changes",
          description: "Recording in progress",
        },
        unknown: {
          title: "Unknown Error",
          description: "An unexpected error occurred",
        },
        dependenciesMissing:
          "Required dependencies not available: {{missing}}. {{recommendations}}",
        invalidAction: "Invalid action: {{action}}",
        noActionProvided: "No action provided",
        actionFailed: "Failed to perform action: {{error}}",
        alreadyRecording: "Recording already in progress",
        notRecording: "No recording in progress",
      },
      success: {
        title: "Success",
        description: "Operation completed successfully",
      },
    },
    tags: {
      ai: "AI",
      transcription: "Transcription",
      speech: "Speech",
      hotkey: "Hotkey",
      cli: "CLI",
    },
    platforms: {
      macos: "macOS",
      linuxWayland: "Linux (Wayland)",
      linuxX11: "Linux (X11)",
      windows: "Windows",
    },
    status: {
      idle: "Idle",
      recording: "Recording",
      processing: "Processing",
      completed: "Completed",
      error: "Error",
    },
    actions: {
      start: "Start Recording",
      stop: "Stop Recording",
      toggle: "Toggle Recording",
      status: "Check Status",
    },
    recorderBackends: {
      ffmpegAvfoundation: "FFmpeg (AVFoundation)",
      ffmpegPulse: "FFmpeg (PulseAudio)",
      ffmpegAlsa: "FFmpeg (ALSA)",
      ffmpegDshow: "FFmpeg (DirectShow)",
      wfRecorder: "wf-recorder",
      arecord: "arecord",
    },
    typerBackends: {
      applescript: "AppleScript",
      wtype: "wtype",
      xdotool: "xdotool",
      wlClipboard: "wl-clipboard",
      xclip: "xclip",
      powershell: "PowerShell",
    },
  },
  post: {
    download: "Download",
    title: "Speech to Text",
    titleShort: "Speech to Text",
    dynamicTitle: "Transcript: {{text}}",
    description:
      "Transcribe audio to text. Upload an audio file (MP3, WAV, WebM, max 25MB). Cost: per second of audio at the chosen model's own rate (see the models tool). Returns the transcribed text, provider used, and confidence score.",
    form: {
      title: "Audio Transcription",
      description: "Upload an audio file to transcribe",
    },
    fileUpload: {
      title: "Audio File Upload",
      description: "Upload your audio file for transcription",
    },
    audio: {
      label: "Audio File",
      description: "Audio file to transcribe (MP3, WAV, WebM, etc.)",
      validation: {
        maxSize: "File size must be less than 25MB",
        audioOnly: "Please upload an audio or video file",
      },
    },
    model: {
      label: "Model",
      description: "Transcription model",
    },
    provider: {
      label: "Provider",
      description: "AI provider for transcription",
    },
    language: {
      label: "Transcription language",
      description:
        "Language of the recording. Choose a regional variant when you know it.",
      defaultOption: "Use interface language",
      autoOption: "Detect automatically",
    },
    response: {
      title: "Transcription Result",
      description: "The transcribed text from your audio",
      success: "Success",
      text: "Transcribed Text",
      provider: "Provider Used",
      confidence: "Confidence Score",
      modelUsed: "Model used",
      creditCost: "Credits Used",
    },
    errors: {
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to use this feature",
      },
      validation: {
        title: "Validation Error",
        description: "The audio file or parameters are invalid",
      },
      server: {
        title: "Server Error",
        description: "Failed to process the transcription",
      },
      apiKeyMissing: "Eden AI API key is not configured",
      transcriptionFailed: "Transcription failed: {{error}}",
      noSttProvider: "No speech-to-text provider available",
      unsupportedProvider: "Unsupported speech-to-text provider: {{provider}}",
      providerUnavailable:
        "Transcription is temporarily unavailable. Try again shortly.",
      unsupportedLanguage:
        "No configured transcription model supports this language.",
      modelLanguageMismatch:
        "{{model}} cannot transcribe {{language}}. Models that can: {{models}}.",
      modelLanguageNoAlternative:
        "{{model}} cannot transcribe {{language}}, and no model available here can.",
      pickedModelUnavailable:
        "{{model}} can't transcribe right now: no provider for it is available. Models that can: {{models}}. Pick one and try again.",
      noSttProviderConfigured:
        "No speech-to-text provider is configured. Add OPENAI_API_KEY, EDEN_AI_API_KEY, or DEEPGRAM_API_KEY, or connect a system inference provider.",
      notConfigured:
        "{{label}} is not configured. Add {{envKey}} to your .env file. Get your key at {{url}}",
      audioTooShort:
        "Recording too short. Hold the button longer and speak clearly.",
      audioRejected: "We couldn't understand that recording. Say it again.",
      audioEcho:
        "That was our own reply coming back through the mic. Say your answer again.",
      noAudioFile: "No audio file provided",
      internalError: "Internal server error",
      noPublicId: "No public ID received",
      pollFailed: "Failed to poll transcription results",
      failed: "Transcription failed",
      timeout: "Transcription timeout",
      creditsFailed: "Failed to deduct credits: {{error}}",
      providerError:
        "Transcription service error. Please try again or contact support if the issue persists.",
      balanceCheckFailed:
        "Unable to check your credit balance. Please try again",
      insufficientCredits:
        "Your balance covers {{minutes}} min of audio at this rate. Shorten the recording or buy credits to continue.",
      durationUnavailable:
        "We couldn’t measure the length of this audio. Try another recording or export it as MP3 or WAV.",
    },
    success: {
      title: "Success",
      description: "Audio transcribed successfully",
      transcriptionComplete: "Transcription completed successfully",
      transcribing: "Transcribing…",
    },
  },
  providers: {
    openai: "OpenAI Whisper",
    assemblyai: "AssemblyAI",
    deepgram: "Deepgram",
    google: "Google Speech-to-Text",
    amazon: "Amazon Transcribe",
    microsoft: "Microsoft Azure",
    ibm: "IBM Watson",
    rev: "Rev.ai",
  },
  languages: {
    en: "English",
    de: "German",
    pl: "Polish",
    es: "Spanish",
    sk: "Slovak",
    hi: "Hindi",
    pt: "Portuguese",
    id: "Indonesian",
    fr: "French",
    it: "Italian",
  },
  models: {
    descriptions: {
      qwen3Asr:
        "Transcribe speech in 30 languages and 22 Chinese dialects with Qwen3 ASR.",
      parakeetV3:
        "Transcribe 25 European languages with automatic language detection and punctuation.",
      cohereTranscribe2Nano:
        "Cohere’s compact speech model transcribes recordings in 14 languages.",
      cohereTranscribe2:
        "Cohere’s larger speech model transcribes recordings in 14 languages.",
      geminiTranscribe1:
        "Transcribe recorded speech in up to 93 languages with Google Gemini.",
      nemotron35Transcribe:
        "Transcribe up to an hour of audio in 40 languages with NVIDIA Nemotron.",
      openaiWhisper:
        "OpenAI Whisper - State-of-the-art speech recognition for 99 languages",
      deepgramNova3:
        "Deepgram transcription via Eden AI, with regional Portuguese recognition.",
      deepgramNova2:
        "Deepgram Nova-2 - Fast and accurate speech-to-text with noise robustness",
      whisperLargeV3:
        "Whisper Large V3 is an open-weight speech recognition model from OpenAI that supports 99 languages.",
      voxtralSmall: "Transcribe recorded speech with Mistral’s Voxtral Small.",
      voxtralMini:
        "Voxtral Mini Transcribe - Mistral transcription with diarization and segment timestamps, up to 10 minutes.",
      nemotronAsr:
        "Nemotron ASR - NVIDIA open multilingual speech recognition, 40 locales, low latency.",
      gpt4oMiniTranscribe:
        "GPT-4o Mini Transcribe - Lower word error rate than Whisper, better language detection.",
    },
  },
};

export default translations;

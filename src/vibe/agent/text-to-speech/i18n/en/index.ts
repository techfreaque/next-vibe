// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../models/i18n/en";

export const translations = {
  category: "Agent",
  tags: {
    speech: "Speech",
    tts: "Text-to-Speech",
    ai: "AI",
  },

  post: {
    title: "Text to Speech",
    titleShort: "Text to Speech",
    dynamicTitle: "Speech: {{text}}",
    description:
      "Convert text to speech. Pass text and a voice id. Use the models tool (modelType=audio) to see available voice models. Each has a unique id to pass as the voice parameter. Cost: per character at the chosen voice's own rate (see the models tool). Returns audioUrl.",
    form: {
      title: "Text to Speech Conversion",
      description: "Enter text to convert to speech",
    },
    text: {
      label: "Text",
      description: "Text to convert to speech (max 5000 characters)",
      placeholder: "Enter the text you want to convert to speech...",
    },
    language: {
      label: "Spoken language",
      description:
        "Language and accent for the voice. Enter text in this language.",
      defaultOption: "Use interface language",
    },
    voice: {
      label: "Voice",
      description:
        "Voice model id. Use the models tool (modelType=audio) to browse available voices and their ids.",
    },
    download: "Download",
    response: {
      title: "Audio Result",
      description: "The generated speech audio",
      success: "Success",
      audioUrl: "Audio URL",
      creditCost: "Credits used",
    },
    submitButton: {
      label: "Speak it",
      loadingText: "Synthesizing...",
    },
    errors: {
      validation_failed: {
        title: "Validation Error",
        description: "The provided text or parameters are invalid",
      },
      network_error: {
        title: "Network Error",
        description: "Failed to connect to the server",
      },
      unauthorized: {
        title: "Unauthorized",
        description: "You must be logged in to use text-to-speech",
      },
      forbidden: {
        title: "Forbidden",
        description: "You do not have permission to use text-to-speech",
      },
      not_found: {
        title: "Not Found",
        description: "The requested resource was not found",
      },
      server_error: {
        title: "Server Error",
        description: "An error occurred while converting text to speech",
      },
      unknown_error: {
        title: "Unknown Error",
        description: "An unexpected error occurred",
      },
      unsaved_changes: {
        title: "Unsaved Changes",
        description: "You have unsaved changes",
      },
      conflict: {
        title: "Conflict",
        description: "A conflict occurred",
      },
      noTtsProviderConfigured:
        "No text-to-speech provider is configured. Add OPENAI_API_KEY, EDEN_AI_API_KEY, or ELEVENLABS_API_KEY, or connect a system inference provider.",
      notConfigured:
        "{{label}} API key not configured. Add {{envKey}}=<your-key> to your .env file. Get your key at {{url}}",
      conversionFailed: "Speech synthesis failed: {{error}}",
      unsupportedLanguage: "No configured voice supports this language.",
      providerUnavailable:
        "The voice provider is temporarily unavailable. Your credits were not charged. Try again shortly or pick another voice.",
      noText: "No text provided",
      noAudioUrl: "No audio URL received from provider",
      audioFetchFailed: "Unable to create the audio file. Please try again",
      providerError: "Provider error: {{error}}",
      internalError: "Internal server error",
      unsupportedProvider: "Unsupported TTS provider for voice: {{voiceId}}",
      creditsFailed: "Failed to deduct credits: {{error}}",
      balanceCheckFailed:
        "Unable to check your credit balance. Please try again",
      insufficientCredits:
        "Not enough credits for this conversion. Balance: {{balance}}, minimum required: {{minimum}}. Top up to continue",
    },
    success: {
      title: "Success",
      description: "Text converted to speech successfully",
      conversionComplete: "Speech synthesis completed successfully",
    },
  },
  languages: {
    en: "English",
    de: "German",
    pl: "Polish",
    es: "Spanish",
    sk: "Slovak",
    hi: "Hindi",
    fr: "French",
    it: "Italian",
  },
  models: {
    descriptions: {
      qwen3Ryan:
        "Ryan reads aloud in 10 languages, including German, with the open Qwen3 voice model.",
      orpheusTara: "Tara reads English with expressive pacing and vocal cues.",
      openaiAlloy:
        "OpenAI Alloy - Balanced, neutral voice for professional content",
      openaiNova:
        "OpenAI Nova - Warm, friendly voice ideal for conversational applications",
      openaiOnyx: "OpenAI Onyx - Deep, authoritative voice for formal content",
      openaiEcho: "OpenAI Echo - Clear, articulate voice with natural rhythm",
      openaiShimmer:
        "OpenAI Shimmer - Expressive, dynamic voice for engaging content",
      openaiFable: "OpenAI Fable - Expressive, story-telling voice",
      elevenlabsRachel:
        "ElevenLabs Rachel - Natural female voice with emotional range",
      elevenlabsJosh:
        "ElevenLabs Josh - Natural male voice with conversational tone",
      elevenlabsBella:
        "ElevenLabs Bella - Warm female voice with soft delivery",
      elevenlabsAdam:
        "ElevenLabs Adam - Professional male voice for content creation",
      elevenlabsRachelTurbo:
        "ElevenLabs Rachel Turbo - Same voice on v4 Turbo. Half the price, near-instant replies.",
      elevenlabsJoshTurbo:
        "ElevenLabs Josh Turbo - Same voice on v4 Turbo. Half the price, near-instant replies.",
      elevenlabsBellaTurbo:
        "ElevenLabs Bella Turbo - Same voice on v4 Turbo. Half the price, near-instant replies.",
      elevenlabsAdamTurbo:
        "ElevenLabs Adam Turbo - Same voice on v4 Turbo. Half the price, near-instant replies.",
      kokoroBella:
        "Kokoro Bella - Open-weight 82M model, warm American female voice. Uncensored.",
      kokoroSarah:
        "Kokoro Sarah - Open-weight 82M model, clear American female voice. Uncensored.",
      kokoroNicole:
        "Kokoro Nicole - Open-weight 82M model, soft low-key female voice. Uncensored.",
      kokoroAdam:
        "Kokoro Adam - Open-weight 82M model, steady American male voice. Uncensored.",
      kokoroMichael:
        "Kokoro Michael - Open-weight 82M model, confident American male voice. Uncensored.",
      kokoroEmma:
        "Kokoro Emma - Open-weight 82M model, British female voice. Uncensored.",
      kokoroGeorge:
        "Kokoro George - Open-weight 82M model, British male voice. Uncensored.",
      voxtralPaul:
        "Read English text aloud in Paul’s neutral voice with Voxtral Mini.",
      pollyInes: "A natural European Portuguese voice from Amazon Polly.",
      pollyCamila: "A natural Brazilian Portuguese voice from Amazon Polly.",
      inworldMaite:
        "A Brazilian Portuguese voice for narration and everyday speech.",
      inworldAshley:
        "Inworld Ashley - Fast, low-cost female voice with lively delivery.",
      inworldCraig: "Inworld Craig - Fast, low-cost British male voice.",
      xaiEve: "xAI Eve - Expressive female voice with inline emotion controls.",
      geminiZephyr:
        "Gemini Zephyr - Bright female voice, 100+ languages, delivery instructions.",
      geminiPuck:
        "Gemini Puck - Upbeat male voice, 100+ languages, delivery instructions.",
    },
    names: modelTranslations.names,
  },
};

export default translations;

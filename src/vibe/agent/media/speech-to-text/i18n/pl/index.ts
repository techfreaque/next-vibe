import type { translations as enTranslations } from "../en";

/**
 * Speech-to-Text Polish translations
 */

export const translations: typeof enTranslations = {
  category: "Agent",

  hotkey: {
    post: {
      title: "Hotkey mowy na tekst",
      titleShort: "Hotkey STT",
      description:
        "Nagrywaj i transkrybuj audio z automatycznym wstawianiem tekstu",
      form: {
        title: "Konfiguracja hotkey",
        description: "Skonfiguruj ustawienia hotkey mowy na tekst",
      },
      action: {
        label: "Akcja",
        description: "Akcja do wykonania (start/stop/toggle)",
      },
      provider: {
        label: "Dostawca",
        description: "Dostawca AI do transkrypcji",
      },
      language: {
        label: "Język",
        description: "Język audio",
      },
      insertPrefix: {
        label: "Wstaw prefiks",
        description: "Tekst do wstawienia przed transkrypcją",
        placeholder: "np. '> '",
      },
      insertSuffix: {
        label: "Wstaw sufiks",
        description: "Tekst do wstawienia po transkrypcji",
        placeholder: "np. ' '",
      },
      response: {
        title: "Wynik",
        description: "Wynik nagrywania i transkrypcji",
        success: "Sukces",
        status: "Status",
        message: "Wiadomość",
        text: "Transkrybowany tekst",
        recordingDuration: "Czas nagrywania (ms)",
      },
      errors: {
        unauthorized: {
          title: "Nieautoryzowany",
          description: "Musisz być zalogowany, aby korzystać z tej funkcji",
        },
        validation: {
          title: "Błąd walidacji",
          description: "Nieprawidłowe parametry żądania",
        },
        server: {
          title: "Błąd serwera",
          description: "Nie udało się przetworzyć nagrania",
        },
        conflict: {
          title: "Konflikt",
          description: "Nagrywanie już w toku",
        },
        forbidden: {
          title: "Zabronione",
          description: "Nie masz uprawnień do korzystania z tej funkcji",
        },
        network: {
          title: "Błąd sieci",
          description: "Nie udało się połączyć z usługą transkrypcji",
        },
        notFound: {
          title: "Nie znaleziono",
          description: "Sesja nie znaleziona",
        },
        unsaved: {
          title: "Niezapisane zmiany",
          description: "Nagrywanie w toku",
        },
        unknown: {
          title: "Nieznany błąd",
          description: "Wystąpił nieoczekiwany błąd",
        },
        dependenciesMissing:
          "Wymagane zależności niedostępne: {{missing}}. {{recommendations}}",
        invalidAction: "Nieprawidłowa akcja: {{action}}",
        noActionProvided: "Nie podano akcji",
        actionFailed: "Nie udało się wykonać akcji: {{error}}",
        alreadyRecording: "Nagrywanie już w toku",
        notRecording: "Brak nagrywania w toku",
      },
      success: {
        title: "Sukces",
        description: "Operacja zakończona pomyślnie",
      },
    },
    tags: {
      ai: "AI",
      transcription: "Transkrypcja",
      speech: "Mowa",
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
      idle: "Bezczynny",
      recording: "Nagrywanie",
      processing: "Przetwarzanie",
      completed: "Zakończono",
      error: "Błąd",
    },
    actions: {
      start: "Rozpocznij nagrywanie",
      stop: "Zatrzymaj nagrywanie",
      toggle: "Przełącz nagrywanie",
      status: "Sprawdź status",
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
    download: "Pobierz",
    title: "Mowa na tekst",
    titleShort: "Mowa na tekst",
    dynamicTitle: "Transkrypt: {{text}}",
    description:
      "Zamień audio na tekst dzięki transkrypcji AI. Płacisz za każdą sekundę według stawki wybranego modelu",
    form: {
      title: "Transkrypcja audio",
      description:
        "Prześlij plik audio do transkrypcji. Płacisz za każdą sekundę według stawki wybranego modelu",
    },
    fileUpload: {
      title: "Przesyłanie pliku audio",
      description: "Prześlij plik audio do transkrypcji",
    },
    audio: {
      label: "Plik audio",
      description: "Plik audio do transkrypcji (MP3, WAV, WebM itp.)",
      validation: {
        maxSize: "Rozmiar pliku musi być mniejszy niż 25 MB",
        audioOnly: "Proszę przesłać plik audio lub wideo",
      },
    },
    model: {
      label: "Model",
      description: "Model transkrypcji",
    },
    provider: {
      label: "Dostawca",
      description: "Dostawca AI do transkrypcji",
    },
    language: {
      label: "Język transkrypcji",
      description:
        "Wybierz język nagrania. Jeśli znasz jego odmianę regionalną, wskaż ją.",
      defaultOption: "Użyj języka interfejsu",
      autoOption: "Wykryj automatycznie",
    },
    response: {
      title: "Wynik transkrypcji",
      description: "Transkrybowany tekst z Twojego audio",
      success: "Sukces",
      text: "Transkrybowany tekst",
      provider: "Użyty dostawca",
      confidence: "Wynik pewności",
      modelUsed: "Użyty model",
      creditCost: "Użyte kredyty",
    },
    errors: {
      unauthorized: {
        title: "Nieautoryzowany",
        description: "Musisz być zalogowany, aby korzystać z tej funkcji",
      },
      validation: {
        title: "Błąd walidacji",
        description: "Plik audio lub parametry są nieprawidłowe",
      },
      server: {
        title: "Błąd serwera",
        description: "Nie udało się przetworzyć transkrypcji",
      },
      apiKeyMissing: "Klucz API Eden AI nie jest skonfigurowany",
      transcriptionFailed: "Transkrypcja nie powiodła się: {{error}}",
      noSttProvider: "Brak dostępnego dostawcy transkrypcji mowy",
      unsupportedProvider: "Nieobsługiwany dostawca transkrypcji: {{provider}}",
      providerUnavailable:
        "Transkrypcja jest chwilowo niedostępna. Spróbuj ponownie za chwilę.",
      unsupportedLanguage:
        "Żaden dostępny model nie przepisze nagrania w tym języku.",
      modelLanguageMismatch:
        "{{model}} nie przepisze nagrania w języku {{language}}. Te modele to zrobią: {{models}}.",
      modelLanguageNoAlternative:
        "{{model}} nie przepisze nagrania w języku {{language}}, a tutaj żaden model tego nie zrobi.",
      pickedModelUnavailable:
        "{{model}} nie może teraz transkrybować, bo żaden dostawca go teraz nie obsługuje. Te modele to potrafią: {{models}}. Wybierz jeden i spróbuj ponownie.",
      noSttProviderConfigured:
        "Nie skonfigurowano żadnego dostawcy transkrypcji mowy. Dodaj OPENAI_API_KEY, EDEN_AI_API_KEY albo DEEPGRAM_API_KEY. Możesz też podłączyć systemowego dostawcę inferencji.",
      notConfigured:
        "{{label}} nie jest skonfigurowany. Dodaj {{envKey}} do pliku .env. Pobierz klucz pod adresem {{url}}",
      audioTooShort:
        "Nagranie zbyt krótkie. Przytrzymaj przycisk dłużej i mów wyraźnie.",
      audioRejected:
        "Nie udało się odczytać tego nagrania. Powiedz to jeszcze raz.",
      audioEcho:
        "Mikrofon nagrał naszą własną odpowiedź. Powiedz swoją odpowiedź jeszcze raz.",
      noAudioFile: "Nie podano pliku audio",
      internalError: "Wewnętrzny błąd serwera",
      noPublicId: "Nie otrzymano publicznego ID",
      pollFailed: "Nie udało się pobrać wyników transkrypcji",
      failed: "Transkrypcja nie powiodła się",
      timeout: "Przekroczono limit czasu transkrypcji",
      creditsFailed: "Nie udało się potrącić kredytów: {{error}}",
      providerError:
        "Błąd usługi transkrypcji. Spróbuj ponownie lub skontaktuj się z pomocą techniczną, jeśli problem będzie się powtarzał.",
      balanceCheckFailed:
        "Nie można sprawdzić salda kredytów. Spróbuj ponownie",
      insufficientCredits:
        "Przy tej stawce Twoje saldo wystarczy na {{minutes}} min nagrania. Skróć nagranie lub kup kredyty, aby kontynuować.",
      durationUnavailable:
        "Nie udało się ustalić długości nagrania. Spróbuj użyć innego pliku lub wyeksportuj nagranie jako MP3 albo WAV.",
    },
    success: {
      title: "Sukces",
      description: "Audio transkrybowane pomyślnie",
      transcriptionComplete: "Transkrypcja zakończona pomyślnie",
      transcribing: "Transkrybowanie…",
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
    en: "Angielski",
    de: "Niemiecki",
    pl: "Polski",
    es: "Hiszpański",
    sk: "Słowacki",
    hi: "Hindi",
    pt: "Portugalski",
    id: "Indonezyjski",
    fr: "Francuski",
    it: "Włoski",
  },
  models: {
    descriptions: {
      qwen3Asr:
        "Qwen3 ASR transkrybuje mowę w 30 językach i 22 chińskich dialektach.",
      parakeetV3:
        "Transkrybuj mowę w 25 językach europejskich z automatycznym rozpoznawaniem języka i interpunkcją.",
      cohereTranscribe2Nano:
        "Kompaktowy model Cohere zapisuje treść nagrań w 14 językach.",
      cohereTranscribe2:
        "Większy model Cohere zapisuje treść nagrań w 14 językach.",
      geminiTranscribe1:
        "Zapisuj treść nagrań w maksymalnie 93 językach z Google Gemini.",
      nemotron35Transcribe:
        "NVIDIA Nemotron transkrybuje nagrania do godziny w 40 językach.",
      openaiWhisper:
        "OpenAI Whisper - Najwyższej klasy rozpoznawanie mowy w 99 językach",
      deepgramNova3:
        "Transkrypcja Deepgram przez Eden AI rozpoznaje regionalne odmiany portugalskiego.",
      deepgramNova2:
        "Deepgram Nova-2 - Szybka i dokładna transkrypcja, odporna na hałas",
      whisperLargeV3:
        "Whisper Large V3 to model OpenAI do rozpoznawania mowy. Ma otwarte wagi i obsługuje 99 języków.",
      voxtralSmall:
        "Voxtral Small firmy Mistral zamienia nagraną mowę na tekst.",
      voxtralMini:
        "Voxtral Mini Transcribe - transkrypcja Mistral z rozdzielaniem mówców i znacznikami czasu, do 10 minut.",
      nemotronAsr:
        "Nemotron ASR - otwarte wielojęzyczne rozpoznawanie mowy NVIDIA, 40 wariantów językowych, niskie opóźnienie.",
      gpt4oMiniTranscribe:
        "GPT-4o Mini Transcribe - niższy współczynnik błędów niż Whisper, lepsze wykrywanie języka.",
    },
  },
};

export default translations;

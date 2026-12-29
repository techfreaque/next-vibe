/**
 * Speech-to-Text Indonesian translations
 */

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agen",

  hotkey: {
    post: {
      title: "Pintasan suara ke teks",
      titleShort: "Pintasan STT",
      description:
        "Rekam audio, ubah menjadi teks, lalu sisipkan hasilnya secara otomatis.",
      form: {
        title: "Pengaturan pintasan",
        description:
          "Atur pintasan keyboard untuk mengubah suara menjadi teks.",
      },
      action: {
        label: "Tindakan",
        description: "Tindakan yang dijalankan (start/stop/toggle)",
      },
      provider: {
        label: "Penyedia",
        description: "Penyedia AI untuk transkripsi",
      },
      language: {
        label: "Bahasa",
        description: "Bahasa dalam rekaman",
      },
      insertPrefix: {
        label: "Sisipkan teks di awal",
        description: "Teks yang disisipkan sebelum hasil transkripsi",
        placeholder: "Misalnya '> '",
      },
      insertSuffix: {
        label: "Sisipkan teks di akhir",
        description: "Teks yang disisipkan setelah hasil transkripsi",
        placeholder: "Misalnya ' '",
      },
      response: {
        title: "Hasil",
        description: "Hasil rekaman dan transkripsi",
        success: "Berhasil",
        status: "Status",
        message: "Pesan",
        text: "Teks hasil transkripsi",
        recordingDuration: "Durasi rekaman (ms)",
      },
      errors: {
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk memakai fitur ini.",
        },
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memproses rekaman.",
        },
        conflict: {
          title: "Konflik",
          description: "Rekaman sudah berlangsung.",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak memiliki izin untuk memakai fitur ini.",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Gagal terhubung ke layanan transkripsi.",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Sesi tidak ditemukan.",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Sedang merekam.",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga.",
        },
        dependenciesMissing:
          "Dependensi yang diperlukan belum tersedia: {{missing}}. {{recommendations}}",
        invalidAction: "Tindakan tidak valid: {{action}}",
        noActionProvided: "Belum ada tindakan yang dipilih.",
        actionFailed: "Gagal menjalankan tindakan: {{error}}",
        alreadyRecording: "Rekaman sudah berlangsung.",
        notRecording: "Tidak sedang merekam.",
      },
      success: {
        title: "Berhasil",
        description: "Operasi berhasil diselesaikan.",
      },
    },
    tags: {
      ai: "AI",
      transcription: "Transkripsi",
      speech: "Ucapan",
      hotkey: "Pintasan keyboard",
      cli: "CLI",
    },
    platforms: {
      macos: "macOS",
      linuxWayland: "Linux (Wayland)",
      linuxX11: "Linux (X11)",
      windows: "Windows",
    },
    status: {
      idle: "Siaga",
      recording: "Merekam",
      processing: "Diproses",
      completed: "Selesai",
      error: "Kesalahan",
    },
    actions: {
      start: "Mulai merekam",
      stop: "Hentikan rekaman",
      toggle: "Mulai atau hentikan rekaman",
      status: "Periksa status",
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
    download: "Unduh",
    title: "Suara ke teks",
    titleShort: "Suara ke teks",
    dynamicTitle: "Transkrip: {{text}}",
    description:
      "Ubah audio menjadi teks. Unggah file MP3, WAV, atau WebM hingga 25 MB. Biaya dihitung per detik audio sesuai tarif model yang dipilih. Lihat alat models untuk tarifnya. Hasilnya mencakup teks, penyedia, dan skor keyakinan.",
    form: {
      title: "Transkripsi audio",
      description: "Unggah file audio untuk diubah menjadi teks.",
    },
    fileUpload: {
      title: "Unggah file audio",
      description: "Unggah file audio yang akan ditranskripsikan.",
    },
    audio: {
      label: "File audio",
      description:
        "File audio untuk ditranskripsikan (MP3, WAV, WebM, dan lainnya)",
      validation: {
        maxSize: "Ukuran file harus kurang dari 25 MB.",
        audioOnly: "Unggah file audio atau video.",
      },
    },
    model: {
      label: "Model",
      description: "Model transkripsi",
    },
    provider: {
      label: "Penyedia",
      description: "Penyedia AI untuk transkripsi",
    },
    language: {
      label: "Bahasa transkripsi",
      description:
        "Pilih bahasa rekaman. Jika tahu variannya, pilih juga wilayahnya.",
      defaultOption: "Ikuti bahasa antarmuka",
      autoOption: "Deteksi otomatis",
    },
    response: {
      title: "Hasil transkripsi",
      description: "Teks yang dihasilkan dari audio",
      success: "Berhasil",
      text: "Teks hasil transkripsi",
      provider: "Penyedia yang dipakai",
      confidence: "Skor keyakinan",
      modelUsed: "Model yang digunakan",
      creditCost: "Kredit terpakai",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memakai fitur ini.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "File audio atau parameter tidak valid.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memproses transkripsi.",
      },
      apiKeyMissing: "Kunci API Eden AI belum dikonfigurasi.",
      transcriptionFailed: "Transkripsi gagal: {{error}}",
      noSttProvider: "Penyedia transkripsi tidak tersedia.",
      unsupportedProvider:
        "Penyedia suara ke teks tidak didukung: {{provider}}",
      providerUnavailable:
        "Transkripsi sedang tidak tersedia. Coba lagi sebentar lagi.",
      unsupportedLanguage:
        "Tidak ada model transkripsi yang dikonfigurasi untuk bahasa ini.",
      modelLanguageMismatch:
        "{{model}} tidak bisa mentranskripsi bahasa {{language}}. Model yang bisa: {{models}}.",
      modelLanguageNoAlternative:
        "{{model}} tidak bisa mentranskripsi bahasa {{language}}, dan belum ada model di sini yang bisa.",
      pickedModelUnavailable:
        "{{model}} saat ini tidak bisa mentranskripsi karena tidak ada penyedia yang tersedia. Model yang bisa: {{models}}. Pilih salah satu dan coba lagi.",
      noSttProviderConfigured:
        "Belum ada penyedia suara ke teks yang dikonfigurasi. Tambahkan OPENAI_API_KEY, EDEN_AI_API_KEY, atau DEEPGRAM_API_KEY, atau hubungkan penyedia inferensi sistem.",
      notConfigured:
        "{{label}} belum dikonfigurasi. Tambahkan {{envKey}} ke file .env. Ambil kunci di {{url}}.",
      audioTooShort:
        "Rekamannya terlalu singkat. Tahan tombol lebih lama dan ucapkan kata dengan jelas.",
      audioRejected: "Rekaman ini tidak bisa diproses. Ucapkan sekali lagi.",
      audioEcho:
        "Mikrofon menangkap balasan kami sendiri. Ucapkan lagi jawabanmu.",
      noAudioFile: "Belum ada file audio.",
      internalError: "Kesalahan internal server",
      noPublicId: "Tidak menerima ID publik.",
      pollFailed: "Gagal memeriksa hasil transkripsi.",
      failed: "Transkripsi gagal",
      timeout: "Waktu transkripsi habis",
      creditsFailed: "Gagal memotong kredit: {{error}}",
      providerError:
        "Layanan transkripsi bermasalah. Coba lagi atau hubungi dukungan jika masalah berlanjut.",
      balanceCheckFailed: "Gagal memeriksa saldo kredit. Coba lagi.",
      insufficientCredits:
        "Dengan tarif ini, saldomu cukup untuk {{minutes}} menit audio. Persingkat rekaman atau beli kredit untuk melanjutkan.",
      durationUnavailable:
        "Durasi audio ini tidak dapat diketahui. Coba rekaman lain atau ekspor ke format MP3 atau WAV.",
    },
    success: {
      title: "Berhasil",
      description: "Audio berhasil ditranskripsikan.",
      transcriptionComplete: "Transkripsi selesai.",
      transcribing: "Mentranskripsikan…",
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
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    es: "Spanyol",
    sk: "Bahasa Slowakia",
    hi: "Bahasa Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    fr: "Prancis",
    it: "Italia",
  },
  models: {
    descriptions: {
      qwen3Asr:
        "Transkripsikan ucapan dalam 30 bahasa dan 22 dialek Tionghoa dengan Qwen3 ASR.",
      parakeetV3:
        "Transkripsikan 25 bahasa Eropa dengan deteksi bahasa dan tanda baca otomatis.",
      cohereTranscribe2Nano:
        "Model pengenal suara ringkas dari Cohere mentranskripsikan rekaman dalam 14 bahasa.",
      cohereTranscribe2:
        "Model pengenal suara Cohere yang lebih besar mentranskripsikan rekaman dalam 14 bahasa.",
      geminiTranscribe1:
        "Transkripsikan rekaman suara dalam hingga 93 bahasa dengan Google Gemini.",
      nemotron35Transcribe:
        "Transkripsikan audio hingga satu jam dalam 40 bahasa dengan NVIDIA Nemotron.",
      openaiWhisper: "OpenAI Whisper mengenali ucapan dalam 99 bahasa.",
      deepgramNova3:
        "Transkripsi Deepgram melalui Eden AI mendukung berbagai varian regional bahasa Portugis.",
      deepgramNova2:
        "Deepgram Nova-2 mentranskripsikan ucapan dengan cepat dan akurat, termasuk saat ada derau.",
      whisperLargeV3:
        "Whisper Large V3 adalah model pengenalan suara berbobot terbuka dari OpenAI yang mendukung 99 bahasa.",
      voxtralSmall:
        "Ubah rekaman ucapan menjadi teks dengan Voxtral Small dari Mistral.",
      voxtralMini:
        "Voxtral Mini Transcribe dari Mistral membedakan pembicara dan memberi penanda waktu per segmen untuk rekaman hingga 10 menit.",
      nemotronAsr:
        "Nemotron ASR adalah model pengenal ucapan terbuka dari NVIDIA dengan latensi rendah dan dukungan untuk 40 varian bahasa dan wilayah.",
      gpt4oMiniTranscribe:
        "GPT-4o Mini Transcribe mendeteksi bahasa dengan lebih baik dan menghasilkan lebih sedikit kesalahan kata dibanding Whisper.",
    },
  },
};

export default translations;

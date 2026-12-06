import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Chat",
  tags: {
    threads: "Utas",
    folders: "Folder",
    files: "File",
    messages: "Pesan",
    characters: "Keahlian",
    memories: "Memori",
    favorites: "Favorit",
    credits: "Kredit",
    balance: "Saldo",
    permissions: "Izin",
    hotkey: "Pintasan keyboard",
    cli: "CLI",
    speech: "Suara",
    sharing: "Berbagi",
    settings: "Pengaturan",
  },
  config: {
    appName: "unbottled.ai",
    folders: {
      private: "Pribadi",
      shared: "Bersama",
      public: "Publik",
      incognito: "Samaran",
      background: "Latar belakang",
      remote: "Jarak jauh",
    },
    foldersShort: {
      private: "Pribadi",
      shared: "Bersama",
      public: "Publik",
      incognito: "Samaran",
      background: "Latar belakang",
      remote: "Jarak jauh",
    },
  },
  enums: {
    role: {
      user: "Pengguna",
      assistant: "Asisten",
      system: "Sistem",
      tool: "Alat",
      error: "Kesalahan",
    },
    threadModerationStatus: {
      visible: "Terlihat",
      underReview: "Sedang ditinjau",
      removed: "Dihapus",
    },
    threadReportReason: {
      spam: "Spam",
      illegal: "Konten ilegal",
      abuse: "Penyalahgunaan atau pelecehan",
      csamFlag: "Masalah keselamatan anak",
      other: "Lainnya",
    },
    threadModerationAction: {
      dismiss: "Tolak laporan dan pulihkan konten",
      remove: "Hapus konten",
      banAuthor: "Hapus konten dan blokir penulis",
    },
    threadStatus: {
      active: "Aktif",
      archived: "Diarsipkan",
      deleted: "Dihapus",
    },
    viewMode: {
      linear: "Linier",
      threaded: "Bercabang",
      flat: "Datar",
      debug: "Debug",
    },
  },
  components: {
    sidebar: {
      login: "Masuk",
      logout: "Keluar",
      footer: {
        account: "Akun",
        profile: "Profil",
        balance: "Saldo",
        buy: "Beli",
        freeCreditsLeft: "Kredit gratis",
      },
    },
    credits: {
      credit: "{{count}} kredit",
      credits: "{{count}} kredit",
    },
    navigation: {
      subscription: "Langganan dan kredit",
      referral: "Program rujukan",
      help: "Bantuan",
      about: "Tentang",
    },
    confirmations: {
      deleteMessage: "Hapus pesan ini?",
    },
    welcomeTour: {
      authDialog: {
        title: "Akses folder Pribadi dan Bersama",
        description:
          "Buat akun atau masuk untuk membuka folder Pribadi dan Bersama. Chat akan tersinkron di semua perangkat.",
        continueTour: "Lanjutkan tur",
        signUp: "Buat akun / Masuk",
      },
      buttons: {
        back: "Kembali",
        close: "Tutup",
        last: "Selesai",
        next: "Lanjut",
        skip: "Lewati",
      },
      welcome: {
        title: "Selamat datang di {{appName}}!",
        description:
          "Privasi jadi prioritas. Pilih dari {{modelCount}} model AI dan atur sendiri penyaringan konten. Kami menjunjung kebebasan berbicara.",
        subtitle: "Kenali cara pakainya lewat tur singkat ini.",
      },
      aiCompanion: {
        title: "Pilih teman ngobrol AI",
        description:
          "Pilih dari {{modelCount}} model AI, mulai dari model populer dan sumber terbuka hingga model tanpa sensor.",
        tip: "Klik untuk membuka daftar dan memilih model AI.",
      },
      rootFolders: {
        title: "Folder chat",
        description:
          "Atur chat dalam folder dengan pengaturan privasi masing-masing:",
        private: {
          name: "Pribadi",
          suffix: "(hanya Anda yang bisa melihat)",
        },
        incognito: {
          name: "Samaran",
          suffix: "(tanpa menyimpan riwayat)",
        },
        shared: {
          name: "Bersama",
          suffix: "(untuk kolaborasi)",
        },
        public: {
          name: "Publik",
          suffix: "(bisa dilihat semua orang)",
        },
      },
      privateFolder: {
        name: "Pribadi",
        suffix: "Folder",
        description:
          "Hanya Anda yang bisa melihat chat pribadi. Gunakan untuk membahas topik sensitif.",
      },
      incognitoFolder: {
        name: "Samaran",
        suffix: "Folder",
        description:
          "Riwayat chat tidak tersimpan di server. Pesan tetap ada di browser sampai Anda menghapusnya.",
        note: "Selama sesi samaran, server kami tidak menyimpan data. Media hasil AI disimpan sementara untuk keperluan teknis.",
      },
      sharedFolder: {
        name: "Bersama",
        suffix: "Folder",
        description:
          "Undang orang tertentu untuk berkolaborasi dengan memberi mereka akses ke folder ini.",
      },
      publicFolder: {
        name: "Publik",
        suffix: "Folder",
        description:
          "Bagikan percakapan AI ke siapa saja. Orang lain bisa melihat utas Anda dan membuat cabang dari utas tersebut.",
        note: "Semua pengguna dan mesin pencari bisa melihat isi folder Publik.",
      },
      newChatButton: {
        title: "Mulai chat baru",
        description:
          "Klik di sini untuk memulai percakapan baru di folder mana pun.",
      },
      sidebarLogin: {
        title: "Masuk untuk mengakses fitur lain",
        description:
          "Buat akun gratis untuk membuka folder Pribadi dan Bersama, menyinkronkan riwayat chat di semua perangkat, dan memberi AI kemampuan mengingat informasi tentang Anda.",
        tip: "Buat akun gratis!",
      },
      subscriptionButton: {
        title: "Kredit dan langganan",
        description:
          "Dapatkan {{credits}} kredit per bulan dengan berlangganan seharga {{price}} per bulan. Akun gratis mendapat {{freeCredits}} kredit per bulan, atau {{freeCreditsMax}} jika berlangganan buletin.",
      },
      chatInput: {
        title: "Ketik pesan",
        description:
          "Ketik pesan, lalu tekan Enter atau klik Kirim untuk ngobrol dengan AI.",
        tip: "Tekan Shift+Enter untuk pindah baris. Anda juga bisa melampirkan file dan gambar.",
      },
      voiceInput: {
        title: "Masukan suara",
        description: "Gunakan mikrofon untuk berbicara dengan AI:",
        options: {
          transcribe: "Ubah ucapan jadi teks",
          sendAudio: "Kirim audio langsung ke AI",
          pauseResume: "Jeda dan lanjutkan rekaman",
        },
      },
      callMode: {
        title: "Mode panggilan",
        description:
          "Aktifkan mode panggilan untuk ngobrol tanpa perlu mengetik atau menekan tombol. AI langsung merespons.",
        tip: "Praktis saat bepergian atau saat lebih nyaman berbicara daripada mengetik.",
      },
      complete: {
        title: "Siap mulai!",
        description: "Tur selesai. Sekarang Anda bisa mulai ngobrol dengan AI.",
        help: "Butuh bantuan? Klik ikon tanda tanya di panel samping kapan saja.",
      },
      authUnlocked: {
        unlocked: "Akses tersedia!",
        privateDescription:
          "Folder Pribadi sudah bisa dibuka. Hanya Anda yang bisa melihat chat di sini.",
        privateNote: "Chat pribadi otomatis tersinkron di semua perangkat.",
        sharedDescription:
          "Folder Bersama sudah bisa dibuka. Undang orang lain untuk berkolaborasi dalam percakapan AI.",
        sharedNote:
          "Anda yang menentukan siapa yang bisa mengakses folder dan utas bersama.",
      },
    },
  },
  selector: {
    loading: "Memuat...",
    best: "Paling sesuai",
    free: "Gratis",
    creditsSingle: "1 kredit",
    creditsExact: "{{cost}} kredit",
    modelOnly: "Hanya model",
    editModelSettings: "Ubah pengaturan model",
    editSettings: "Ubah pengaturan",
    switchSkill: "Ganti keahlian",
    editSkill: "Edit keahlian",
    delete: "Hapus",
    autoSelectedModel: "Berdasarkan filter",
    manualSelectedModel: "Dipilih manual",
    intelligence: "Kecerdasan",
    contentFilter: "Konten",
    maxPrice: "Harga maksimum",
    modelSelection: "Pemilihan model",
    autoModeDescription: "Model yang paling sesuai dipilih berdasarkan filter.",
    manualModeDescription: "Tentukan sendiri model yang ingin dipakai.",
    autoMode: "Berdasarkan filter",
    manualMode: "Manual",
    allModelsCount: "Semua {{count}} model",
    filteredModelsCount: "{{count}} model sesuai filter",
    showFiltered: "Tampilkan hasil filter",
    showAllModels: "Tampilkan semua model",
    showLess: "Tampilkan lebih sedikit",
    showMore: "Tampilkan {{remaining}} lagi",
    showLegacyModels_one: "Tampilkan {{count}} model lama",
    showLegacyModels_other: "Tampilkan {{count}} model lama",
    noMatchingModels: "Tidak ada model yang cocok",
    noModelsWarning: "Tidak ada model yang sesuai dengan filter Anda.",
    useOnce: "Pakai sekali",
    saveAsDefault: "Tambahkan ke favorit",
    deleteSetup: "Hapus konfigurasi",
    content: "Cari konten...",
    characterSetup: "Konfigurasi keahlian",
    noResults: "Tidak ada hasil",
    add: "Tambahkan ke favorit",
    added: "Ditambahkan",
    addNew: "Tambah baru",
    searchSkills: "Cari keahlian...",
    createCustom: "Buat sendiri",
    customizeSettings: "Sesuaikan pengaturan",
    requirements: {
      characterConflict: "Persyaratan keahlian bertentangan",
      tooLow: "terlalu rendah",
      tooHigh: "terlalu tinggi",
      min: "min",
      max: "maks",
    },
  },
  common: {
    newChat: "Chat baru",
    privateChats: "Chat pribadi",
    search: "Cari",
    delete: "Hapus",
    cancel: "Batal",
    save: "Simpan",
    edit: "Edit",
    settings: "Pengaturan",
    close: "Tutup",
    toggleSidebar: "Buka atau tutup panel samping",
    lightMode: "Mode terang",
    darkMode: "Mode gelap",
    searchPlaceholder: "Cari...",
    searchThreadsPlaceholder: "Cari utas...",
    searchResults: "Hasil pencarian",
    noChatsFound: "Chat tidak ditemukan",
    noThreadsFound: "Utas tidak ditemukan",
    enableTTSAutoplay: "Aktifkan putar otomatis TTS",
    disableTTSAutoplay: "Nonaktifkan putar otomatis TTS",
    selector: {
      country: "Negara",
      language: "Bahasa",
    },
    copyButton: {
      copied: "Tersalin!",
      copyToClipboard: "Salin ke papan klip",
      copyAsMarkdown: "Salin sebagai Markdown",
      copyAsText: "Salin sebagai teks",
    },
    assistantMessageActions: {
      cancelLoading: "Batalkan pemuatan",
      stopAudio: "Hentikan audio",
      playAudio: "Putar audio",
      answerAsAI: "Jawab sebagai model AI",
      deleteMessage: "Hapus pesan",
    },
    characterSelector: {
      placeholder: "Pilih keahlian",
      addNewLabel: "Buat keahlian sendiri",
      grouping: {
        bySource: "Menurut sumber",
        byCategory: "Menurut kategori",
        sourceLabels: {
          builtIn: "Bawaan",
          my: "Keahlian saya",
          community: "Komunitas",
        },
        sourceIcons: {
          builtIn: "sparkles",
          my: "user",
          community: "people",
        },
      },
      addDialog: {
        title: "Buat keahlian sendiri",
        fields: {
          name: {
            label: "Nama",
            placeholder: "Masukkan nama keahlian",
          },
          icon: {
            label: "Ikon (emoji)",
            placeholder: "😊",
          },
          description: {
            label: "Deskripsi",
            placeholder: "Jelaskan secara singkat kegunaan keahlian ini",
          },
          systemPrompt: {
            label: "Prompt sistem",
            placeholder: "Tentukan cara kerja keahlian...",
          },
          category: {
            label: "Kategori",
          },
        },
        createCategory: "Buat kategori",
        cancel: "Batal",
        create: "Buat keahlian",
      },
      addCategoryDialog: {
        title: "Buat kategori",
        fields: {
          name: {
            label: "Nama kategori",
            placeholder: "Masukkan nama kategori",
          },
          icon: {
            label: "Ikon (emoji)",
            placeholder: "📁",
          },
        },
        cancel: "Batal",
        create: "Buat kategori",
      },
    },
  },
  actions: {
    newChatInFolder: "Chat baru di folder ini",
    newFolder: "Folder baru",
    deleteFolder: "Hapus folder",
    deleteMessage: "Hapus pesan",
    deleteThisMessage: "Hapus pesan ini",
    searchEnabled: "Pencarian aktif",
    searchDisabled: "Pencarian nonaktif",
    answerAsAI: "Jawab sebagai model AI",
    retry: "Coba lagi dengan model atau keahlian lain",
    branch: "Buat cabang percakapan dari sini",
    editMessage: "Edit pesan",
    stopAudio: "Hentikan pemutaran audio",
    playAudio: "Putar audio",
    copyContent: "Salin ke papan klip",
  },
  dialogs: {
    searchAndCreate: "Cari dan buat",
    deleteChat: 'Hapus chat "{{title}}"?',
    deleteFolderConfirm:
      'Hapus folder "{{name}}" dan pindahkan {{count}} chat ke folder Umum?',
  },
  views: {
    linearView: "Tampilan linier (gaya ChatGPT)",
    threadedView: "Tampilan bercabang (gaya Reddit/Discord)",
    flatView: "Tampilan datar (gaya 4chan)",
    debugView: "Tampilan debug (dengan prompt sistem)",
  },

  screenshot: {
    capturing: "Mengambil tangkapan layar...",
    capture: "Ambil tangkapan layar",
    failed: "Gagal mengambil tangkapan layar",
    failedWithMessage: "Gagal mengambil tangkapan layar: {{message}}",
    tryAgain: "Gagal mengambil tangkapan layar. Coba lagi.",
    noMessages: "Area pesan tidak ditemukan. Pastikan chat sudah berisi pesan.",
    quotaExceeded:
      "Kuota penyimpanan terlampaui. Tangkapan layar terlalu besar.",
    canvasError: "Gagal mengubah tangkapan layar menjadi file gambar.",
  },
  errors: {
    noResponse:
      "AI tidak memberikan respons. Permintaan selesai, tetapi isinya kosong. Coba lagi.",
    noStream: "Gagal mengalirkan respons: pembaca stream tidak tersedia",
    saveFailed: "Gagal menyimpan perubahan",
    branchFailed: "Gagal membuat cabang",
    retryFailed: "Percobaan ulang gagal",
    answerFailed: "Gagal menjawab",
    deleteFailed: "Gagal menghapus",
  },
  errorTypes: {
    streamError: "Gangguan stream",
  },
  hooks: {
    stt: {
      "endpoint-not-available":
        "Endpoint untuk mengubah ucapan menjadi teks tidak tersedia",
      "failed-to-start": "Gagal mulai merekam",
      "permission-denied":
        "Akses mikrofon diblokir. Izinkan mikrofon di pengaturan browser, lalu muat ulang halaman.",
      "permission-denied-ios":
        "Mikrofon diblokir. Buka Pengaturan → Safari → Mikrofon, lalu izinkan akses untuk situs ini.",
      "permission-denied-android":
        "Mikrofon diblokir. Ketuk ikon gembok di bilah alamat → Setelan situs → Mikrofon → Izinkan.",
      "permission-denied-mac":
        "Mikrofon diblokir. Buka Pengaturan Sistem → Privasi & Keamanan → Mikrofon, lalu aktifkan akses untuk browser.",
      "permission-dismissed":
        "Permintaan izin mikrofon ditutup. Ketuk mikrofon lagi, lalu pilih Izinkan.",
      "permission-denied-site":
        "Mikrofon diblokir untuk situs ini. Klik ikon di kiri bilah alamat → Mikrofon → Izinkan, lalu coba lagi.",
      "permission-denied-windows":
        "Mikrofon diblokir. Buka Pengaturan → Privasi → Mikrofon, lalu pastikan browser diizinkan mengaksesnya.",
      "no-microphone":
        "Mikrofon tidak ditemukan. Sambungkan mikrofon atau headset, lalu coba lagi.",
      "microphone-in-use":
        "Aplikasi lain sedang memakai mikrofon. Tutup aplikasi tersebut, lalu coba lagi.",
      "not-supported":
        "Browser ini tidak mendukung akses mikrofon. Coba Chrome, Firefox, atau Safari.",
      "transcription-failed": "Gagal menyalin rekaman ke teks",
      "audio-too-short":
        "Rekaman terlalu singkat. Tahan tombol mikrofon dan bicaralah dengan jelas, lalu coba lagi.",
    },
    tts: {
      "endpoint-not-available":
        "Endpoint untuk mengubah teks menjadi suara tidak tersedia",
      "failed-to-play": "Gagal memutar audio",
      "conversion-failed": "Gagal mengubah teks menjadi suara",
      "failed-to-generate": "Gagal membuat audio",
    },
  },
  post: {
    title: "Chat",
    description: "Antarmuka chat",
  },
  models: {
    descriptions: {
      uncensoredLmV11:
        "Model AI tanpa sensor untuk percakapan kreatif dan bebas.",
      freedomgptLiberty:
        "FreedomGPT Liberty. Model AI tanpa sensor untuk kebebasan berekspresi dan membuat konten kreatif.",
      gabAiArya:
        "Gab AI Arya. Model percakapan AI tanpa sensor yang memberi ruang untuk berekspresi dan berkreasi.",
      gemini31ProPreviewCustomTools:
        "Gemini 3.1 Pro Preview (Custom Tools). Varian Gemini 3.1 Pro yang lebih cermat memilih alat. Model ini mengurangi penggunaan bash dan mengutamakan fungsi pihak ketiga yang lebih efisien untuk agen pemrograman dan alur kerja dengan beberapa alat.",
      gemini31FlashImagePreview:
        "Gemini 3.1 Flash Image Preview. Model multimodal Google yang membuat gambar langsung dari prompt teks dalam chat. Teks dan gambar bisa dihasilkan dalam percakapan yang sama.",
      gemini31FlashLitePreview:
        "Gemini 3.1 Flash Lite Preview. Model Google yang dirancang untuk penggunaan bervolume tinggi. Kinerjanya melampaui Gemini 2.5 Flash Lite dalam pengolahan audio, pemeringkatan RAG, penerjemahan, dan pelengkapan kode.",
      gemini3Pro:
        "Google Gemini 3 Pro. Model AI multimodal dengan kapasitas konteks besar dan kemampuan penalaran tingkat lanjut.",
      gemini35Flash:
        "Gemini 3.5 Flash. Kemampuan pemrograman dan penalaran mendekati Pro dengan biaya Flash. Mendukung teks, gambar, video, audio, dan PDF. Agen dapat berjalan paralel. Atur tingkat penalaran dari minimal hingga tinggi sesuai kebutuhan biaya dan kinerja.",
      gemini3Flash:
        "Google Gemini 3 Flash. Model AI multimodal yang efisien untuk respons cepat.",
      deepseekV32:
        "DeepSeek V3.2. Model penalaran berkinerja tinggi dengan kemampuan pemrograman tingkat lanjut.",
      deepseekV4Pro:
        "DeepSeek V4 Pro. Model MoE dengan 1,6 triliun parameter dan konteks 1 juta token. Dirancang untuk menganalisis seluruh basis kode, bernalar pada masalah kompleks, dan menjalankan alur kerja agen bertahap.",
      deepseekV4Flash:
        "DeepSeek V4 Flash. Model MoE dengan 284 miliar parameter, konteks 1 juta token, inferensi cepat, dan kemampuan pemrograman tinggi dengan biaya nyaris nol. Cocok untuk beban kerja bervolume tinggi.",
      gpt55:
        "GPT-5.5. Model terdepan OpenAI untuk pekerjaan profesional yang kompleks. Penalaran lebih baik, lebih andal, dan lebih hemat token. Konteks lebih dari 1 juta token dengan masukan teks dan gambar.",
      gpt55Pro:
        "GPT-5.5 Pro. Model OpenAI dengan kemampuan tertinggi untuk penalaran mendalam pada pekerjaan kompleks dan berisiko tinggi. Konteks lebih dari 1 juta token untuk pemecahan masalah jangka panjang, pemrograman dengan agen, dan eksekusi bertahap yang presisi.",
      gpt54Pro:
        "GPT-5.4 Pro. Model OpenAI paling canggih dengan penalaran yang ditingkatkan, konteks lebih dari 1 juta token, dan kinerja lebih baik untuk tugas kompleks dan berisiko tinggi.",
      gpt54:
        "GPT-5.4. Model terdepan terbaru OpenAI yang menggabungkan Codex dan GPT. Konteks lebih dari 1 juta token untuk penalaran dengan banyak informasi, pemrograman, dan analisis multimodal.",
      gpt53Codex:
        "GPT-5.3-Codex. Model agen pemrograman tercanggih OpenAI yang memadukan rekayasa perangkat lunak tingkat lanjut dengan penalaran yang luas. Cocok untuk pekerjaan pengembangan kompleks dan alur kerja panjang yang memakai alat.",
      gpt53Chat:
        "GPT-5.3 Chat. Model percakapan ChatGPT yang diperbarui untuk jawaban lebih akurat dan sesuai konteks, dengan jauh lebih sedikit penolakan dan peringatan yang tidak perlu.",
      gpt52Pro:
        "GPT-5.2 Pro. Model OpenAI dengan kemampuan penalaran dan pemrograman yang ditingkatkan.",
      gpt52:
        "GPT-5.2. Model OpenAI berkinerja tinggi untuk analisis dan tugas kompleks.",
      gpt52_chat:
        "GPT-5.2 Chat. Model OpenAI yang dioptimalkan untuk percakapan.",
      dolphin3_0_r1_mistral_24b:
        "Dolphin 3.0 R1 Mistral 24B. Model bahasa besar tanpa sensor berbasis Mistral.",
      dolphinLlama3_70B:
        "Dolphin Llama 3 70B. Model bahasa besar tanpa sensor berbasis Llama 3.",
      veniceUncensored:
        "Venice Uncensored 1.1. Model AI dengan sensor paling longgar dan dukungan pemanggilan alat. Dirancang untuk kebebasan berkreasi dan percakapan yang terasa alami. Cocok untuk menjelajah ide, bermain peran, dan berdialog tanpa sensor dengan batasan konten minimal.",
      claudeOpus45:
        "Claude Opus 4.5. Model Claude dengan kemampuan tertinggi untuk penalaran dan kerja kreatif.",
      claudeOpus46:
        "Claude Opus 4.6. Model Claude dengan kemampuan penalaran dan kreativitas tinggi.",
      claudeOpus47:
        "Claude Opus 4.7. Model Opus generasi sebelumnya. Penerusnya adalah 4.8.",
      claudeOpus48:
        "Claude Opus 4.8. Model Opus Anthropic berkemampuan tertinggi yang tersedia untuk umum. Dirancang untuk kerja agen jangka panjang, pemrograman rumit, dan penalaran bertahap dengan keluaran panjang. Konteks 1 juta token. Menerima teks, gambar, dan file.",
      claudeSonnet46:
        "Claude Sonnet 4.6. Model kelas Sonnet dengan kemampuan tertinggi dari Anthropic untuk pemrograman, agen, dan pekerjaan profesional.",
      claudeHaiku45:
        "Claude Haiku 4.5. Model Claude yang dioptimalkan untuk respons cepat dan biaya rendah.",
      glm5_1:
        "GLM-5.1. Model pemrograman Z.AI generasi baru untuk tugas jangka panjang. Mampu bekerja mandiri selama lebih dari 8 jam pada satu tugas, dari menyusun rencana dan menjalankannya hingga memperbaiki hasil agar layak dipakai dalam pekerjaan rekayasa.",
      glm5: "GLM-5. Model dasar sumber terbuka unggulan Z.AI untuk merancang sistem kompleks dan menjalankan agen dalam jangka panjang. Kinerjanya menyaingi model sumber tertutup terkemuka.",
      glm5Turbo:
        "GLM-5 Turbo. Model Z.AI generasi baru untuk penggunaan dengan agen. Inferensinya cepat, lebih baik dalam mengurai instruksi kompleks, dan lebih stabil pada tugas panjang.",
      glm46:
        "GLM-4 6B. Model AI dwibahasa Mandarin dan Inggris yang efisien untuk berbagai tugas umum.",
      glm47:
        "GLM-4 7B. Model dwibahasa Mandarin dan Inggris dengan penalaran dan pemrograman yang ditingkatkan.",
      glm47Flash:
        "GLM-4 7B Flash. Model Mandarin dan Inggris yang dioptimalkan untuk respons sangat cepat.",
      kimiK2:
        "Kimi K2. Model AI asal Tiongkok yang unggul dalam memahami konteks.",
      kimiK2_5:
        "Kimi K2.5. Model generasi sebelumnya dari Moonshot AI untuk penalaran dengan konteks panjang dan pemrograman.",
      kimiK2_6:
        "Kimi K2.6. Model multimodal Moonshot AI generasi baru untuk tugas pemrograman jangka panjang, pembuatan UI/UX dari prompt dan gambar, serta koordinasi ratusan subagen yang bekerja paralel.",
      claudeSonnet45:
        "Claude Sonnet 4.5. Model Sonnet generasi sebelumnya dari Anthropic dengan kemampuan pemrograman dan analisis yang baik.",
      claudeAgentSonnet:
        "Claude Agent Sonnet. Agen AI mandiri berbasis Claude Sonnet melalui Agent SDK Anthropic. Bisa bernalar dan menjalankan alat sendiri.",
      claudeAgentHaiku:
        "Claude Agent Haiku. Agen AI mandiri berbasis Claude Haiku melalui Agent SDK Anthropic. Dioptimalkan agar cepat saat menjalankan alat.",
      claudeAgentOpus:
        "Claude Agent Opus. Agen AI mandiri berkemampuan tertinggi, berbasis Claude Opus melalui Agent SDK Anthropic. Dapat menjalankan alat.",
      grok4:
        "Grok 4. Model penalaran unggulan xAI yang dapat memahami gambar dan mencari di web.",
      grok4Fast:
        "Grok 4 Fast. Model xAI untuk respons cepat dengan konteks 2 juta token.",
      grok43:
        "Grok 4.3. Model penalaran xAI dengan konteks 1 juta token, akurasi faktual tinggi, dan penalaran yang selalu aktif untuk tugas agen serta riset mendalam.",
      grok420Beta:
        "Grok 4.20 (Legacy). Model unggulan xAI generasi sebelumnya. Agen dapat memanggil alat, tingkat halusinasinya rendah, dan konteksnya 2 juta token.",
      gpt5Pro:
        "GPT-5 Pro. Model premium OpenAI untuk penalaran dan pemrograman tingkat lanjut.",
      gpt5Codex:
        "GPT-5 Codex. Model khusus OpenAI untuk pemrograman dan tugas teknis.",
      gpt51Codex:
        "GPT 5.1 Codex. Model pemrograman OpenAI yang diperbarui dengan kemampuan kreatif dan pemrograman yang lebih baik.",
      gpt51:
        "GPT 5.1. Model serbaguna OpenAI yang efisien dengan kemampuan penalaran dan analisis yang baik.",
      gpt5: "GPT-5. Model unggulan OpenAI yang mampu menangani beragam tugas.",
      gpt54Mini:
        "GPT-5.4 Mini. Varian GPT-5.4 yang hemat biaya untuk tugas bervolume tinggi yang memerlukan penalaran, pemrograman, dan penggunaan alat.",
      gpt54Nano:
        "GPT-5.4 Nano. Model OpenAI paling ringan dan hemat biaya untuk tugas yang harus cepat, seperti klasifikasi, ekstraksi data, dan menjalankan subagen.",
      gpt5Mini:
        "GPT-5 Mini. Model OpenAI yang ringan dan cepat untuk tugas sehari-hari.",
      gpt5Nano:
        "GPT-5 Nano. Model OpenAI paling kecil dan terjangkau untuk percakapan sederhana.",
      gptOss120b:
        "GPT-OSS 120B. Model sumber terbuka OpenAI dengan 120 miliar parameter dan kemampuan pemrograman yang baik.",
      kimiK2Thinking:
        "Kimi K2 Thinking. Model Kimi yang berfokus pada penalaran, dengan kemampuan analisis dan berpikir bertahap yang ditingkatkan.",
      minimaxM27:
        "MiniMax M2.7. Model agen MiniMax generasi baru untuk bekerja secara mandiri atau bersama agen lain dalam alur kerja produksi, seperti menelusuri masalah kode, membuat model keuangan, dan menyusun dokumen.",
      mimoV2Pro:
        "MiMo V2 Pro. Model dasar unggulan Xiaomi dengan lebih dari 1 triliun parameter dan konteks 1 juta token. Dioptimalkan untuk mengoordinasikan agen, mengotomatiskan alur kerja kompleks, dan menangani pekerjaan rekayasa di lingkungan produksi.",
      glm45Air:
        "GLM 4.5 AIR. Model ringan Z.AI yang sangat cepat untuk percakapan.",
      glm45v: "GLM 4.5v. Model Z.AI yang bisa memahami gambar dan diajak chat.",
      geminiFlash25Lite:
        "Gemini 2.5 Flash Lite. Model dasar dalam lini Gemini dari Google, dengan kapasitas konteks besar dan respons cepat.",
      geminiFlash25Flash:
        "Gemini 2.5 Flash. Model multimodal Google yang efisien untuk tugas cepat, dengan konteks 1 juta token.",
      geminiFlash25Pro:
        "Gemini 2.5 Pro. Model Pro Google generasi sebelumnya dengan kapasitas konteks besar dan kemampuan penalaran yang baik.",
      deepseekV31:
        "DeepSeek V3.1. Model DeepSeek generasi sebelumnya untuk pemrograman dan analisis.",
      deepseekR1:
        "DeepSeek R1. Model DeepSeek yang berfokus pada penalaran dan pemecahan masalah bertahap.",
      qwen3235bFree:
        "Qwen3 235B. Model terbuka Alibaba dengan 235 miliar parameter untuk pemrograman dan penalaran kompleks.",
      deepseekR1Distill:
        "DeepSeek R1 Distill. Versi ringkas hasil distilasi DeepSeek R1 yang tetap bisa bernalar dengan efisien.",
      qwen257b:
        "Qwen 2.5 7B. Model ringkas Alibaba dengan 7 miliar parameter untuk percakapan cepat dan terjangkau.",
      dallE3:
        "DALL-E 3. Model OpenAI yang membuat gambar berkualitas tinggi dan detail dari prompt teks.",
      gptImage1:
        "GPT-Image-1. Model OpenAI untuk membuat gambar dengan cepat dan biaya terjangkau.",
      fluxSchnell:
        "Flux Schnell. Model Black Forest Labs yang dioptimalkan untuk membuat gambar dengan cepat.",
      fluxPro:
        "Flux Pro 1.1. Model gambar profesional Black Forest Labs yang menghasilkan gambar berkualitas dan mengikuti prompt dengan baik.",
      flux2Max:
        "FLUX.2 Max. Model gambar kelas tertinggi Black Forest Labs dengan kualitas gambar, pemahaman prompt, dan konsistensi pengeditan terbaik di lininya.",
      flux2Klein4b:
        "FLUX.2 Klein 4B. Model gambar Black Forest Labs yang paling cepat dan hemat biaya untuk produksi dalam jumlah besar.",
      riverflowV2Pro:
        "Riverflow V2 Pro. Model pembuat gambar andalan Sourceful. Pengaturannya presisi dan teks tampil sempurna pada gambar.",
      riverflowV2Fast:
        "Riverflow V2 Fast. Model pembuat gambar tercepat Sourceful untuk penggunaan produksi yang membutuhkan waktu respons singkat.",
      riverflowV2MaxPreview:
        "Riverflow V2 Max Preview. Varian pratinjau Sourceful dengan kemampuan tertinggi. Membuat gambar dari teks maupun gambar lain dalam satu model.",
      riverflowV2StandardPreview:
        "Riverflow V2 Standard Preview. Varian pratinjau standar Sourceful untuk membuat gambar dari teks maupun gambar lain. Kinerjanya melampaui seri Riverflow 1.",
      riverflowV2FastPreview:
        "Riverflow V2 Fast Preview. Varian pratinjau tercepat Sourceful untuk membuat gambar dari teks maupun gambar lain, dengan harga terendah di lininya.",
      flux2Flex:
        "FLUX.2 Flex. Model gambar Black Forest Labs yang unggul dalam menampilkan teks rumit, menata tipografi, dan mengedit gambar dengan beberapa referensi dalam satu model.",
      flux2Pro:
        "FLUX.2 Pro. Model pembuat dan penyunting gambar kelas atas Black Forest Labs. Kualitas visual tinggi, mengikuti prompt dengan baik, dan menjaga tampilan karakter tetap konsisten.",
      gemini3ProImagePreview:
        "Nano Banana Pro (Gemini 3 Pro Image Preview). Model gambar Google yang paling canggih. Penalaran multimodal lebih baik, hasil visual terperinci dan sesuai konteks dunia nyata, serta tampilan teks terbaik di kelasnya.",
      gpt5ImageMini:
        "GPT-5 Image Mini. Model multimodal OpenAI yang memadukan kemampuan bahasa GPT-5 Mini dengan pembuatan gambar yang cepat dan terjangkau.",
      gpt5Image:
        "GPT-5 Image. Model multimodal unggulan OpenAI yang memadukan kemampuan bahasa GPT-5 dengan pembuatan dan penyuntingan gambar tingkat lanjut.",
      gpt54Image2:
        "GPT-5.4 Image 2. Model multimodal generasi baru OpenAI yang menggabungkan penalaran GPT-5.4 dengan pembuatan gambar GPT Image 2. Bisa berganti dari pemrograman ke analisis atau membuat visual dalam percakapan yang sama.",
      seedream45:
        "Seedream 4.5. Model gambar terbaru ByteDance dengan hasil edit yang lebih konsisten, potret yang lebih rapi, dan komposisi beberapa gambar yang lebih baik.",
      sdxl: "Stable Diffusion XL. Model terbuka Stability AI untuk membuat gambar berkualitas tinggi.",
      cassetteMusic:
        "CassetteAI Music. Membuat musik dari teks dengan cepat lewat Fal.ai, hingga tiga menit per klip.",
      musicgenStereo:
        "MusicGen Stereo. Model sumber terbuka Meta untuk membuat musik stereo lewat Replicate.",
      stableAudio:
        "Stable Audio. Model Stability AI untuk membuat klip musik dan audio berkualitas tinggi.",
      udioV2:
        "Udio v2. Membuat musik dengan AI, lengkap dengan vokal dan hasil setara produksi penuh.",
      modelsLabMusicGen:
        "ModelsLab Music Gen. Membuat musik dengan AI dari prompt teks, dengan keluaran MP3/WAV/FLAC.",
      modelsLabElevenlabsMusic:
        "ElevenLabs Music. Membuat musik berkualitas tinggi dengan ElevenLabs lewat ModelsLab.",
      modelsLabSonautoSong:
        "Sonauto Song. Membuat lagu lengkap dengan vokal dalam berbagai genre, hingga 4 menit 45 detik.",
      modelsLabLyria3:
        "Lyria 3. Model Google yang membuat musik orisinal berdurasi 30 detik dari teks.",
      modelsLabCogVideoX:
        "CogVideoX. Model ModelsLab untuk membuat klip video pendek dari teks.",
      modelsLabWanx: "Wanx. Model ModelsLab untuk membuat video dari teks.",
      modelsLabWan22:
        "Wan 2.2 Ultra. Model ModelsLab untuk membuat video berkualitas tinggi dari teks.",
      modelsLabWan21:
        "Wan 2.1 Ultra. Model ModelsLab untuk membuat video dari teks dengan kualitas yang ditingkatkan.",
      modelsLabWan25T2V:
        "Wan 2.5 T2V. Model Wan 2.5 dari ModelsLab untuk membuat video dari teks.",
      modelsLabWan25I2V:
        "Wan 2.5 I2V. Model Wan 2.5 dari ModelsLab untuk membuat video dari gambar.",
      modelsLabWan27T2V:
        "Wan 2.7 T2V. Model Wan 2.7 terbaru Alibaba untuk membuat video dari teks, dengan pilihan rasio aspek dan resolusi 1080p.",
      modelsLabWan26T2V:
        "Wan 2.6 T2V. Model Wan 2.6 dari ModelsLab untuk membuat video dari teks.",
      modelsLabWan26I2V:
        "Wan 2.6 I2V. Model Wan 2.6 dari ModelsLab untuk membuat video dari gambar.",
      modelsLabWan26I2VFlash:
        "Wan 2.6 I2V Flash. Model Wan 2.6 dari ModelsLab untuk membuat video dari gambar dengan cepat.",
      modelsLabSeedanceT2V:
        "Seedance T2V. Model BytePlus untuk membuat video dari teks.",
      modelsLabSeedanceI2V:
        "Seedance I2V. Model BytePlus untuk membuat video dari gambar.",
      modelsLabOmnihuman:
        "Omnihuman. Model BytePlus untuk membuat video dengan sosok manusia.",
      modelsLabSeedance1ProI2V:
        "Seedance 1.0 Pro I2V. Model profesional BytePlus untuk membuat video dari gambar.",
      modelsLabSeedance1ProFastI2V:
        "Seedance 1.0 Pro Fast I2V. Model profesional BytePlus untuk membuat video dari gambar dengan cepat.",
      modelsLabSeedance1ProFastT2V:
        "Seedance 1.0 Pro Fast T2V. Model profesional BytePlus untuk membuat video dari teks dengan cepat.",
      modelsLabOmnihuman15:
        "Omnihuman 1.5. Model BytePlus yang ditingkatkan untuk membuat video dengan sosok manusia.",
      modelsLabSeedance15Pro:
        "Seedance 1.5 Pro. Model video tingkat lanjut dari BytePlus.",
      modelsLabVeo2:
        "Veo 2. Model Google untuk membuat video berkualitas tinggi lewat ModelsLab.",
      modelsLabVeo3: "Veo 3. Model video terbaru Google lewat ModelsLab.",
      modelsLabVeo3Fast:
        "Veo 3 Fast. Model Google untuk membuat video dengan cepat lewat ModelsLab.",
      modelsLabVeo3FastPreview:
        "Veo 3 Fast Preview. Model pratinjau Google untuk membuat video dengan cepat lewat ModelsLab.",
      modelsLabVeo31:
        "Veo 3.1. Model video Veo 3 Google yang ditingkatkan, tersedia lewat ModelsLab.",
      modelsLabVeo31Fast:
        "Veo 3.1 Fast. Model Veo 3.1 cepat dari Google lewat ModelsLab.",
      modelsLabKlingV21I2V:
        "Kling V2.1 I2V. Model versi 2.1 dari Kling AI untuk membuat video dari gambar.",
      modelsLabKlingV25TurboI2V:
        "Kling V2.5 Turbo I2V. Model turbo versi 2.5 dari Kling AI untuk membuat video dari gambar.",
      modelsLabKlingV25TurboT2V:
        "Kling V2.5 Turbo T2V. Model turbo versi 2.5 dari Kling AI untuk membuat video dari teks.",
      modelsLabKlingV2MasterT2V:
        "Kling V2 Master T2V. Model kelas Master Kling AI untuk membuat video dari teks.",
      modelsLabKlingV2MasterI2V:
        "Kling V2 Master I2V. Model kelas Master Kling AI untuk membuat video dari gambar.",
      modelsLabKlingV21MasterT2V:
        "Kling V2.1 Master T2V. Model kelas Master Kling AI versi 2.1 untuk membuat video dari teks.",
      modelsLabKlingV21MasterI2V:
        "Kling V2.1 Master I2V. Model kelas Master Kling AI versi 2.1 untuk membuat video dari gambar.",
      modelsLabKlingV16MultiI2V:
        "Kling V1.6 Multi I2V. Model versi 1.6 dari Kling AI untuk membuat video dari beberapa gambar.",
      modelsLabKling30T2V:
        "Kling 3.0 T2V. Model versi 3.0 dari Kling AI untuk membuat video dari teks.",
      modelsLabLtx2ProT2V:
        "LTX 2 PRO T2V. Model profesional LTX untuk membuat video dari teks.",
      modelsLabLtx2ProI2V:
        "LTX 2 PRO I2V. Model profesional LTX untuk membuat video dari gambar.",
      modelsLabLtx23ProI2V:
        "LTX 2.3 Pro I2V. Model profesional LTX yang ditingkatkan untuk membuat video dari gambar.",
      modelsLabHailuo23T2V:
        "Hailuo 2.3 T2V. Model MiniMax versi 2.3 untuk membuat video dari teks.",
      modelsLabHailuo02T2V:
        "Hailuo 02 T2V. Model 02 MiniMax untuk membuat video dari teks.",
      modelsLabHailuo23I2V:
        "Hailuo 2.3 I2V. Model MiniMax versi 2.3 untuk membuat video dari gambar.",
      modelsLabHailuo23FastI2V:
        "Hailuo 2.3 Fast I2V. Model MiniMax versi 2.3 untuk membuat video dari gambar dengan cepat.",
      modelsLabHailuo02I2V:
        "Hailuo 02 I2V. Model 02 MiniMax untuk membuat video dari gambar.",
      modelsLabHailuo02StartEnd:
        "Hailuo 02 Start/End. Model MiniMax untuk membuat video dari bingkai awal dan akhir.",
      modelsLabSora2: "Sora 2. Model video Sora 2 dari OpenAI lewat ModelsLab.",
      modelsLabSora2Pro:
        "Sora 2 Pro. Model video Sora 2 Pro dari OpenAI lewat ModelsLab.",
      modelsLabGen4Aleph:
        "Gen4 Aleph. Model video Gen4 Aleph dari Runway lewat ModelsLab.",
      modelsLabLipsync2:
        "Lipsync 2. Model video dari Sync untuk menyelaraskan gerak bibir dengan audio.",
      modelsLabGrokT2V:
        "Grok T2V. Model Grok dari xAI untuk membuat video dari teks lewat ModelsLab.",
      modelsLabGrokI2V:
        "Grok I2V. Model Grok dari xAI untuk membuat video dari gambar lewat ModelsLab.",
      klingV30Std:
        "Kling 3.0 Standard. Model video kelas standar Kuaishou dengan T2V dan I2V lewat OpenRouter.",
      klingVideoO1:
        "Kling Video O1. Model pembuat video Kuaishou dengan penalaran yang ditingkatkan, tersedia lewat OpenRouter.",
      veo31Lite:
        "Veo 3.1 Lite. Model video Google yang hemat biaya untuk membuat video dalam jumlah besar lewat OpenRouter.",
      seedance2:
        "Seedance 2.0. Model video ByteDance generasi baru yang menjaga tampilan karakter tetap konsisten dan membuat video dari referensi lewat OpenRouter.",
      seedance2Fast:
        "Seedance 2.0 Fast. Model ByteDance untuk membuat video dengan cepat lewat OpenRouter.",
      happyhorse11:
        "HappyHorse 1.1. Model video Alibaba dengan dukungan T2V, I2V, dan gambar referensi lewat OpenRouter.",
      happyhorse10:
        "HappyHorse 1.0. Model video Alibaba dengan dukungan T2V, I2V, dan gambar referensi lewat OpenRouter.",
      modelsLabGen4T2ITurbo:
        "Gen4 T2I Turbo. Model Runway untuk membuat gambar dari teks dengan cepat lewat ModelsLab.",
      modelsLabGen4Image:
        "Gen4 Image. Model Gen4 dari Runway untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabWan27T2I:
        "Wan 2.7 T2I. Model Wan 2.7 dari Alibaba untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabGrokT2I:
        "Grok Imagine T2I. Model Grok dari xAI untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabZImageBase:
        "Z Image Base. Model ModelsLab untuk membuat gambar dari teks dengan cepat dan biaya terjangkau.",
      modelsLabZImageTurbo:
        "Z Image Turbo. Model ModelsLab untuk membuat gambar dari teks dengan sangat cepat.",
      modelsLabFlux2MaxT2I:
        "Flux 2 Max T2I. Model Flux 2 Max dari Black Forest Labs untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabFluxPro11Ultra:
        "Flux Pro 1.1 Ultra. Model Flux Pro Ultra berkualitas tinggi dari Black Forest Labs lewat ModelsLab.",
      modelsLabFluxPro11:
        "Flux Pro 1.1. Model Black Forest Labs untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabFlux2ProT2I:
        "Flux 2 Pro T2I. Model Flux 2 Pro dari Black Forest Labs untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabFlux2DevT2I:
        "Flux 2 Dev T2I. Model Flux 2 Dev dari Black Forest Labs untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabFluxT2I:
        "Flux T2I. Model Flux dari Black Forest Labs untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabSeedream45T2I:
        "Seedream 4.5 T2I. Model Seedream 4.5 dari ByteDance untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabSeedream40T2I:
        "Seedream 4.0 T2I. Model Seedream 4.0 dari ByteDance untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabSeedreamT2I:
        "Seedream T2I. Model Seedream dari ByteDance untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabImagen4Ultra:
        "Imagen 4 Ultra. Model pembuat gambar Google dengan kualitas tertinggi, tersedia lewat ModelsLab.",
      modelsLabImagen4:
        "Imagen 4. Model Google untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabImagen4Fast:
        "Imagen 4 Fast. Model Google untuk membuat gambar dari teks dengan cepat lewat ModelsLab.",
      modelsLabImagen3:
        "Imagen 3. Model Google untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabNanoBananaPro:
        "Nano Banana Pro. Membuat gambar berkualitas tinggi lewat ModelsLab.",
      modelsLabNanoBanana: "Nano Banana. Membuat gambar lewat ModelsLab.",
      modelsLabQwenT2I:
        "Qwen T2I. Model Qwen dari Alibaba untuk membuat gambar dari teks lewat ModelsLab.",
      modelsLabRealtimeT2I:
        "Realtime T2I. Model ModelsLab untuk membuat gambar langsung dari teks dengan sangat cepat.",
      claudeSonnet5:
        "Claude Sonnet 5. Model kelas Sonnet dari Anthropic yang menyeimbangkan kemampuan untuk pemrograman, penggunaan agen, dan pekerjaan analitis. Konteks 1 juta token.",
      claudeOpus5:
        "Claude Opus 5. Model unggulan Anthropic untuk tugas agen dan analisis yang paling berat. Konteks 1 juta token.",
      claudeOpus5Fast:
        "Claude Opus 5 Fast. Varian Claude Opus 5 untuk beban kerja bervolume tinggi yang memerlukan waktu respons singkat. Konteks 1 juta token.",
      claudeFable5:
        "Claude Fable 5. Model terdepan terbaru Anthropic yang memadukan penalaran mendalam, sintesis kreatif, dan perencanaan jangka panjang. Konteks 1 juta token.",
      grok45:
        "Grok 4.5. Model penalaran xAI yang memahami gambar dan memiliki kebijakan konten terbuka. Konteks 500 ribu token.",
      grok46:
        "Grok 4.6. Model Grok terbaru dari xAI dengan penalaran dan pemrograman yang lebih baik. Konteks 500 ribu token.",
      gpt56Luna:
        "GPT-5.6 Luna. Model OpenAI yang ringan, cepat, dan sangat hemat untuk tugas sehari-hari. Konteks 1,05 juta token.",
      gpt56LunaPro:
        "GPT-5.6 Luna Pro. Varian Luna yang lebih baik dalam membuat kode dan mengikuti instruksi. Konteks 1,05 juta token.",
      gpt56Terra:
        "GPT-5.6 Terra. Model kelas menengah OpenAI yang menyeimbangkan kemampuan dan biaya. Unggul dalam pemrograman dan penalaran. Konteks 1,05 juta token.",
      gpt56TerraPro:
        "GPT-5.6 Terra Pro. Varian Terra dengan penalaran dan analisis yang lebih mendalam. Konteks 1,05 juta token.",
      gpt56Sol:
        "GPT-5.6 Sol. Model penalaran premium OpenAI dengan kinerja mutakhir untuk tugas kompleks. Konteks 1,05 juta token.",
      gpt56SolPro:
        "GPT-5.6 Sol Pro. Model GPT kelas tertinggi yang memadukan penalaran tingkat lanjut dengan kemampuan kreatif dan analisis mendalam. Konteks 1,05 juta token.",
      gemini36Flash:
        "Gemini 3.6 Flash. Model Flash Google yang menerima masukan multimodal dan unggul dalam pemrograman. Konteks 1 juta token.",
      gemini35FlashLite:
        "Gemini 3.5 Flash Lite. Model Google yang cepat dan sangat terjangkau untuk tugas sederhana. Konteks 1 juta token.",
      gemini37Flash:
        "Gemini 3.7 Flash. Model seri Flash terbaru Google dengan kemampuan penalaran dan multimodal yang ditingkatkan. Konteks 1,05 juta token.",
      kimiK3:
        "Kimi K3. Model terdepan terbaru Moonshot AI untuk penalaran multimodal dengan konteks panjang dan penggunaan agen tingkat lanjut. Konteks 1,05 juta token.",
      glm52:
        "GLM-5.2. Model dasar Z.AI generasi baru dengan penalaran yang baik dan inferensi cepat. Konteks 1,05 juta token.",
      minimaxM3:
        "MiniMax M3. Model unggulan MiniMax dengan kemampuan pemrograman dan penalaran yang baik, dengan harga kompetitif. Konteks 1,05 juta token.",
      qwen37Flash:
        "Qwen 3.7 Flash. Model hemat Alibaba yang sangat cepat untuk beban kerja bervolume tinggi. Konteks 1 juta token.",
      qwen38Max:
        "Qwen 3.8 Max. Model penalaran terbaik Alibaba dengan kinerja setara model terdepan. Konteks 1 juta token.",
      mimoV25:
        "MiMo V2.5. Model penalaran Xiaomi yang efisien dan unggul dalam pemrograman. Konteks 1,05 juta token.",
      mimoV25Pro:
        "MiMo V2.5 Pro. Model penalaran premium Xiaomi untuk analisis dan pemrograman tingkat lanjut. Konteks 1,05 juta token.",
      metaMuseSpark12:
        "Meta Muse Spark 1.2. Model penalaran multimodal Meta yang menerima masukan gambar, audio, dan video. Unggul dalam analisis lintas format. Konteks 1,05 juta token.",
      mistralMedium35:
        "Mistral Medium 3.5. Model kelas menengah Mistral AI yang memahami gambar dan unggul dalam pemrograman. Konteks 262 ribu token.",
      claudeOpus55:
        "Claude Opus 5.5. Model terbaik Anthropic untuk pekerjaan agen, pemrograman, dan analisis paling berat. Kini 20% lebih murah dari Opus 5. Konteks 1 juta token.",
      claudeSonnet55:
        "Claude Sonnet 5.5. Model andalan Anthropic untuk kerja harian. Kemampuan pemrograman dan agen mendekati Opus dengan harga Sonnet. Konteks 1 juta token.",
      claudeHaiku55:
        "Claude Haiku 5.5. Model tercepat Anthropic yang memahami gambar, bisa memakai alat, dan punya konteks 1 juta token dengan biaya sepersepuluh harga Haiku 4.5.",
      claudeFable51:
        "Claude Fable 5.1. Model penalaran terdepan Anthropic untuk sintesis mendalam dan perencanaan jangka panjang. Lebih tajam dari Fable 5. Konteks 1 juta token.",
      claudeFable52:
        "Claude Fable 5.2. Model penalaran terdepan Anthropic dengan sintesis lebih mendalam dan perencanaan jangka panjang lebih konsisten daripada Fable 5.1, dengan harga lebih rendah. Konteks 1 juta token.",
      gpt6Astra:
        "Model unggulan Astra sebelumnya mendukung teks, gambar, dan alat. Penerusnya adalah GPT-6.2 Astra.",
      gpt6AstraPro:
        "GPT-6 Astra Pro. GPT-6 Astra dengan waktu penalaran lebih panjang. Respons lebih lambat, tetapi lebih teliti. Konteks 1,05 juta token.",
      gpt61Sol:
        "Versi Sol sebelumnya mendukung teks, gambar, dan alat. Penerusnya adalah GPT-6.2 Sol.",
      gpt61SolPro:
        "GPT-6.1 Sol Pro. GPT-6.1 Sol dengan waktu penalaran lebih panjang untuk analisis dan pemrograman kompleks. Konteks 1,05 juta token.",
      gpt61Terra:
        "GPT-6.1 Terra. Model kelas menengah OpenAI dengan kemampuan pemrograman dan penalaran yang baik dengan harga untuk penggunaan sehari-hari. Konteks 1,05 juta token.",
      gpt61TerraPro:
        "GPT-6.1 Terra Pro. GPT-6.1 Terra dengan penalaran lebih mendalam untuk pekerjaan yang membutuhkan banyak analisis. Konteks 1,05 juta token.",
      gpt6Luna:
        "GPT-6 Luna. Model ringan OpenAI untuk jawaban cepat dengan biaya beberapa sen. Konteks 1,05 juta token.",
      gpt6LunaPro:
        "GPT-6 Luna Pro. GPT-6 Luna dengan penalaran tambahan. Lebih baik dalam menulis kode dan mengikuti instruksi, dengan harga tetap rendah. Konteks 1,05 juta token.",
      gemini4Argon:
        "Gemini 4 Argon. Model unggulan baru Google. Menerima teks, gambar, video, dan audio untuk penalaran tingkat lanjut. Konteks 1 juta token.",
      gemini38Flash:
        "Gemini 3.8 Flash. Model Flash terbaru Google yang cepat, mendukung masukan multimodal, dan unggul dalam pemrograman. Konteks 1 juta token.",
      grok47:
        "Grok 4.7. Model Grok terbaru dari xAI. Penalaran dan pemrograman lebih baik, dengan kebijakan konten terbuka dan kemampuan memahami gambar. Konteks 500 ribu token.",
      kimiK31Pro:
        "Kimi K3.1 Pro. Model berkemampuan tertinggi dari Moonshot AI untuk penalaran multimodal dan menjalankan agen dalam waktu lama. Konteks 1 juta token.",
      gpt62Sol:
        "Sol membaca teks dan gambar, menulis kode, serta memanggil alat.",
      gpt62Astra:
        "Astra menangani pekerjaan rekayasa dan analisis yang kompleks dengan teks, gambar, dan alat.",
      superGemma426b:
        "Gemma 4 yang disetel oleh Jiunsong bisa membaca satu gambar bersama teks dan memanggil alat.",
      deepseekV41FlashCsf:
        "DeepSeek V4.1 Flash yang disetel jcartu untuk menghapus penolakan dengan ablasi. Model ini menangani teks, penalaran, dan pemanggilan alat.",
      maiImage27:
        "Model pembuat gambar dari teks milik Microsoft ini menghasilkan gambar 1K melalui jalur ini.",
      maiImage27Flash:
        "Varian MAI Image 2.7 yang lebih cepat ini menghasilkan gambar 1K dari teks.",
      qwen4Max:
        "Qwen 4 Max. Model unggulan baru Alibaba untuk penalaran, pemrograman, dan analisis tingkat lanjut. Bisa membaca gambar dan video. Konteks 1 juta token.",
      kimiK31ProUncensored:
        "Kimi K3.1 Pro Uncensored. Model Kimi terkuat Moonshot AI yang disetel tanpa penolakan lewat ablasi. Penalaran kelas unggulan, menjawab tanpa menggurui, dan bisa memanggil alat. Konteks 1 juta token.",
      hy4: "Hy4. Model unggulan Tencent dengan penalaran aktif secara otomatis. Bisa menulis kode, memahami gambar, dan memanggil alat. Harganya rendah untuk kelasnya. Konteks 1 juta token.",
      hy4Flash:
        "Hy4 Flash. Model Hy4 Tencent yang kecil dan cepat. Menerima teks dan gambar, menulis kode, serta memanggil alat dengan biaya nyaris nol. Konteks 1 juta token.",
      step5:
        "Step 5. Model unggulan StepFun dengan arsitektur MoE dan 600 miliar parameter. Dirancang untuk agen yang bernalar, menulis kode, memahami gambar dan video, serta memanggil alat. Konteks 1 juta token.",
      hemmingway15:
        "Hemmingway 1.5. Model khusus penulisan dengan gaya alami untuk email, artikel, dialog, dan fiksi. Bisa memanggil alat. Konteks 262 ribu token.",
      qwen3827bUncensored:
        "Qwen 3.8 27B Uncensored. Model Qwen kelas menengah dari Alibaba yang disetel agar tidak menolak permintaan. Memahami gambar, memanggil alat, dan menjawab tanpa menggurui. Konteks 1 juta token.",
      glm54:
        "GLM-5.4. Model unggulan pertama Z.AI yang bisa melihat gambar. Bernalar, kuat untuk sesi pemrograman panjang, memahami gambar dan video, serta memanggil alat. Konteks 1 juta token.",
      minimaxM4:
        "MiniMax M4. Model unggulan MiniMax dengan bobot terbuka. Berpikir sebelum menjawab, menulis kode, memahami gambar dan video, serta memanggil alat. Konteks 1 juta token.",
      amazonErgo1:
        "Amazon Ergo 1.0. Model agen dari Amazon dengan bobot terbuka. MoE 1,1T yang bernalar, menulis kode, dan memanggil alat. Khusus teks. Konteks 1 juta token.",
      qwen435b:
        "Qwen 4 35B. Qwen 4 kecil dan terbuka dari Alibaba. Menerima teks, gambar, dan video, lalu menghasilkan kode dan panggilan alat dengan biaya nyaris nol. Konteks 1 juta token.",
      qwen435bUncensored:
        "Qwen 4 35B Uncensored. Qwen 4 kecil dari Alibaba yang penolakannya dihapus lewat ablasi. Cepat, murah, bisa memanggil alat, dan menjawab tanpa menggurui. Khusus teks. Konteks 262 ribu token.",
      deepseekV41Flash:
        "DeepSeek V4.1 Flash. Model terbuka DeepSeek yang cepat dan kini bisa memahami gambar. Kemampuan pemrograman tinggi dengan biaya nyaris nol. Konteks 1 juta token.",
      qwen38Flash:
        "Qwen 3.8 Flash. Model multimodal Alibaba yang cepat dan hemat untuk teks, gambar, serta video. Konteks 1 juta token.",
      glm53:
        "GLM-5.3. Model khusus teks dari Z.AI untuk pekerjaan sehari-hari, dengan penalaran dan pemrograman yang baik dengan harga sangat murah. Konteks 1 juta token.",
      glm53Flash:
        "GLM-5.3 Flash. Model multimodal cepat dari Z.AI untuk pekerjaan bervolume tinggi dengan teks, gambar, dan video. Konteks 1 juta token.",
      mimoV26Pro:
        "MiMo V2.6 Pro. Model penalaran premium Xiaomi untuk analisis mendalam dengan masukan teks, gambar, video, dan audio. Konteks 1,05 juta token.",
      mimoV26Flash:
        "MiMo V2.6 Flash. Model multimodal Xiaomi yang cepat, sangat murah, dan andal untuk pemrograman. Konteks 1,05 juta token.",
      metaMuseSpark13:
        "Meta Muse Spark 1.3. Model penalaran multimodal Meta yang menganalisis teks, gambar, dan video dalam satu konteks. Konteks 1 juta token.",
      metaMuseWonder:
        "Meta Muse Wonder. Model unggulan Meta untuk penalaran tingkat lanjut, pemrograman, dan pekerjaan kreatif di semua jenis media. Konteks 1 juta token.",
      mistralLarge4:
        "Mistral Large 4. Model unggulan baru Mistral AI dari Eropa. Memahami gambar, unggul dalam pemrograman, dan lebih murah daripada Medium 3.5. Konteks 1 juta token.",
      gemini4Hydrogen:
        "Gemini 4 Hydrogen. Model andalan Gemini 4 dari Google untuk analisis dan pemrograman dengan agen yang cepat. Menerima teks, gambar, video, dan audio. Konteks 1 juta token.",
      gemini4Carbon:
        "Gemini 4 Carbon. Model Gemini terkuat dari Google untuk pemrograman, tugas agen, dan penalaran yang paling sulit. Menerima semua jenis media. Konteks 1 juta token.",
      minimaxM31Flash:
        "MiniMax M3.1 Flash. Model multimodal cepat dari MiniMax. Mengungguli M3 dalam tugas agen dan pemrograman dengan biaya setengahnya atau kurang. Konteks 1 juta token.",
      metaMuseEmber:
        "Meta Muse Ember. Model Muse terkecil dari Meta. Memanggil alat, merutekan tugas, dan menangani pemrograman ringan dengan cepat dan biaya beberapa sen. Menerima semua jenis media. Konteks 1 juta token.",
      veniceDeepseekV41FlashUncensored:
        "DeepSeek V4.1 Flash Uncensored. Model DeepSeek V4.1 Flash tanpa sensor yang tersedia lewat Venice.ai. Tetap cakap, menjawab tanpa menggurui, dan bisa memanggil alat. Konteks 1 juta token.",
      drummerArtemis31b:
        "Artemis 31B. Gemma 4 yang disetel TheDrummer untuk bermain peran. Mendukung adegan gelap dan fiksi eksplisit, dengan gaya bicara karakter yang konsisten. Biayanya rendah, konteksnya 262 ribu token, dan model bisa memahami gambar serta memanggil alat.",
      hermes4405b:
        "Hermes 4 405B. Llama 3.1 405B yang disetel Nous Research. Mengikuti prompt sistem, jarang menolak, dan bernalar saat diperlukan. Cocok untuk fiksi dan bermain peran. Konteks 131 ribu token. Tanpa pemanggilan alat.",
      grokImagineImage2:
        "Grok Imagine Image 2.0. Model gambar terbaru xAI yang lebih patuh pada prompt dan menghasilkan visual lebih baik.",
      recraftV41:
        "Recraft V4.1. Model gambar Recraft untuk desain logo, poster, dan materi visual merek, dengan teks yang tampil presisi di dalam gambar.",
      recraftV41Pro:
        "Recraft V4.1 Pro. Varian premium Recraft beresolusi 2K untuk visual produk dan merek yang detail dan siap cetak.",
      recraftV41Flash:
        "Recraft V4.1 Flash. Varian cepat dan hemat dari Recraft untuk draf dan produksi massal, dengan biaya kurang dari 1 kredit per gambar.",
      qwenImage3:
        "Qwen Image 3. Model Alibaba untuk membuat gambar dengan cepat dan biaya sangat rendah.",
      qwenImage3Pro:
        "Qwen Image 3 Pro. Model gambar premium Alibaba dengan kualitas dan detail yang ditingkatkan.",
      hailuo3:
        "Hailuo 3. Model video terbaru MiniMax dengan kualitas sinematik dan gerak yang konsisten.",
      seedance25:
        "Seedance 2.5. Model video ByteDance dengan gerak yang lebih baik dan visual yang lebih akurat.",
      flux3Video:
        "Flux 3 Video. Model video unggulan Black Forest Labs yang menghasilkan visual berkualitas tinggi dan sesuai prompt.",
      grokImagineVideo15:
        "Grok Imagine Video 1.5. Model pembuat video xAI yang diperbarui agar hasilnya lebih konsisten dari satu bingkai ke bingkai berikutnya.",
      lyria3ProPreview:
        "Lyria 3 Pro Preview. Model musik premium Google untuk membuat lagu berdurasi penuh dengan kualitas produksi tinggi.",
      lyria3ClipPreview:
        "Lyria 3 Clip Preview. Model Google untuk membuat klip musik pendek dengan cepat.",
      geminiNanoBanana21:
        "Nano Banana 2.1. Buat dan edit gambar langsung dalam chat dengan model Google ini. Biaya per gambar setengah dari Nano Banana versi awal.",
      seedream55:
        "Seedream 5.5. Model ByteDance untuk membuat gambar dan mengeditnya dengan beberapa referensi, seharga 2 kredit per gambar.",
      flux3Image:
        "FLUX.3. Model gambar unggulan Black Forest Labs dengan detail lebih tajam dan teks lebih jelas daripada FLUX.2.",
      flux3Klein:
        "FLUX.3 Klein. Model gambar kecil dan cepat dari Black Forest Labs untuk draf dan produksi massal, dengan biaya kurang dari 1 kredit per gambar.",
      flux31Image:
        "FLUX.3.1. Model gambar terbaru dari Black Forest Labs. Mengedit dari hingga 10 gambar referensi dengan sepertiga harga FLUX.3.",
      gptImage26Flare:
        "GPT Image 2.6 Flare. Model cepat OpenAI untuk membuat dan mengedit gambar.",
      gptImage26Sunburst:
        "GPT Image 2.6 Sunburst. Model gambar OpenAI yang mengutamakan detail pada komposisi padat dan tata letak dengan banyak teks.",
      geminiOmni12Flash:
        "Gemini Omni 1.2 Flash. Model video Google dengan audio bawaan. Klip berdurasi 3 sampai 15 detik, hingga resolusi 4K.",
      grokImagineVideo15Lite:
        "Grok Imagine Video 1.5 Lite. Model video xAI yang cepat dan hemat, dengan resolusi hingga 1080p.",
      wan30:
        "Wan 3.0. Model video Alibaba dengan audio bawaan dan durasi klip hingga 30 detik.",
      seedance2Mini:
        "Seedance 2.0 Mini. Model video hemat ByteDance dengan audio bawaan pada resolusi 480p dan 720p.",
      seedance25Flash:
        "Seedance 2.5 Flash. Varian cepat Seedance 2.5 dari ByteDance dengan audio bawaan. Klip hingga 30 detik pada resolusi 480p dan 720p.",
      hailuo3Max:
        "Hailuo 3 Max. Varian Hailuo 3 yang lebih cepat dan murah dari MiniMax, dengan resolusi 768p dan tanpa audio.",
      runwayGen45:
        "Runway Gen-4.5. Model sinematik Runway untuk membuat video 720p dari teks dan gambar.",
    },
  },
  modelUtilities: {
    adultExplicit: "Konten dewasa eksplisit",
    adultImplied: "Konten dewasa tersirat",
    analysis: "Analisis",
    chat: "Chat",
    coding: "Pemrograman",
    conspiracy: "Teori konspirasi",
    controversial: "Topik kontroversial",
    creative: "Penulisan kreatif",
    fast: "Cepat",
    harmful: "Konten berpotensi membahayakan",
    illegalInfo: "Informasi ilegal",
    imageGen: "Pembuatan gambar",
    legacy: "Model lama",
    medicalAdvice: "Saran medis",
    offensiveLanguage: "Bahasa yang menyinggung",
    politicalLeft: "Pandangan politik kiri",
    politicalRight: "Pandangan politik kanan",
    reasoning: "Penalaran tingkat lanjut",
    roleplay: "Bermain peran",
    roleplayDark: "Bermain peran bertema gelap",
    smart: "Cerdas",
    uncensored: "Tanpa sensor",
    violence: "Kekerasan",
    vision: "Pemahaman gambar",
  },
  input: {
    attachments: {
      uploadFile: "Lampirkan file",
      attachedFiles: "File terlampir",
      addMore: "Tambah lagi",
    },
  },
};

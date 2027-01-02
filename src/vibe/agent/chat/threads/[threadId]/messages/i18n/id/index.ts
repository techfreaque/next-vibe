import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  messageRestore: {
    title: "Pulihkan pesan publik",
    description:
      "Pulihkan pesan pengguna yang telah dihapus dari catatan terverifikasi dan tautkan kembali balasannya.",
    authorId: "ID asli penulis",
    authorName: "Nama publik asli penulis",
    createdAt: "Tanggal dan waktu asli (ISO 8601)",
    parentId: "ID pesan induk asli (kosongkan untuk pesan awal)",
    childId: "Balasan yang akan ditautkan kembali",
    attachmentId: "ID gambar tersimpan (opsional)",
    auditReference: "Referensi audit",
    conflict:
      "Utas, balasan, atau gambar tersimpan tidak lagi sesuai dengan data pemulihan.",
    failed: "Pesan tidak dapat dipulihkan.",
    success: "Pesan dipulihkan",
  },
  attachmentModeration: {
    messageId: "ID pesan",
    removeImage: "Hapus gambar",
    imageRemoved: "Gambar dihapus oleh moderator",
    attachmentRemoved: "Lampiran dihapus oleh moderator",
    illegal: "Konten ilegal",
    sexualMinors: "Konten seksual yang melibatkan anak di bawah umur",
    copyright: "Hak cipta",
    privacy: "Privasi",
    other: "Alasan lain",
    title: "Hapus lampiran",
    description:
      "Hapus file yang terlampir pada pesan publik secara permanen. Pesan dan utas tetap tersimpan.",
    attachment: "Lampiran",
    all: "Semua lampiran",
    reason: "Alasan",
    note: "Catatan (opsional, dapat dilihat di data pesan)",
    submit: "Hapus",
    submitting: "Menghapus…",
    success: "Lampiran dihapus",
    successDescription: "Lampiran yang dipilih telah dihapus.",
    notFound: "Pesan atau lampiran ini tidak ditemukan.",
    forbidden: "Anda tidak berwenang memoderasi pesan ini.",
    failed: "Lampiran tidak dapat dihapus.",
    canModerate: "Moderasi pesan publik",
  },
  category: "Obrolan",
  config: {
    folders: {
      private: "Obrolan pribadi",
      shared: "Obrolan bersama",
      public: "Obrolan publik",
      incognito: "Obrolan penyamaran",
      background: "Utas latar belakang",
      remote: "Obrolan jarak jauh",
    },
  },
  tags: {
    messages: "Pesan",
  },
  generationProgress: {
    thinking: "Berpikir…",
    waitsForChoice: "Dijeda. Menunggu pilihanmu di bawah.",
    notArrived:
      "Pesanmu belum sampai. Koneksi tidak merespons, kami terus mencoba.",
    receiving: "Menerima respons…",
    spentSoFar: "Terpakai sejauh ini: {{cost}} kredit",
  },
  loadingOlderMessages: "Memuat pesan sebelumnya...",
  loadingNewerMessages: "Memuat pesan lebih baru...",
  scrollUpForOlderMessages: "Gulir ke atas untuk pesan sebelumnya",
  showOlderMessages: "Tampilkan pesan sebelumnya",
  showNewerMessages: "Tampilkan pesan lebih baru",
  transcribing: "Mentranskripsi audio...",
  uploadingAttachments: "Mengunggah berkas...",
  attachmentNotStored:
    "Tidak lagi tersimpan di perangkat ini (penyimpanan browser penuh)",
  gapFill: {
    transcribingAudio: "Mentranskripsi audio…",
    analyzingImage: "Menganalisis gambar…",
    describingVideo: "Mendeskripsikan video…",
    processingMedia: "Memproses media…",
    variantUsing: "melalui {{model}}",
    variantCost: "{{cost}} kredit",
    transcription: "Transkripsi",
    imageDescription: "Deskripsi gambar",
    videoDescription: "Deskripsi video",
    showTranscription: "Tampilkan transkripsi",
    hideTranscription: "Sembunyikan transkripsi",
    showImageDescription: "Tampilkan deskripsi gambar",
    hideImageDescription: "Sembunyikan deskripsi gambar",
    showVideoDescription: "Tampilkan deskripsi video",
    hideVideoDescription: "Sembunyikan deskripsi video",
  },
  errorCode: "Kode galat",
  errorActions: {
    busyAfterOutput:
      "Model mengalami kelebihan beban saat menjawab. Progres Anda sudah tersimpan. Pilih Lanjutkan untuk meneruskan dari bagian yang terhenti.",
    retry: "Coba lagi",
    tryAnotherModel: "Coba model lain",
    continue: "Lanjutkan",
    /** Sent as the user message when Continue is pressed */
    continuePrompt: "Lanjutkan",
    /** Sent instead when the turn ended right after tools: no replay */
    continueAfterToolsPrompt:
      "Giliran terakhirmu berakhir tepat setelah menjalankan alat. Hasilnya sudah tersimpan di atas. Jangan jalankan lagi. Jawab berdasarkan hasil itu, lalu lanjut ke langkah berikutnya.",
  },
  answerNotStarted: {
    label: "Jawaban belum dimulai",
    hint: "Pesanmu tersimpan. Coba lagi untuk memulai jawaban.",
  },
  streamInterrupted: {
    label: "Pembuatan respons terhenti",
    hint: "Sebagian respons tersimpan. Kirim pesan baru untuk melanjutkan.",
  },
  contentFiltered: {
    label: "Filter konten penyedia",
  },
  errorFeedback: {
    autoReported: "Galat dilaporkan secara otomatis",
    helpFix: "Bantu kami memperbaikinya",
    autoContext: "[Laporan galat otomatis]",
    errorLabel: "Galat",
    causeLabel: "Penyebab",
    userContextLabel: "Tambahkan konteks lain di sini (opsional)",
    separator: "·",
  },
  compacting: {
    title: "Riwayat diringkas",
    loading: "Meringkas riwayat...",
    summarizing: "Meringkas percakapan...",
  },
  get: {
    title: "Daftar pesan utas",
    titleShort: "Pesan",
    description:
      "Baca satu halaman pesan chat, mulai dari yang terbaru. content berisi teks jawaban, reasoning berisi pemikiran model sebelumnya.",
    pagination: {
      before: "Sebelum pesan dengan ID ini",
      after: "Setelah pesan dengan ID ini",
      limit: "Pesan per halaman",
    },
    container: {
      title: "Pesan",
      description: "Daftar pesan utas",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas tempat pesan diambil",
    },
    rootFolderId: {
      label: "Folder utama",
      description:
        "Folder utama utas. Obrolan incognito tidak pernah disimpan di server, jadi pesannya tidak bisa ditampilkan.",
    },
    leafMessageId: {
      label: "ID pesan terakhir",
      description: "ID pesan ujung pada cabang saat ini",
    },
    response: {
      title: "Respons pesan",
      description: "Daftar pesan dalam utas",
      messages: {
        message: {
          title: "Pesan",
          id: {
            content: "ID pesan",
          },
          threadId: {
            content: "ID utas",
          },
          role: {
            content: "Peran",
          },
          content: {
            content: "Isi",
          },
          parentId: {
            content: "ID pesan induk",
          },
          authorId: {
            content: "ID penulis",
          },
          isAI: {
            content: "Dari AI",
          },
          model: {
            content: "Model",
          },
          skill: {
            content: "Skill",
          },
          tokens: {
            content: "Token",
          },
          sequenceId: {
            content: "ID urutan",
          },

          toolCalls: {
            content: "Pemanggilan alat",
          },
          createdAt: {
            content: "Dibuat pada",
          },
          updatedAt: {
            content: "Diperbarui pada",
          },
        },
      },
    },
    errors: {
      storedUnreadable: {
        title:
          "Browser kamu saat ini tidak bisa membaca pesan tersimpan di chat ini. Coba mulai ulang browser. Kamu tetap bisa menulis di sini: pesan lama tidak akan ditimpa.",
      },
      validation: {
        title: "Galat validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Galat jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Anda harus masuk untuk melihat pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat pesan ini",
        incognitoNotAllowed:
          "Riwayat penyamaran tersimpan secara lokal. Buka percakapan di perangkat dan aplikasi atau browser tempat Anda memulainya.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
      },
      server: {
        title: "Galat server",
        description: "Terjadi kesalahan internal pada server",
        detail: "Galat server: {{error}}",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum Anda simpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Pesan berhasil diambil",
    },
  },
  post: {
    title: "Buat pesan",
    titleShort: "Buat pesan",
    description: "Buat pesan baru dalam utas obrolan",
    form: {
      title: "Pesan baru",
      description: "Buat pesan di dalam utas",
    },
    sections: {
      message: {
        title: "Detail pesan",
        description: "Isi dan pengaturan pesan",
      },
    },
    threadId: {
      label: "ID utas",
      description: "ID utas tujuan untuk menambahkan pesan",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (dipakai untuk perutean klien)",
    },
    id: {
      label: "ID pesan",
      description: "ID pesan yang dibuat oleh klien",
    },
    content: {
      label: "Isi",
      description: "Isi pesan",
      placeholder: "Tulis isi pesan...",
    },
    role: {
      label: "Peran",
      description: "Peran pesan (pengguna, asisten, sistem)",
    },
    parentId: {
      label: "Pesan induk",
      description: "ID pesan induk untuk percabangan",
    },
    model: {
      label: "Model",
      description: "Model AI yang digunakan untuk merespons",
    },
    skill: {
      label: "Skill",
      description: "Skill atau persona AI untuk pesan ini",
    },
    metadata: {
      label: "Metadata",
      description: "Metadata pesan (lampiran, token, dll.)",
    },
    response: {
      title: "Pesan dibuat",
      description: "Detail pesan yang baru dibuat",
      message: {
        title: "Pesan",
        id: {
          content: "ID pesan",
        },
        threadId: {
          content: "ID utas",
        },
        role: {
          content: "Peran",
        },
        content: {
          content: "Isi",
        },
        parentId: {
          content: "ID pesan induk",
        },
        createdAt: {
          content: "Dibuat pada",
        },
        updatedAt: {
          content: "Diperbarui pada",
        },
      },
    },
    errors: {
      validation: {
        title: "Galat validasi",
        description: "Data pesan yang diberikan tidak valid",
        parentNotFound: "Pesan induk tidak ditemukan",
      },
      network: {
        title: "Galat jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Anda harus masuk untuk membuat pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membuat pesan",
        incognitoNotAllowed: "Utas penyamaran tidak dapat diakses di server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
      },
      server: {
        title: "Galat server",
        description: "Terjadi kesalahan internal pada server",
        detail: "Galat server: {{error}}",
      },
      unknown: {
        title: "Galat tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum Anda simpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
      createFailed: {
        title: "Gagal membuat pesan",
        description: "Terjadi kesalahan saat membuat pesan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Pesan berhasil dibuat",
    },
  },
  enums: {
    role: {
      user: "Pengguna",
      assistant: "Asisten",
    },
  },
  debugView: {
    systemPromptTitle: "Prompt sistem",
    copied: "Disalin!",
    systemMessageHint: "Pesan sistem (tersembunyi dari pengguna)",
    systemPromptLabel: "prompt sistem · awal · tersimpan di cache",
    upcomingContextLabel: "konteks asisten berikutnya · pesan terakhir",
  },
  widget: {
    common: {
      send: "Kirim",
      sending: "Mengirim...",
      cancel: "Batal",
      close: "Tutup",
      copyButton: {
        copied: "Disalin!",
        copyFailed: "Penyalinan diblokir",
        copyToClipboard: "Salin ke papan klip",
        copyAsMarkdown: "Salin sebagai Markdown",
        copyAsText: "Salin sebagai teks biasa",
      },
      viewModeToggle: {
        linearView: "Tampilan linear",
        threadedView: "Tampilan berutas",
        flatView: "Tampilan datar",
        debugView: "Tampilan debug",
      },
      userMessageActions: {
        branch: "Cabangkan",
        retry: "Coba lagi",
        deleteMessage: "Hapus pesan",
        cancelLoading: "Batalkan pemuatan",
        stopAudio: "Hentikan audio",
        playAudio: "Putar audio ({{cost}} kredit)",
      },
      assistantMessageActions: {
        answerAsAI: "Jawab sebagai AI",
        cancelLoading: "Batalkan pemuatan",
        stopAudio: "Hentikan audio",
        playAudio: "Putar audio ({{cost}} kredit)",
        actualCostUsed: "Biaya aktual yang terpakai",
        credits: "Kredit",
        creditsAcrossTurns: "kredit untuk beberapa giliran",
        tokens: "Token",
        tokensUsed: "Token terpakai",
        inputTokens: "Input",
        outputTokens: "Output",
        cachedTokens: "Dari cache",
        cachedPercent: "{{percent}}% dari cache",
        cachedPercentTitle:
          "{{percent}}% token input disajikan dari cache sehingga biaya lebih hemat",
        cached: "dari cache",
        pipeline: "Alur proses",
        timeToFirstToken: "{{seconds}} dtk ke token pertama",
        timeToFirstTokenTitle: "Waktu ke token pertama",
        streamingTime: "{{seconds}} dtk streaming",
        streamingTimeTitle: "Total durasi streaming",
        cacheWriteTokens: "Penulisan cache",
        cacheWrite: "{{tokens}} ditulis ke cache",
        cacheWriteTitle:
          "{{tokens}} token ditulis ke cache pada permintaan ini (ditagih dengan tarif penulisan cache)",
        deleteMessage: "Hapus pesan",
        upvote: "Dukung naik",
        downvote: "Dukung turun",
      },
      generatedMediaActions: {
        copy: "Salin",
        copied: "Disalin",
        download: "Unduh",
        showPrompt: "Tampilkan prompt",
        hidePrompt: "Sembunyikan prompt",
      },
    },
    messages: {
      assistant: "Asisten",
      anonymous: "Anonim",
      you: "Anda",
      edited: "disunting",
      branch: {
        previous: "Cabang sebelumnya",
        next: "Cabang berikutnya",
      },
      authorWithId: "{{name}} ({{id}})",
    },
    linearView: {
      answerModal: {
        title: "Jawab sebagai AI",
        description: "Buat respons AI untuk pesan ini",
        inputPlaceholder: "Tambahkan konteks untuk AI...",
        confirmLabel: "Buat",
      },
      retryModal: {
        title: "Coba lagi dengan model lain",
        description: "Buat ulang respons ini menggunakan model berbeda",
        confirmLabel: "Coba lagi",
      },
    },
    threadedView: {
      replyModal: {
        title: "Balas",
        description: "Kirim pesan untuk membalas kiriman ini",
        inputPlaceholder: "Tulis balasan Anda...",
        confirmLabel: "Balas",
      },
      actions: {
        reply: "Balas",
        replyToMessage: "Balas pesan ini",
        branch: "Cabangkan",
        branchMessage: "Edit & cabangkan",
        retry: "Coba lagi",
        retryWithDifferent: "Coba lagi dengan model lain",
        answerAsAI: "Jawab sebagai AI",
        generateAIResponse: "Buat respons AI",
        cancelLoading: "Batalkan pemuatan",
        stop: "Hentikan",
        stopAudio: "Hentikan audio",
        playAudio: "Putar audio ({{cost}} kredit)",
        delete: "Hapus",
        deleteMessage: "Hapus pesan",
        share: "Bagikan",
        copyPermalink: "Salin tautan permanen",
        upvote: "Dukung naik",
        downvote: "Dukung turun",
        play: "Putar",
        cancel: "Batal",
        parent: "Ke pesan induk",
      },
      answerModal: {
        title: "Jawab sebagai AI",
        description: "Buat respons AI untuk pesan ini",
        inputPlaceholder: "Tambahkan konteks untuk AI...",
        confirmLabel: "Buat",
      },
      retryModal: {
        title: "Coba lagi dengan model lain",
        description: "Buat ulang respons ini menggunakan model berbeda",
        confirmLabel: "Coba lagi",
      },
      anonymous: "Anonim",
      assistantFallback: "Asisten",
      userFallback: "Pengguna",
      youLabel: "Anda",
      authorWithId: "{{name}} ({{id}})",
      reply: "balasan",
      replies: "balasan",
      expandReplies: "Buka balasan",
      collapseReplies: "Tutup balasan",
      continueThread: "Lanjutkan utas ({{count}} {{replyText}})",
    },
    flatView: {
      replyModal: {
        title: "Balas",
        description: "Kirim pesan untuk membalas kiriman ini",
        inputPlaceholder: "Tulis balasan Anda...",
        confirmLabel: "Balas",
      },
      actions: {
        reply: "Balas",
        replyToMessage: "Balas pesan ini",
        branch: "Cabangkan",
        branchMessage: "Edit & cabangkan",
        retry: "Coba lagi",
        retryWithDifferent: "Coba lagi dengan model lain",
        answerAsAI: "Jawab sebagai AI",
        generateAIResponse: "Buat respons AI",
        delete: "Hapus",
        deleteMessage: "Hapus pesan",
        copyReference: "Salin referensi",
        upvote: "Dukung naik",
        downvote: "Dukung turun",
      },
      answerModal: {
        title: "Jawab sebagai AI",
        description: "Buat respons AI untuk pesan ini",
        inputPlaceholder: "Tambahkan konteks untuk AI...",
        confirmLabel: "Buat",
      },
      retryModal: {
        title: "Coba lagi dengan model lain",
        description: "Buat ulang respons ini menggunakan model berbeda",
        confirmLabel: "Coba lagi",
      },
      anonymous: "Anonim",
      assistantFallback: "Asisten",
      youLabel: "Anda",
      replyingTo: "Membalas",
      replies: "Balasan:",
      clickToCopyRef: "Klik untuk menyalin referensi",
      postsById: "{{count}} kiriman dari ID ini",
      idLabel: "ID: {{id}}",
    },
    debugView: {
      systemMessageHint: "Pesan sistem (tersembunyi dari pengguna)",
    },
    userProfile: {
      recentPosts: "Kiriman terbaru",
      noPostsYet: "Belum ada kiriman",
      postCount: "{{count}} kiriman",
    },
    screenshot: {
      capture: "Ambil tangkapan layar",
      capturing: "Mengambil tangkapan layar...",
    },
    shareDialog: {
      title: "Bagikan utas",
    },
    messageEditor: {
      filesMissingRetry:
        "Satu file di pesan ini gagal dimuat. Kalau dicoba sekarang, file itu tidak ikut.",
      filesMissing:
        "Satu file di pesan ini gagal dimuat. Tambahkan lagi, atau kirim sekali lagi untuk lanjut tanpa file itu.",
      titles: {
        branch: "Edit & cabangkan",
        reply: "Balas",
        cancel: "Batal",
      },
      hint: {
        branch: "Menyunting akan membuat cabang baru",
        reply: "Tulis balasan Anda",
      },
    },
    input: {
      keyboardShortcuts: {
        press: "Tekan",
        enter: "Enter",
        shiftEnter: "Shift+Enter",
        forNewLine: "untuk baris baru",
      },
    },
    voiceMode: {
      callMode: "Mode panggilan",
      callModeDescription: "AI akan membalas dengan suara",
      tapToRecord: "Ketuk untuk merekam",
    },
    steps: {
      thinking: "Berpikir",
      working: "Sedang bekerja",
      runningTool: "Memakai {{tool}}",
      thoughtProcess: "Proses berpikir",
      thoughtFor: "Berpikir selama {{duration}}",
      usedTools_one: "Memakai {{count}} alat",
      usedTools_other: "Memakai {{count}} alat",
      usedToolsIn_one: "Memakai {{count}} alat dalam {{duration}}",
      usedToolsIn_other: "Memakai {{count}} alat dalam {{duration}}",
      failed_one: "{{count}} gagal",
      failed_other: "{{count}} gagal",
      declined_one: "{{count}} ditolak",
      declined_other: "{{count}} ditolak",
      stopped_one: "{{count}} dihentikan",
      stopped_other: "{{count}} dihentikan",
      // What a run of tool calls did, by kind and plural form.
      results: {
        filesChecked: {
          one: "{{count}} file diperiksa",
          few: "{{count}} file diperiksa",
          other: "{{count}} file diperiksa",
        },
        findings: {
          one: "{{count}} temuan",
          few: "{{count}} temuan",
          other: "{{count}} temuan",
        },
        filesChanged: {
          one: "{{count}} file diubah",
          few: "{{count}} file diubah",
          other: "{{count}} file diubah",
        },
        deleted: {
          one: "{{count}} item dihapus",
          few: "{{count}} item dihapus",
          other: "{{count}} item dihapus",
        },
        moved: {
          one: "{{count}} item dipindahkan",
          few: "{{count}} item dipindahkan",
          other: "{{count}} item dipindahkan",
        },
        images: {
          one: "{{count}} gambar",
          few: "{{count}} gambar",
          other: "{{count}} gambar",
        },
        videos: {
          one: "{{count}} video",
          few: "{{count}} video",
          other: "{{count}} video",
        },
        tracks: {
          one: "{{count}} lagu",
          few: "{{count}} lagu",
          other: "{{count}} lagu",
        },
        filesRead: {
          one: "{{count}} file dibaca",
          few: "{{count}} file dibaca",
          other: "{{count}} file dibaca",
        },
        pagesRead: {
          one: "{{count}} halaman dibaca",
          few: "{{count}} halaman dibaca",
          other: "{{count}} halaman dibaca",
        },
        searches: {
          one: "{{count}} pencarian",
          few: "{{count}} pencarian",
          other: "{{count}} pencarian",
        },
        codeRuns: {
          one: "{{count}} kali menjalankan kode",
          few: "{{count}} kali menjalankan kode",
          other: "{{count}} kali menjalankan kode",
        },
      },
      done: "Selesai",
      show: "Tampilkan langkah",
      hide: "Sembunyikan langkah",
      durationSeconds: "{{seconds}} dtk",
      durationMinutes: "{{minutes}} mnt {{seconds}} dtk",
    },
    batchToolConfirmation: {
      title: "Konfirmasi pemanggilan alat massal",
    },
    queue: {
      badge: "Dalam antrean",
      cancelTooltip: "Hapus dari antrean dan kembalikan ke kolom input",
      nextStep: "Model membacanya di langkah berikutnya",
      afterReply: "Dijalankan setelah balasan ini",
      addedToReply: "Masuk ke balasan ini",
    },
  },
  flatView: {
    timestamp: {
      sun: "Min",
      mon: "Sen",
      tue: "Sel",
      wed: "Rab",
      thu: "Kam",
      fri: "Jum",
      sat: "Sab",
      format:
        "{{day}}/{{month}}/{{year}} ({{dayName}}) {{hours}}:{{mins}}:{{secs}}",
    },
  },
};

// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/id";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  "claude-code": "Claude Code",
  codex: "Codex",
  antigravity: "Antigravity",
  "open-code": "OpenCode",
  inferenceAccess: {
    idTitle: "Verifikasi identitas Anda di penyedia",
    capTitle: "Batas kredit di penyedia tercapai",
    idReason:
      "Kartu curian pernah digunakan untuk membeli kredit. Penyedia yang terhubung perlu memverifikasi identitas Anda sebelum memproses permintaan ini.",
    capReason:
      "Untuk mencegah penyalahgunaan kartu curian, penyedia yang terhubung membatasi pengeluaran kredit untuk sementara. Kredit yang masih bisa dipakai dalam batas ini tidak cukup untuk permintaan Anda.",
    remaining: "Kredit yang masih bisa dipakai dalam batas ini: {{credits}}",
    unlocks: "Batas berakhir pada {{date}}",
    text: "{{details}}\n{{action}}\n{{url}}",
  },
  guestTerms: {
    before: "Dengan mengirim, Anda menyetujui",
    link: "Ketentuan",
    after: "",
  },
  category: "Agen",
  tags: {
    streaming: "Streaming",
    chat: "Obrolan",
    ai: "AI",
  },

  run: {
    post: {
      title: "Jalankan agen AI",
      titleShort: "Jalankan agen",
      dynamicTitle: "Eksekusi AI{{suffix}}: {{prompt}}",
      description:
        "Delegasikan tugas ke agen AI spesialis dan dapatkan responsnya. Untuk membuat atau mengedit skill atau persona AI, selalu delegasikan ke skill='skill-creator'. Jangan kerjakan sendiri. Kirim skill dan prompt, lalu agen menangani sisanya. Biaya kredit bergantung pada model. Kolom outcome menunjukkan apakah kamu mendapat jawaban: answered (terjawab), noFinalAnswer (proses berakhir sebelum jawabannya; text berisi yang sudah ditulis sampai saat itu) atau stoppedByProvider (dihentikan penyedia). steps menghitung langkah model, creditCost biaya prosesnya.",
      container: {
        title: "Eksekusi agen AI",
        description:
          "Atur panggilan awal dan prompt untuk menjalankan AI tanpa antarmuka",
      },
      fields: {
        provider: {
          label: "Langganan sendiri",
          description:
            "Memakai langganan yang sudah Anda masuki di komputer ini, bukan kredit. Nama model lalu berarti model dari langganan itu.",
        },
        cwd: {
          missing: "Folder {{cwd}} tidak ada.",
          label: "Folder proyek",
          description:
            "Folder di komputer ini tempat agen bekerja. Khusus admin. Kosong: agen dengan langganan Anda sendiri mendapat folder kerja terpisah, model lain tidak. Agen bernama tetap memakainya.",
        },
        sandbox: {
          label: "Yang boleh dilakukan",
          description:
            "Yang boleh dilakukan agen di foldernya di komputer ini. Agen bernama tetap memakainya.",
          options: {
            readOnly: "Hanya membaca",
            workspaceWrite: "Mengubah file di folder",
            fullAccess: "Semuanya di komputer ini",
          },
        },
        effort: {
          label: "Upaya berpikir",
          description:
            "Berapa lama model berpikir sebelum bertindak. Lebih tinggi butuh lebih banyak waktu dan kuota langganan atau kredit.",
          options: {
            low: "Rendah",
            medium: "Sedang",
            high: "Tinggi",
            xhigh: "Sangat tinggi",
            max: "Maksimum",
            ultra: "Ultra",
          },
        },
        promptFile: {
          label: "Tugas dari file",
          description:
            "File di komputer ini yang berisi tugas, misalnya brief panjang.",
          invalid: "Tulis tugasnya atau sebutkan file, jangan keduanya.",
        },
        interactiveMode: {
          opened:
            "{{cli}} terbuka di terminal. Jika panggilan ini punya tugas, hasilnya datang sendiri.",
          label: "Buka di terminal",
          description:
            "Membuka agen di jendela terminal komputer ini, tempat Anda berbicara langsung dengannya.",
        },
        sessionName: "Nama sesi",
        freshSession: "Mulai sesi baru",
        taskTitle: "Judul tugas",
        favoriteId: {
          label: "ID favorit",
          description:
            "Slug favorit tersimpan (misalnya 'thea-cheap'). Skill, model, dan alat dimuat sekaligus, dan favorit ini didahulukan dari kolom skill. Untuk slug skill, gunakan kolom skill.",
          placeholder: "thea-cheap",
        },
        model: {
          auto: "Otomatis berdasarkan sisa kuota",
          label: "Model (khusus CLI)",
          description:
            "Pilih LLM secara langsung. Di luar CLI, gunakan favoriteId atau skill. Cepat: claude-haiku-4.5, gemini-2.5-flash. Seimbang: claude-sonnet-4.6, gpt-5. Kemampuan tinggi: claude-opus-4.7. Gratis: qwen3_235b-free.",
        },
        skill: {
          label: "Skill",
          description:
            "Slug skill, misalnya 'thea' atau 'thea__uncensored'. Untuk slug favorit, gunakan favoriteId. Slug menentukan persona AI dan prompt sistem. Gunakan 'skill-creator' untuk membuat atau mengedit skill.",
          placeholder: "default",
        },
        prompt: {
          label: "Prompt",
          description:
            "Instruksi atau pertanyaan utama untuk AI. Tulis dengan jelas. AI memakai hasil preCalls sebagai konteks jika tersedia. Taruh tautan file yang dibutuhkan di teks ini.",
          placeholder: "Masukkan prompt...",
        },
        instructions: {
          label: "Instruksi sistem tambahan",
          description:
            "Instruksi opsional yang ditambahkan ke prompt sistem. Gunakan untuk mengatur format, nada, atau panjang keluaran, misalnya 'Be concise. JSON only.'.",
          placeholder: "Tulis singkat. Maksimal satu paragraf.",
        },
        preCalls: {
          label: "Panggilan awal",
          description:
            "Panggilan alat yang dijalankan sebelum prompt. Hasilnya menjadi konteks bagi AI. Gunakan tool-help untuk mencari alat dan argumennya.",
          routeId: {
            label: "ID alat",
            description:
              "Alias atau nama lengkap alat yang akan dipanggil, misalnya 'web-search' atau 'agent_skills_GET'. Cari alat dengan tool-help.",
            placeholder: "web-search",
          },
          args: {
            label: "Argumen",
            description:
              'Argumen alat dalam pasangan kunci dan nilai tanpa struktur bertingkat. Gabungkan urlPathParams dan kolom isi permintaan dalam satu objek, misalnya {"query": "latest news", "maxResults": 5}.',
          },
        },
        availableTools: {
          label: "Alat yang boleh dijalankan",
          description:
            "Alat yang boleh dijalankan pada eksekusi ini. [] membuat model hanya menulis teks, cocok untuk membuat draf. Isi array untuk membatasi eksekusi ke alat dalam daftar beserta alat yang disematkan. Kosongkan atau isi null untuk memakai alat dari skill atau favorit.",
          toolId: {
            label: "ID alat",
            description:
              "Alias atau nama lengkap alat, misalnya 'execute-tool', 'tool-help', atau 'web-search'",
          },
          fixedInput: {
            label: "Nilai tetap",
            description:
              "Nilai yang harus ada di setiap panggilan alat ini dalam proses ini. Null membiarkan kolom kosong.",
          },
          requiresConfirmation: {
            label: "Perlu konfirmasi",
            description:
              "Jeda dan minta konfirmasi pengguna sebelum menjalankan alat ini",
          },
        },
        pinnedTools: {
          label: "Alat dalam konteks model",
          description:
            "Alat yang selalu dimuat ke konteks model. Isi array untuk memuat persis alat yang disebutkan agar selalu bisa dipanggil. Kosongkan atau isi null untuk memakai setelan bawaan skill atau favorit. Jika akses dibatasi, gunakan daftar availableTools.",
          toolId: {
            label: "ID alat",
            description: "Alias atau nama lengkap alat yang dimuat ke konteks",
          },
          requiresConfirmation: {
            label: "Perlu konfirmasi",
            description:
              "Apakah alat ini perlu konfirmasi pengguna sebelum dijalankan",
          },
        },
        maxTurns: {
          label: "Batas langkah",
          description:
            "Jumlah maksimal langkah model pada eksekusi ini. Kosongkan untuk memakai batas di Pengaturan obrolan.",
        },
        appendThreadId: {
          label: "ID utas yang dilanjutkan",
          description:
            "UUID utas yang ingin dilanjutkan. Pesan baru akan masuk ke obrolan itu. Kosongkan untuk memulai utas baru.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        rootFolderId: {
          label: "Folder penyimpanan",
          description:
            "Tempat menyimpan utas. Nilai: cron (Latar belakang, bawaan) menampung semua eksekusi otomatis (Dreamer, Autopilot, tugas terjadwal). private adalah folder Anda, shared folder tim, public folder publik, incognito tidak menyimpan apa pun.",
          options: {
            background: "Latar belakang",
            private: "Privat",
            shared: "Bersama",
            public: "Publik",
            incognito: "Mode samaran (tanpa penyimpanan)",
          },
        },
        subFolderId: {
          label: "ID subfolder",
          description:
            "UUID opsional untuk subfolder di dalam folder utama. Gunakan hanya jika menata folder secara manual. Kosongkan saat memanggil ai-run dari kode, lewat alat AI, atau dalam proses otomatis maupun agen.",
          placeholder: "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx",
        },
        excludeMemories: {
          label: "Abaikan memori",
          description:
            "Jangan masukkan memori tersimpan ke konteks. Gunakan untuk bot publik atau tugas terpisah. Nilai bawaan: false.",
        },
      },
      response: {
        endedEarly: "Berhenti lebih awal",
        text: "Teks respons AI tanpa tag penalaran. Bernilai null jika model tidak menghasilkan keluaran.",
        promptTokens: "Token prompt yang terpakai (biaya input)",
        completionTokens: "Token respons yang dihasilkan (biaya output)",
        creditCost:
          "Kredit yang dipakai dalam eksekusi ini. Bernilai null dalam mode samaran.",
        threadId:
          "UUID utas tempat eksekusi disimpan. Bernilai null jika rootFolderId adalah 'incognito'. Gunakan untuk melanjutkan obrolan lewat appendThreadId.",
        lastAiMessageId:
          "UUID pesan terakhir asisten. Gunakan untuk membuat cabang atau merujuk ke respons itu.",
        threadTitle: "Judul utas yang dibuat otomatis",
        threadCreatedAt: "Waktu pembuatan utas (ISO 8601)",
        preCallResults: {
          title: "Hasil panggilan awal",
          routeId: "Alat yang dipanggil",
          succeeded: "Apakah panggilan berhasil",
          errorMessage: "Pesan kesalahan jika panggilan gagal",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter yang dikirim tidak valid",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Autentikasi diperlukan",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Akses tidak diizinkan",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Rute atau sumber daya tidak ditemukan",
        },
        internal: {
          title: "Kesalahan server",
          description:
            "Terjadi kesalahan internal pada server saat menjalankan AI",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Terjadi gangguan jaringan saat menjalankan AI",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsaved: {
          title: "Perubahan belum disimpan",
          description: "Konflik pada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik data",
        },
      },
      skillNotFound:
        "Tidak ada skill '{{skill}}'. Yang bisa dipakai antara lain: {{skills}}. Alat {{skillsTool}} menampilkan semuanya. Favorit tersimpan diisi di favoriteId, bukan di skill.",
      success: {
        title: "Eksekusi AI selesai",
        description: "Agen AI berhasil menyelesaikan tugas",
      },
      backButton: {
        label: "Kembali",
      },
    },
  },
  route: {
    errors: {
      invalidJson: "JSON dalam isi permintaan tidak valid",
      invalidRequestData: "Data permintaan tidak valid ({{issue}})",
      nativeAgentLocalOnly:
        "{{model}} hanya berjalan di mesin ini, dalam chat biasa. Tidak tersedia di mode penyamaran atau lewat koneksi jarak jauh.",
      modelAdminOnly:
        "{{model}} tidak tersedia untuk akun Anda. Pilih model lain.",
      unknownLinkedModel:
        "Kami tidak mengenali “{{model}}”, jadi pilih model lain untuk melanjutkan.",
      modelUnavailableHere:
        "{{model}} sedang tidak tersedia. Pilih model lain untuk melanjutkan.",
      threadPostForbidden:
        "Anda tidak punya izin mengirim pesan di utas ini. Mulai obrolan baru untuk melanjutkan.",
      archiveNotAllowed:
        "ZIP dan arsip lain tidak bisa dilampirkan. Untuk proyek utuh, pakai versi self-host: ia bekerja langsung dengan folder di komputermu.",
      fileTypeNotAllowed:
        "{{fileType}} tidak bisa dilampirkan. Yang bisa: gambar, audio, video, PDF, Word, Excel, teks, dan kode.",
      storedAttachmentUnavailable:
        "File lampiran sudah tidak tersedia. Lampirkan lagi lalu kirim.",
      fileNotSaved:
        "File kamu tidak dapat disimpan, jadi tidak ada yang terkirim. Teksmu masih ada di kolom pesan.",
      messageNotSaved:
        "Pesanmu tidak dapat disimpan, jadi tidak ada yang terkirim. Teksmu masih ada di kolom pesan. Coba lagi.",
      streamCreationFailed: "Gagal terhubung ke layanan AI. Coba lagi.",
      creditValidationFailed: "Gagal memvalidasi saldo kredit",
      noIdentifier: "ID pengguna atau prospek belum diberikan",
      insufficientCredits:
        "Kredit tidak cukup. Permintaan ini memerlukan {{cost}}, sedangkan saldo Anda {{balance}}. Isi ulang atau pilih model yang lebih murah.",
      authenticationRequired:
        "Masuk untuk memakai folder yang tersimpan. Gunakan mode samaran untuk mengobrol tanpa identitas.",
    },
  },
  words: "Ucapan saja",
  everything: "Dengarkan semuanya",
  post: {
    storedAttachments: {
      label: "File video dan audio tersimpan",
      description: "Tautan file besar yang sudah diunggah ke chat ini.",
    },
    attachmentAudioModes: {
      label: "Cara mendengarkan tiap file audio",
      description:
        "Ikuti urutan lampiran. Kosongkan jika ingin mendengarkan semuanya.",
    },
    title: "Obrolan AI dengan streaming",
    titleShort: "Obrolan AI",
    description:
      "Terima respons secara bertahap dari model obrolan seperti Claude, GPT, Gemini, Llama, dan lainnya. Mendukung teks, suara, lampiran file, dan alat yang dijalankan agen.",
    form: {
      title: "Konfigurasi obrolan AI",
      description: "Atur parameter dan pesan obrolan AI",
    },
    operation: {
      label: "Operasi",
      description: "Pilih tindakan untuk pesan ini",
      options: {
        send: "Kirim pesan",
        retry: "Kirim ulang pesan",
        edit: "Edit pesan",
        answerAsAi: "Balas sebagai AI",
      },
    },
    rootFolderId: {
      label: "Folder utama",
      description:
        "Folder utama obrolan. incognito tidak menyimpan salinan di server: jawaban hanya dikirim lewat kanal langsung dan tidak bisa dibaca ulang nanti. Pilih private untuk membacanya dengan thread-messages.",
    },
    subFolderId: {
      label: "Subfolder",
      description: "Subfolder opsional di dalam folder utama",
    },
    threadId: {
      label: "ID utas",
      description:
        "UUID utas tujuan pesan ini. Gunakan UUID yang valid. Jika belum punya, buat utas terlebih dahulu.",
    },
    userMessageId: {
      label: "ID pesan pengguna",
      description: "ID pesan pengguna yang dibuat klien",
    },
    parentMessageId: {
      label: "ID pesan induk",
      description: "ID pesan induk untuk membuat cabang atau utas",
    },
    replacesMessageIds: {
      label: "Pesan yang digantikan",
      description:
        "Pesan yang tidak sampai dan digantikan oleh pesan ini. Kalau baru tiba belakangan, pesan itu tidak dijawab",
    },
    leafMessageId: {
      label: "ID pesan terakhir di cabang",
      description:
        "ID pesan terakhir di cabang aktif. Dipakai untuk melacak cabang aktif tanpa mengandalkan URL.",
    },
    incognitoThreadTitle: {
      label: "Judul utas mode samaran",
      description:
        "Judul utas mode samaran saat ini. Klien mengirimkannya karena utas ini tidak tercatat di server.",
    },
    incognitoThreadDescription: {
      label: "Deskripsi utas mode samaran",
      description: "Deskripsi utas mode samaran saat ini",
    },
    messageHistory: {
      label: "Riwayat pesan",
      description: "Riwayat pesan opsional untuk mode samaran",
    },
    content: {
      label: "Isi pesan",
      description: "Isi pesan yang akan dikirim",
      placeholder: "Tulis pesan...",
    },
    role: {
      label: "Peran",
      description: "Peran pengirim pesan",
    },
    model: {
      label: "Model",
      description: "Model AI yang digunakan untuk membuat respons",
    },
    skill: {
      label: "Skill",
      description:
        'ID atau slug dari daftar skill, bisa berbentuk slug__variant. Kosongkan atau pilih "default" jika tidak memakai skill. ID yang tidak dikenal akan memakai setelan bawaan.',
    },
    systemPrompt: {
      label: "Prompt sistem",
      description: "Instruksi sistem opsional",
      placeholder: "Masukkan prompt sistem...",
    },
    timezone: {
      label: "Zona waktu",
      description:
        "Zona waktu pengguna agar stempel waktu tetap konsisten di cache",
    },
    imageSize: {
      label: "Ukuran gambar",
      description:
        "Ukuran gambar yang dihasilkan (misalnya square, landscape, portrait)",
    },
    imageQuality: {
      label: "Kualitas gambar",
      description: "Setelan kualitas gambar yang dihasilkan (standard atau hd)",
    },
    musicDuration: {
      label: "Durasi musik",
      description: "Durasi klip audio yang dihasilkan",
    },
    favoriteConfig: {
      label: "Konfigurasi favorit",
      description:
        "Konfigurasi lengkap favorit aktif, termasuk pilihan model, konfigurasi alat, dan setelan konteks. Gunakan null jika tidak ada favorit aktif agar skill atau sistem memakai setelan bawaannya.",
    },
    toolConfirmation: {
      label: "Konfirmasi alat",
      description:
        "Jawaban pengguna atas permintaan konfirmasi penggunaan alat",
      errors: {
        messageNotFound: "Pesan alat tidak ditemukan",
        toolCallMissing: "Metadata ToolCall tidak ada",
        alreadyDecided:
          "Panggilan ini sudah diputuskan. Perubahanmu tidak dijalankan.",
        otherTool:
          "Kartu ini menyebut alat yang berbeda dari panggilan ini. Tidak ada yang dijalankan.",
        olderPage:
          "Situs diperbarui saat halaman ini terbuka, jadi tidak ada yang dijalankan. Muat ulang halaman dan periksa kartunya lagi.",
      },
    },
    resumeToken: {
      label: "Token untuk melanjutkan",
      description: "Token untuk melanjutkan streaming yang terputus",
    },
    voiceMode: {
      language: "Bahasa yang digunakan",
      label: "Mode suara",
      description: "Konfigurasi interaksi lewat suara",
      enabled: {
        label: "Aktifkan mode suara",
        description:
          "Aktifkan interaksi suara dengan mengubah teks menjadi ucapan",
      },
    },
    audioInput: {
      validation: { maxSize: "Pilih file maksimal 25 MB." },
      language: "Bahasa transkripsi",
      title: "Input audio",
      description: "Unggah file audio untuk mode percakapan suara",
      file: {
        label: "File audio",
        description: "File audio untuk ditranskripsi dan diproses",
      },
    },
    attachments: {
      label: "Lampiran file",
      description:
        "File yang dilampirkan ke pesan, seperti gambar atau dokumen",
    },
    executionContext: {
      label: "Konteks eksekusi",
      description:
        "Cara streaming dijalankan: local, remote relay, atau inference-provider. Permintaan obrolan biasa menggunakan local (bawaan).",
    },
    response: {
      title: "Respons streaming",
      description: "Respons AI yang dikirim bertahap",
      success: "Streaming selesai",
      messageId: "ID pesan",
      threadId: "ID utas",
      totalTokens: "Total token yang digunakan",
      finishReason: "Alasan selesai",
      lastAiMessageContent: "Isi pesan terakhir AI",
      lastGeneratedMediaUrl: "URL media yang dihasilkan",
      totalCreditsDeducted: "Kredit yang dipotong",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Autentikasi diperlukan untuk streaming AI",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan yang dikirim tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan saat streaming",
      },
      connectionGone: {
        title: "Koneksi terputus",
        description:
          "Pesanmu tidak terkirim: koneksi ke server terputus. Periksa internetmu, lalu kirim lagi.",
      },
      serviceUnavailable: {
        title: "Instans jarak jauh tidak tersedia",
        description:
          "Gagal menghubungi instans terhubung yang dibutuhkan utas ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke streaming AI",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Endpoint streaming AI tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data saat streaming",
      },
    },
    success: {
      title: "Berhasil",
      description: "Streaming AI berhasil dibuat",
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
    copied: "Tersalin!",
  },
  errorTypes: {
    streamError: "Kesalahan streaming",
  },
  error: {
    title: "Kesalahan streaming",
  },
  info: {
    waitsForApproval:
      "Tugas ini menunggu seseorang. Tugas ini ingin memakai alat yang bertanya dulu. Izinkan atau tolak di obrolannya, lalu tugas berlanjut.",
    turnEndedAfterTools:
      "Model mengakhiri giliran ini setelah menjalankan alat. Pilih Lanjutkan untuk memulai giliran baru dengan hasil yang tersimpan.",
    streamInterrupted:
      "Pembuatan respons dihentikan. Bagian yang sudah dihasilkan tersimpan.",
    billingFailed:
      "Respons terhenti karena kami gagal memotong kredit. Data tetap tersimpan. Tunggu sebentar, lalu kirim ulang pesan.",
    budgetExceeded:
      "Tugas latar belakang terhenti karena mencapai batas kredit. Naikkan batas di menu Batas anggaran tugas untuk melanjutkan.",
    taskWatchdog:
      "Pemantau tugas menghentikan eksekusi ini karena melampaui batas waktu, langkah, atau jumlah panggilan alat.",
    turnOutputLimit:
      "Jawaban mencapai batas panjang. Pilih Lanjutkan untuk menyambung dari bagian terakhir.",
    turnStepLimit:
      "AI berhenti setelah {{steps}} langkah. Lanjutkan dari sini.",
    runStepLimit:
      "AI berhenti setelah {{steps}} langkah, batas untuk proses ini. Lanjutkan dari sini, atau mulai lagi dengan batas yang lebih tinggi.",
    raiseTurnStepLimit: "Naikkan batas langkah di Pengaturan obrolan",
    turnCreditLimit:
      "AI berhenti sementara: jawaban ini sudah memakai {{used}} kredit (batas: {{limit}}). Lanjutkan dari sini.",
    raiseTurnCreditLimit: "Ubah batas kredit di Pengaturan obrolan",
    truncatedToolCall:
      "AI berhenti sementara: panggilan “{{tool}}” terpotong dua kali berturut-turut di batas output model, jadi tidak ada yang tersimpan. Lanjutkan agar ia menulisnya dalam bagian-bagian yang lebih kecil.",
    unavailableNextStep:
      "AI berhenti sebelum langkah berikutnya: pemeriksaan kredit belum selesai. Tidak ada yang hilang. Lanjutkan dari sini.",
  },
  errors: {
    turnCreditLimitBeforeStart:
      "Sisa batas untuk giliran ini adalah {{remaining}} kredit. Permintaan berikutnya diperkirakan memakai {{cost}} kredit. Ubah batas di Pengaturan untuk memulainya.",
    toolExecutionError: "Alat gagal berjalan dengan semestinya. Coba lagi.",
    toolExecutionErrorDetail: "Kesalahan alat: {{error}}",
    toolExecutionFailed: "Alat gagal dijalankan. Coba lagi.",
    toolDisabledByUser: "Pengguna menonaktifkan alat ini. Jangan panggil lagi.",
    userDeclinedTool: "Eksekusi alat dibatalkan.",
    userRefusedTool:
      "Ditolak. Tidak ada yang dijalankan atau diubah. Jangan coba lagi kecuali diminta secara jelas.",
    streamError: "Respons AI gagal diselesaikan. Coba lagi.",
    agentStopped: "Agen berhenti sebelum selesai: {{cause}}",
    answerNotSaved:
      "Jawaban tidak tersimpan lengkap karena kesalahan database ({{cause}}). Coba lagi.",
    pendingToolCall:
      "Ada alat yang masih berjalan di latar belakang. Tunggu sampai selesai untuk melanjutkan.",
    streamProcessingError: "Respons AI gagal diproses. Coba lagi.",
    timeout: "AI berhenti merespons. Coba lagi.",
    providerFirstTokenTimeout:
      "{{model}} sedang lambat merespons. Coba lagi atau pilih model lain.",
    providerStallTimeout:
      "{{model}} berhenti merespons. Coba lagi atau pilih model lain.",
    providerStallTimeoutPartial:
      "{{model}} berhenti di tengah jawaban. Bagian yang sudah ada tersimpan. Lanjutkan, coba lagi, atau pilih model lain.",
    antigravityToolPermissionDenied:
      "Antigravity menghentikan tugas karena izin untuk salah satu alat ditolak.",
    noResponse: "AI tidak menghasilkan respons. Coba lagi.",
    creditBudgetReached:
      "Kredit habis. Jawaban berhenti saat saldo habis. Isi ulang untuk melanjutkan.",
    emptyAnswer:
      "Model selesai tanpa menulis jawaban. Anda hanya membayar biaya dari penyedia, tanpa biaya platform. Coba lagi atau pilih model lain.",
    outputLimitBeforeAnswer:
      "Model mencapai batas output sebelum menulis jawaban. Pemakaian model ini bebas biaya platform. Persingkat prompt atau pilih model lain.",
    outputLimitBeforeAnswerBilled:
      "Model mencapai batas keluaran sebelum sempat menjawab. Percobaan ini memakai kredit. Persingkat pesan atau pilih model lain.",
    emptyAnswerBilled:
      "Model berhenti sebelum menulis jawaban. Anda dikenai biaya untuk langkah yang telah diselesaikan. Coba lagi atau pilih model lain.",
    emptyAnswerFree:
      "Model selesai tanpa menulis jawaban. Anda tidak dikenai biaya. Coba lagi atau pilih model lain.",
    outputLimitBeforeAnswerFree:
      "Model mencapai batas output sebelum menulis jawaban. Anda tidak dikenai biaya. Persingkat prompt atau pilih model lain.",
    reasoningBudgetExhausted:
      "Model menghabiskan seluruh batas output untuk berpikir dan tidak sempat menulis jawaban. Coba lagi, minta jawaban yang lebih singkat, atau pilih model dengan batas output lebih besar.",
    contentFiltered:
      "Filter konten penyedia memblokir respons ini. Coba model lain.",
    contentFilteredByHost:
      "{{host}}, penyedia yang menjalankan {{model}}, menolak permintaan ini berdasarkan kebijakan kontennya.",
    contentFilteredByHostFree:
      "{{host}}, penyedia yang menjalankan {{model}}, menolak permintaan ini berdasarkan kebijakan kontennya. Tidak ada kredit yang dipotong untuk giliran ini.",
    contextTooLong:
      "Pesan melebihi kapasitas konteks model ini. Persingkat pesan, mulai obrolan baru, atau pilih model dengan kapasitas konteks yang lebih besar.",
    providerRequestTextFirewall: "Firewall penyedia memblokir teks permintaan.",
    providerRequestTooLarge:
      "Permintaan melebihi batas ukuran penyedia ini. Persingkat obrolan, hapus lampiran besar, atau ganti model.",
    providerInvalidImage:
      "Model ini gagal membaca gambar di obrolan ini. Unggah ulang dalam format JPEG atau PNG, atau mulai obrolan baru.",
    imageTooLarge:
      "Ukuran gambar ini melebihi batas model. Kirim gambar yang lebih kecil lalu coba lagi.",
    tooManyImages:
      "Chat ini berisi lebih banyak gambar daripada yang diterima model dalam satu permintaan. Tekan Lanjutkan: gambar terbaru dikirim apa adanya, gambar lama sebagai deskripsi teks.",
    malformedToolCall:
      "Model mengirim panggilan alat yang tidak valid sehingga alat tidak dijalankan. Tekan Lanjutkan agar model mencobanya lagi.",
    providerDurationLimit:
      "Penyedia menghentikan setiap permintaan yang melewati batas waktunya, dan jawaban ini mencapai batas itu. Teks yang sudah ditulis tetap tersimpan. Tekan Lanjutkan untuk menyelesaikannya, atau minta jawaban yang lebih singkat.",
    providerBusy:
      "Model ini sedang kewalahan. Coba lagi beberapa saat atau pilih model lain.",
    modelRetired:
      "{{model}} sudah dihentikan. Pilih model lain untuk melanjutkan.",
    modelUnavailable:
      "Model AI yang dipilih sedang tidak tersedia. Coba model lain.",
    providerBillingUncertain:
      "Penyedia menghentikan respons tanpa mengonfirmasi biaya permintaan. Periksa pemakaian sebelum mencoba lagi.",
    providerCreditsUnavailable:
      "Kredit API penyedia model ini habis. Pilih model lain untuk melanjutkan.",
    providerAccountHeld:
      "{{model}} sedang tidak tersedia. Pilih model lain atau coba lagi nanti. Kamu tidak dikenai biaya.",
    providerModelFamilyPaused:
      "Penyedia kami menjeda model {{family}} sampai {{until}}. Pilih model lain untuk lanjut. Kamu tidak dikenai biaya.",
    providerModelDown:
      "Penyedia kami melaporkan {{model}} sedang tidak tersedia untuk sementara. Mungkin kembali setelah {{until}}. Pilih model lain untuk lanjut. Kamu tidak dikenai biaya.",
    rateLimitExceeded:
      "Terlalu banyak permintaan. Tunggu sebentar, lalu coba lagi.",
    insufficientCredits:
      "Kredit tidak cukup untuk menyelesaikan permintaan ini.",
    balanceStoppedBeforeAnswer:
      "Jawabannya masih butuh {{cost}} kredit, sisanya {{balance}}. Tambah kredit atau pilih model yang lebih murah, lalu kirim lagi.",
    balanceAnsweredEarly:
      "Kredit hampir habis, jadi AI berhenti menjalankan alat dan menjawab dari apa yang sudah ditemukannya. Tambah kredit, lalu ketik “lanjutkan” supaya AI meneruskan dari situ.",
    balanceAnsweredWithoutTools:
      "Kredit hanya cukup untuk satu langkah lagi, jadi AI menjawab tanpa pencarian, gambar, atau alat lain. Dengan kredit tambahan, AI bisa memakainya lagi.",
    connectionFailed:
      "Gagal terhubung ke layanan AI. Periksa koneksi Anda dan coba lagi.",
    upstreamConnectionClosed:
      "Penyedia AI berhenti di tengah jawaban: koneksinya putus atau layanannya dimulai ulang. Bagian yang sudah masuk tetap ada di atas. Coba lagi menjalankan permintaan sekali lagi, atau pilih model lain.",
    invalidRequest:
      "Permintaan tidak valid. Periksa isian Anda lalu coba lagi.",
    compactingStreamError:
      "Batas konteks tercapai. Obrolan ini terlalu panjang untuk diringkas otomatis. Buat cabang dari pesan sebelumnya, pilih model dengan kapasitas konteks lebih besar, atau ubah batas konteks di pengaturan favorit.",
    compactingStreamErrorExpensive:
      "Batas konteks tercapai ({{tokens}} token). Anda bisa memperbesar kapasitas konteks, tetapi biayanya mungkin tinggi. Coba buat cabang dari pesan sebelumnya atau ganti model dulu.",
    compactingException:
      "Riwayat obrolan gagal diringkas. Buat cabang dari pesan sebelumnya atau pilih model lain.",
    compactingRebuildFailed:
      "Obrolan gagal disusun kembali setelah diringkas. Coba buat cabang dari pesan sebelumnya.",
    unexpectedError: "Terjadi kesalahan tak terduga: {{error}}. Coba lagi.",
  },
  modelRetiredNotice:
    "{{model}} sudah dihentikan. Penggantinya adalah {{successor}}. Riwayat obrolan Anda masih tersimpan.",
  headless: {
    errors: {
      // Thrown when runHeadlessAiStream() is called without a resolvable model+skill.
      // Either pass model+skill directly, or pass favoriteId pointing to a favorite
      // that has a MANUAL or FILTERS modelSelection (not SKILL_BASED with no skill).
      providerReason: "{{message}}: {{reason}}",
      unknownModel:
        "Instalasi ini tidak punya model bernama {{model}}. Tersedia lewat langganan Anda: {{models}}.",
      noEffort: "{{model}} tidak punya pengaturan effort. Hapus effort.",
      effortUnsupported:
        "{{model}} tidak menerima effort {{effort}}. Yang diterima: {{efforts}}.",
      folderAdminOnly:
        "Hanya chat milik admin sendiri yang bisa bekerja di folder komputer ini. Chat tamu, publik, penyamaran, dan yang diteruskan tidak bisa. Hapus cwd dan sandbox.",
      folderLeft:
        "Chat ini bekerja di {{folder}} di komputer ini. Jawaban ini akan berjalan tanpa batasan folder tersebut, karena chat ini publik atau penyamaran, atau ada instance terhubung yang terlibat. Tidak ada yang dijalankan. Pilih model yang berjalan di komputer ini, atau mulai chat baru tanpa folder.",
      accessNeedsFolder:
        "sandbox mengatur akses ke folder proyek, dan proses ini tidak punya folder. Isi cwd dengan foldernya, atau hapus sandbox.",
      missingModelOrSkill:
        "model, skill, atau provider diperlukan. Berikan salah satunya secara langsung atau masukkan favoriteId yang mengarah ke pilihan model yang tersedia.",
      favoriteNotFound:
        "Favorit tidak tersedia. Gunakan favorit dari akun ini atau hapus favoriteId dan tentukan skill atau model.",
      ambiguousModel: "Pilih salah satu: model langsung atau favorit/skill",
    },
  },
  providers: {
    uncensoredHandler: {
      errors: {
        apiError: "Kesalahan API Uncensored.ai ({{status}}): {{errorText}}",
      },
    },
  },
  onboarding: {
    signin: {
      title: "Simpan pengaturan Anda",
      subtitle: "Chat penyamaran tetap di browser ini setelah Anda masuk.",
      benefits: {
        sync: {
          title: "Sinkron di semua perangkat",
          body: "Asisten pendamping, spesialis, dan chat privat Anda di semua perangkat.",
        },
        keep: {
          title: "Simpan hasil kerja Anda",
          body: "Pengaturan tamu hanya tersimpan di browser ini. Masuk agar pengaturan tetap tersimpan.",
        },
        private: {
          title: "Privat sejak awal",
          body: "Anda selalu memegang kendali atas data Anda dan seberapa bebas sensor AI Anda.",
        },
      },
      cta: "Masuk atau buat akun",
      continueAsGuest: "Lanjut sebagai tamu",
      note: "Anda bisa masuk dari menu kapan saja.",
    },
    setup: {
      title: "Siapkan AI Anda",
      subtitle:
        "Pilih siapa yang ingin Anda ajak bicara. Tambahkan spesialis jika perlu. Semua bisa diubah nanti.",
      arrivalTitle: "Mulai dengan {{skill}}",
      arrivalSubtitle:
        "{{skill}} menjawab di obrolan ini. Asisten pendamping Anda menangani sisanya.",
      arrivalLabel: "Skill Anda",
      arrivalBadge: "Sudah termasuk",
      companionLabel: "Asisten pendamping Anda",
      specialistsLabel: "Tambahkan spesialis",
      optional: "opsional",
      start: "Mulai mengobrol",
      saving: "Menyiapkan...",
      failed: "Pengaturan gagal disimpan. Periksa koneksi Anda dan coba lagi.",
      retry: "Coba lagi",
      noProviderAvailable:
        "Belum ada penyedia AI yang dikonfigurasi. Tambahkan OPENROUTER_API_KEY atau aktifkan Claude Code (CLAUDE_CODE_ENABLED=true) untuk melanjutkan.",
    },
    usecases: {
      coding: "Pemrograman dan teknologi",
      research: "Riset dan analisis",
      writing: "Menulis dan menyunting",
      business: "Bisnis dan strategi",
      creative: "Kreasi dan cerita",
      learning: "Belajar dan studi",
      health: "Kesehatan dan karier",
      controversial: "Berpikir bebas",
      roleplay: "Bermain peran dan karakter",
    },
  },
  mediaCompatibility: {
    switchModel: "Beralih ke {{model}}",
    providerMediaUnsupported:
      "Penyedia gagal mengirim lampiran ke model ini. Ganti model untuk mencoba lagi.",
  },
  input: {
    placeholder: "Tulis pesan...",
    imagePlaceholder: "Jelaskan gambar yang ingin dibuat...",
    audioPlaceholder: "Jelaskan audio atau musik yang ingin dibuat...",
    noPermission: "Anda tidak memiliki izin untuk mengirim pesan di sini",
    signInToPost: {
      title: "Buat akun gratis untuk mengirim pesan",
      description:
        "Siapa pun bisa membaca utas publik. Buat akun gratis untuk membuka utas atau membalas. Setelah itu, Anda langsung kembali ke sini.",
    },
    creditsLoadFailed: {
      title: "Saldo gagal dimuat.",
      retry: "Coba lagi",
    },
    noModel: {
      title: "Belum ada model yang dipilih",
      description: "Pilih model di kotak pesan, lalu coba lagi.",
    },
    keyboardShortcuts: {
      enter: "Enter",
      toSend: "untuk mengirim",
      shiftEnter: "Shift+Enter",
      forNewLine: "untuk baris baru",
      ctrlV: "Ctrl+V",
      orPasteFiles: "atau tempel file",
    },
    speechInput: {
      transcribing: "Mentranskripsi...",
    },
    stopTask: "Hentikan {{name}}",
    attachments: {
      uploadFile: "Lampirkan file",
      attachedFiles: "File terlampir",
      addMore: "Tambah lagi",
      removeFile: "Hapus {{name}}",
      unreadable:
        "Browser Anda gagal membaca lampiran. Hapus lampiran lalu pilih kembali filenya.",
      unreadableAtPick:
        "Browser Anda gagal membuka file ini. Pilih lagi, atau buka halaman ini di browser biasa Anda.",
    },
  },
  outOfCredits: {
    cut: {
      stopped: "Berhenti sebelum menjawab",
      early: "Dijawab dengan kredit terakhir",
      withoutTools: "Dijawab tanpa alat",
    },
    compact: {
      pastDue: "Pembayaran paket Anda sudah jatuh tempo",
      pastDueDetail: "Periksa pembayaran untuk memperpanjang paket.",
      reviewPayment: "Periksa pembayaran",
      balance: "Kredit Anda tersisa {{balance}}.",
      pack: "Beli paket kredit · {{price}}",
      freeUsed: "Kredit gratis Anda bulan ini sudah habis",
      refillOn: "Kredit baru datang pada {{date}}.",
      plan: "Ambil {{name}}: {{price}}/bulan",
    },
    dismiss: "Tutup",
    inFlight: { title: "Respons masih diproses" },
    guest: {
      description:
        "Dapatkan {{signedIn}} kredit per bulan dengan akun gratis, atau {{max}} jika berlangganan buletin. Setelah membuat akun, Anda langsung kembali ke obrolan ini.",
      privacy:
        "Cukup email untuk masuk. Tanpa nomor telepon, kartu, atau pelacak pihak ketiga.",
      signUp: "Buat akun gratis",
      haveAccount: "Sudah punya akun?",
      logIn: "Masuk",
    },
    member: {
      title: "Kredit Anda habis",
      shortTitle: "Kredit tidak cukup untuk pesan ini",
    },
  },
  imageGen: {
    sizeSquare: "Persegi (1024×1024)",
    sizeLandscape: "Mendatar (1792×1024)",
    sizePortrait: "Tegak (1024×1792)",
    qualityStandard: "Standar",
    qualityHD: "HD",
  },
  audioGen: {
    durationShort: "Pendek (~8 dtk)",
    durationMedium: "Sedang (~15 dtk)",
    durationLong: "Panjang (~30 dtk)",
  },
  voiceMode: {
    unconfiguredTitle: "Suara belum dikonfigurasi",
    unconfiguredDescription:
      "Skill ini tidak mendukung pembacaan teks dengan suara.",
    callMode: "Mode panggilan",
    callModeDescription: "AI akan merespons dengan suara",
    tapToRecord: "Ketuk untuk merekam",
    tapToPlay: "Ketuk untuk memutar jawaban",
    recording: {
      paused: "Dijeda",
      resume: "Lanjutkan",
      pause: "Jeda",
    },
    callOverlay: {
      listening: "Mendengarkan...",
    },
    actions: {
      cancel: "Batal",
      toInput: "Kembali ke kolom pesan",
      sendVoice: "Kirim pesan suara",
      retry: "Coba lagi",
      download: "Unduh audio",
      downloadHint: "Unduh file lalu lampirkan ke pesan berikutnya.",
    },
  },
  actions: {
    cancellingGeneration: "Membatalkan...",
    stopGeneration: "Hentikan",
    sendMessage: "Kirim",
    openThread: "Buka utas",
  },
  toolsButton: {
    title: "Alat AI",
    tools: "Alat",
  },
  config: {
    folders: {
      private: "Privat",
      shared: "Bersama",
      public: "Publik",
      background: "Latar belakang",
      incognito: "Mode samaran",
      remote: "Jarak jauh",
    },
  },
  models: { names: modelTranslations.names },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Agen",
  "claude-code": "Claude Code",
  "open-code": "OpenCode",
  codex: "Codex",
  antigravity: "Antigravity CLI",
  idle: "Siaga",
  running: "Berjalan",
  completed: "Selesai",
  interrupted: "Dihentikan",
  failed: "Gagal",
  "read-only": "Hanya baca",
  "workspace-write": "Tulis di ruang kerja",
  "danger-full-access": "Akses penuh",
  start: "Dimulai",
  message: "Pesan",
  tool: "Aktivitas alat",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  codingAgent: {
    follow: {
      title: "Pantau agen coding",
      description:
        "Alirkan peristiwa agen sebagai baris JSON di CLI. Gunakan mode polling untuk memutar ulang peristiwa berdasarkan kursor dari antarmuka mana pun.",
      all: "Semua agen",
      since: "Setelah kursor",
      sinceDescription:
        "Lanjutkan dari kursor terakhir yang diterima. Gunakan 0 untuk memutar ulang dari awal.",
      poll: "Ambil sekali",
      pollDescription:
        "Ambil satu halaman beserta kursor berikutnya, lalu keluar.",
      events: "Peristiwa",
      cursor: "Kursor",
      nextCursor: "Kursor berikutnya",
      more: "Masih ada peristiwa lain",
      turnId: "ID giliran",
      at: "Waktu",
      type: "Peristiwa",
      text: "Pesan atau ringkasan alat",
      invalidFilter: "Pilih nama agen atau pilih semua agen.",
      readFailed: "Log peristiwa agen coding gagal dibaca.",
    },
    accounts: {
      title: "Akun Claude",
      description:
        "Menampilkan akun Claude yang bisa dipakai agen, kuotanya, dan akun untuk tugas berikutnya.",
      intro:
        "Setiap tugas memakai akun yang harus dihabiskan paling cepat agar mencapai 100% sebelum reset mingguannya. Percakapan yang berjalan tetap di akunnya selama cache masih aktif.",
      refresh: "Ukur lagi",
      refreshDescription:
        "Memeriksa akun yang terakhir diukur minimal satu jam lalu. Biayanya satu jawaban singkat per akun.",
      account: "Akun",
      email: "Email",
      main: "Akun utama",
      numbered: "Akun {{number}}",
      add: "Tambah akun",
      back: "Kembali",
      next: "Dipakai berikutnya",
      signedOut: "Belum masuk",
      signInAgain: "Masuk lagi",
      unmeasured: "Belum diukur dalam satu jam terakhir.",
      providers: {
        "claude-code": "Claude Code",
        codex: "Codex",
        antigravity: "Antigravity",
      },
      signIn: {
        newLink: "Minta tautan baru",
        titleFor: "Masuk ke {{provider}}",
        provider: "Langganan",
        providerDescription:
          "Langganan yang ingin dimasuki. Jika kosong, Claude Code.",
        finish: "Selesaikan masuk",
        finishDescription:
          "Untuk Codex: aktifkan setelah kode dimasukkan di situs web.",
        introSingle:
          "Anda mendapat tautan untuk masuk dengan akun Anda. Jika sudah masuk, sesi baru menggantikan yang lama.",
        stepOpenSingle: "1. Buka tautan dan masuk.",
        userCode: "Kode untuk situs web",
        stepUserCode: "2. Masukkan kode ini di halaman tersebut:",
        stepReturn: "3. Kembali ke sini setelah halaman menyatakan selesai.",
        signedInButton: "Saya sudah masuk",
        title: "Masuk ke langganan",
        description:
          "Masuk ke Claude, Codex, atau Antigravity, atau menambahkan akun Claude. Tanpa kode, Anda mendapat tautan. Lalu panggil lagi dengan kode dari browser, atau dengan finish untuk Codex.",
        accountDescription:
          "Nomor akun yang ingin dimasuki lagi. Kosongkan untuk menambah akun baru.",
        intro:
          "Anda mendapat tautan untuk masuk dengan akun yang ingin ditambahkan. Akun lain tetap masuk.",
        getLink: "Ambil tautan masuk",
        gettingLink: "Mengambil tautan…",
        stepOpen:
          "1. Buka tautan dan masuk dengan akun yang ingin ditambahkan.",
        openLink: "Buka halaman masuk",
        stepCode: "2. Salin kode yang tampil di halaman lalu tempel di sini.",
        code: "Kode",
        codeDescription:
          "Kode dari browser. Berlaku sekali dan hanya untuk tautan terakhir.",
        done: "{{account}} sudah masuk. Tugas berikutnya bisa memakainya.",
      },
      remove: {
        title: "Hapus akun Claude",
        description:
          "Mengeluarkan akun dari komputer ini dan menghapus sesi agen yang tersimpan. Chat tetap ada.",
        accountDescription: "Nomor akun yang akan dihapus.",
        submit: "Hapus",
        done: "Akun dihapus.",
      },
      errors: {
        waiting:
          "Proses masuk belum selesai. Masukkan kode di halaman tersebut, lalu coba lagi.",
        unsupported:
          "Masuk dari sini tidak bisa di Windows. Jalankan server di Linux atau macOS.",
        noCli: "{{provider}} belum terpasang di komputer ini. Pasang dulu.",
        mainAccount:
          "Akun utama sudah masuk. Untuk menggantinya, jalankan `claude auth login` di terminal.",
        unknownAccount: "Akun ini tidak ada.",
        noLink: "{{provider}} tidak memberikan tautan masuk. {{detail}}",
        expired: "Tautan ini sudah kedaluwarsa. Ambil yang baru.",
        rejected: "Gagal masuk. {{detail}} Ambil tautan baru dan coba lagi.",
        duplicate:
          "{{email}} sudah masuk. Di browser, pindah dulu ke akun Claude yang lain.",
      },
    },
    usage: {
      title: "Penggunaan agen coding",
      description:
        "Lihat kuota mingguan dan lima jam, jadwal reset, serta target agar pemakaian merata. Cek penyedia dengan sisa kuota mingguan terbanyak.",
      refresh: "Perbarui kuota penyedia",
      refreshDescription:
        "Ukur Antigravity sekarang juga. Claude Code dan Codex hanya diperiksa jika pengukuran terakhirnya sudah satu jam atau lebih.",
      weekly: "Mingguan",
      fiveHour: "Lima jam",
      capturedAt: "Waktu pencatatan",
      snapshotAgeHours: "Usia hasil pengukuran dalam jam",
      stale: "Data kuota kedaluwarsa",
      probeError: "Pemeriksaan kuota terakhir gagal",
      probeErrorSummary: "Pemeriksaan kuota gagal: {{error}}",
      recommend: "Penyedia yang disarankan",
      unavailable: "Tidak tersedia",
      windowSummary:
        "{{title}} · {{used}}% terpakai · target {{target}} · reset {{reset}}",
      windowSummaryNoTarget: "{{title}} · {{used}}% terpakai · reset {{reset}}",
      snapshot: "Dicatat {{at}}",
      recommended: "Sisa kuota mingguan terbanyak: {{provider}}",
      recommendOwner: "Disarankan untuk pemilik",
      recommendedOwner: "Rekomendasi interaktif pemilik: {{provider}}",
      evaluatedAt: "Dievaluasi pada",
      policy: "Kebijakan laju",
      reserve: "Cadangan pemilik",
      reserveSummary: "{{percent}}% cadangan",
      override: "Pengecualian aktif",
      overrideActive: "{{mode}} sampai {{expiresAt}}",
      overrideNone: "Tidak ada",
      status: "Status",
      ceiling: "Batas otonom {{ceiling}}%",
      manageProviders: "Penyedia AI",
      managePolicy: "Pengaturan Kebijakan",
      overrideModes: {
        "free-today": "Bebas hari ini",
        "burn-until-reset": "Gunakan sampai reset",
        pause: "Dijeda",
      },
      reasons: {
        eligible: "Memenuhi syarat",
        paused: "Dijeda",
        unknown: "Kuota tidak diketahui",
        exhausted: "Habis",
        reserve: "Cadangan pemilik",
        pace: "Melebihi laju",
        source_weekly_budget: "Anggaran mingguan tercapai",
      },
    },
    tags: {
      tasks: "Tugas",
    },
    run: {
      post: {
        standaloneNotice:
          "Agen berjalan dalam mode mandiri. Aplikasi tidak menyimpan percakapan atau mencatat penggunaan untuk sesi ini.",
        title: "Jalankan agen coding",
        titleShort: "Agen coding",
        dynamicTitle: "Agen coding: {{prompt}}",
        description:
          "Jalankan Claude Code, OpenCode, Codex, atau Antigravity. Pakai nama yang sama untuk melanjutkan sesi Claude Code, Codex, atau Antigravity. Gunakan interactiveMode=true untuk membuka terminal.",
        fields: {
          name: {
            label: "Nama agen",
            description:
              "Nama tetap agen bersifat opsional (1–40 karakter, bisa berupa huruf, angka, tanda hubung, atau garis bawah). Gunakan nama yang sama untuk melanjutkan percakapan.",
          },
          prompt: {
            label: "Prompt",
            description:
              "Tugas atau pertanyaan untuk agen coding. Sertakan lokasi file, konteks, dan cara memeriksa hasil.",
          },
          promptFile: {
            label: "File prompt",
            description:
              "Lokasi file instruksi relatif terhadap direktori kerja saat ini. Pakai ini jika prompt disimpan di file.",
          },
          provider: {
            label: "Penyedia",
            description:
              "CLI agen coding yang digunakan: claude-code, open-code, codex, atau antigravity. Bawaannya codex untuk agen baru yang diberi nama, dan claude-code untuk agen yang dijalankan tanpa nama.",
            options: {
              claudeCode: "Claude Code",
              openCode: "OpenCode",
              codex: "Codex",
              antigravity: "Antigravity CLI",
            },
          },
          model: {
            label: "Model",
            description:
              "ID model dari penyedia. Kosongkan untuk memakai model bawaan penyedia (Gemini 4 Neon High untuk Antigravity dan gpt-6.2-sol untuk Codex).",
          },
          effort: {
            label: "Tingkat penalaran",
            description:
              "Atur tingkat penalaran Codex atau Antigravity (misalnya low, medium, high).",
          },
          sandbox: {
            label: "Sandbox Codex",
            description:
              "Sandbox sistem file untuk Codex (read-only, workspace-write, atau danger-full-access).",
          },
          cwd: {
            label: "Direktori kerja",
            description:
              "Direktori tempat agen coding berjalan. Jika kosong, gunakan direktori kerja saat ini.",
          },
          fresh: {
            label: "Mulai percakapan baru",
            description:
              "Mulai percakapan baru untuk agen ini tanpa melanjutkan utas tersimpan.",
          },
          taskTitle: {
            label: "Judul tugas",
            description:
              "Judul singkat untuk arsip tugas (misalnya 'Perbaiki masalah masuk'). Jika kosong, judul dibuat dari prompt.",
          },
          interactiveMode: {
            label: "Mode interaktif",
            description:
              "false (BAWAAN) menjalankan agen tanpa membuka terminal dan mengembalikan hasil setelah selesai. true membuka terminal untuk interaksi langsung.",
          },
          output: {
            label: "Keluaran",
            description:
              "Balasan akhir atau gabungan stdout dari proses agen coding. Kosong jika proses dialihkan ke latar belakang.",
          },
          durationMs: {
            label: "Durasi (ms)",
            description: "Total waktu yang berlalu selama proses berjalan.",
          },
          threadId: {
            label: "ID percakapan",
            description:
              "ID utas atau sesi penyedia yang disimpan untuk melanjutkan agen dengan nama tertentu.",
          },
          status: {
            label: "Status",
            description: "Hasil giliran agen yang memakai nama tetap.",
          },
          taskId: {
            label: "ID tugas",
            description:
              "Dalam mode interaktif, ini adalah ID pelacakan tugas. Hasil dikirim otomatis setelah selesai.",
          },
          hint: {
            label: "Petunjuk",
            description: "Petunjuk tentang cara menerima hasil.",
          },
        },
        errors: {
          validation: {
            title: "Kesalahan validasi",
            description:
              "Parameter permintaan tidak valid. Periksa nama agen, prompt, dan opsi.",
          },
          unauthorized: {
            title: "Perlu masuk",
            description:
              "Perlu autentikasi. Masuk dengan akun admin atau lewat CLI penyedia.",
          },
          internal: {
            title: "Eksekusi gagal",
            description:
              "Proses agen coding gagal dimulai atau berhenti tiba-tiba.",
          },
          binaryMissing: {
            title:
              "{{bin}} belum terpasang di instans ini. Pasang atau pilih penyedia lain.",
            description:
              "Berkas eksekusi CLI agen coding tidak ditemukan di PATH server ini.",
          },
          internalExitCode: {
            title: "Eksekusi gagal (kode keluar {{exitCode}})",
            description:
              "Proses agen coding berhenti dengan kode keluar selain nol.",
          },
          forbidden: {
            title: "Akses ditolak",
            description:
              "Akses ditolak. Periksa izin untuk penyedia yang dipilih.",
          },
          notFound: {
            title: "Tidak ditemukan",
            description:
              "Agen, file instruksi, atau direktori kerja tidak ditemukan.",
          },
          vibeCoderRedirect: {
            title: "Jalankan ai-run dengan vibe-coder",
            description:
              "Agen coding diatur ke vibe-coder. Gunakan alat ai-run dengan skill vibe-coder.",
          },
          network: {
            title: "Kesalahan jaringan",
            description: "Penyedia atau agen coding sedang tidak tersedia.",
          },
          unknown: {
            title: "Kesalahan tak dikenal",
            description: "Terjadi kesalahan tak terduga saat eksekusi.",
          },
          unsaved: {
            title: "Perubahan belum disimpan",
            description: "Ada konflik dengan perubahan yang belum disimpan.",
          },
          conflict: {
            title: "Konflik",
            description:
              "Sesi lain sedang berjalan dengan nama ini, atau utas tersimpan memakai penyedia lain.",
          },
          detail: "Operasi agen coding gagal ({{detail}})",
        },
        backButton: {
          label: "Kembali",
        },
        submitButton: {
          label: "Jalankan",
          loadingText: "Sedang berjalan...",
        },
        success: {
          title: "Agen coding selesai",
          description:
            "Agen coding selesai. Jika keluaran kosong, hasil akan dikirim ke utas.",
        },
        widget: {
          runningBatch: "Sedang berjalan...",
          runningInteractive: "Membuka sesi terminal interaktif...",
          escalated:
            "Berjalan di latar belakang. Hasil akan dikirim ke utas setelah selesai.",
          taskIdLabel: "ID tugas",
          outputLabel: "Keluaran",
          interactiveSessionLaunched:
            "Sesi interaktif sudah dibuka di terminal.",
          copyOutput: "Salin",
          copied: "Tersalin!",
          interactive: "Interaktif",
          emptyPromptHint:
            "Masukkan prompt di bawah untuk menjalankan agen coding",
          agentNamePlaceholder: "Nama agen (opsional)",
        },
      },
    },
    say: {
      post: {
        title: "Arahkan agen coding",
        titleShort: "Arahkan agen",
        description:
          "Kirim arahan ke agen yang sedang berjalan. Codex dan Antigravity menerimanya saat giliran berlangsung. Jika tidak ada giliran yang bisa menerimanya, dan selalu untuk Claude Code, arahan menunggu proses berikutnya dengan nama itu.",
        success: {
          title: "Pesan terkirim",
          description: "Arahan sudah dikirim ke agen yang sedang berjalan.",
        },
        fields: {
          message: {
            label: "Pesan",
            description: "Arahan untuk ditambahkan ke giliran aktif.",
          },
          messageFile: {
            label: "File pesan",
            description:
              "Lokasi file berisi arahan, relatif terhadap direktori kerja saat ini.",
          },
          queued: { label: "Diantrekan untuk giliran berikutnya" },
          delivered: {
            label: "Terkirim",
          },
        },
      },
    },
    interrupt: {
      post: {
        title: "Hentikan agen coding",
        titleShort: "Hentikan agen",
        description:
          "Hentikan giliran Codex, Antigravity, atau Claude Code yang sedang berjalan. Gunakan nama yang sama untuk melanjutkan.",
        success: {
          title: "Penghentian diminta",
          description: "Sinyal untuk menghentikan agen coding sudah diproses.",
        },
        fields: {
          interrupted: {
            label: "Sinyal penghentian terkirim",
          },
          noInterrupt: {
            label: "Tidak ada giliran aktif",
          },
        },
      },
    },
    list: {
      post: {
        title: "Tampilkan daftar agen coding",
        titleShort: "Daftar agen",
        description:
          "Tampilkan agen aktif dan tersimpan. Gunakan --name=<name> --lines=0 untuk mengambil balasan akhir terbaru tanpa transkrip.",
        success: {
          title: "Daftar agen dimuat",
          description: "Agen aktif dan tersimpan berhasil dimuat.",
        },
        fields: {
          summary: "{{name}} · {{provider}} · {{status}}",
          agents: {
            label: "Agen",
          },
          noAgents: {
            label: "Belum ada agen coding yang tersimpan.",
          },
          lines: {
            label: "Baris transkrip",
            description:
              "Atur ke 0 dan sertakan nama agen untuk mengambil balasan akhir terbaru tanpa transkrip.",
          },
          tail: {
            label: "Transkrip terbaru",
          },
          emptyTail: {
            label: "Transkrip kosong.",
          },
          lastMessage: {
            label: "Balasan terbaru",
          },
          lastError: {
            label: "Kesalahan terakhir",
          },
          startedAt: {
            label: "Dimulai",
          },
          finishedAt: {
            label: "Selesai",
          },
        },
      },
    },
  },
};

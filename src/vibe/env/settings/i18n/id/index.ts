import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Sistem",

  errors: {
    readFailed: "Gagal membaca pengaturan sistem",
    writeFailed: "Gagal menulis pengaturan ke berkas .env",
    readOnly: "Konfigurasi bersifat hanya-baca di lingkungan ini",
    defaultPasswordDetected: "Kata sandi admin bawaan terdeteksi",
    passwordNotConfigured: "Kata sandi admin belum diatur",
  },

  messages: {
    settingsUpdated: "Pengaturan diperbarui",
    unbottledConnected:
      "Terhubung ke {{url}}. Permintaan AI kini memakai kredit unbottled.ai Anda.",
  },

  get: {
    title: "Pengaturan sistem",
    titleShort: "Pengaturan sistem",
    description: "Lihat dan kelola konfigurasi lingkungan per modul",
    tags: {
      settings: "Pengaturan",
    },
    response: {
      modules: {
        title: "Modul konfigurasi",
      },
      isWritable: {
        title: "Dapat ditulis",
      },
      isDevMode: {
        title: "Mode dev",
      },
      needsOnboarding: {
        title: "Perlu penyiapan awal",
      },
      onboardingIssues: {
        title: "Kendala penyiapan",
      },
      wizardSteps: {
        title: "Langkah panduan penyiapan",
      },
    },
    success: {
      title: "Pengaturan dimuat",
      description: "Pengaturan lingkungan berhasil dimuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat pengaturan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
  },

  patch: {
    title: "Perbarui pengaturan",
    titleShort: "Perbarui pengaturan",
    description: "Perbarui nilai konfigurasi lingkungan di berkas .env",
    tags: {
      settings: "Pengaturan",
    },
    fields: {
      settings: {
        label: "Pengaturan",
        description: "Pasangan kunci dan nilai yang akan diperbarui",
      },
    },
    response: {
      updated: {
        title: "Kunci diperbarui",
      },
      needsRestart: {
        title: "Perlu mulai ulang",
      },
      resultMessage: {
        title: "Pengaturan diperbarui",
      },
    },
    success: {
      title: "Pengaturan disimpan",
      description: "Pengaturan lingkungan berhasil diperbarui",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Nilai pengaturan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pengaturan tidak ditemukan",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyimpan pengaturan",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
  },

  widget: {
    title: "Konfigurasi sistem",
    subtitle: "Variabel lingkungan dikelompokkan per modul",
    readOnlyBanner:
      "Konfigurasi hanya-baca. Ubah berkas .env langsung atau gunakan CLI.",
    onboardingBanner: "Perlu penyiapan. Atur kolom yang ditandai untuk mulai.",
    defaultPasswordWarning:
      "Kata sandi admin bawaan terdeteksi! Segera ganti sekarang.",
    cancel: "Batal",
    save: "Simpan perubahan",
    saving: "Menyimpan...",
    apply: "Terapkan & mulai ulang",
    applying: "Menerapkan...",
    saved: "Pengaturan berhasil disimpan",
    restartRequired:
      "Pengaturan tersimpan. Mulai ulang diperlukan agar perubahan berlaku.",
    devRestartHint:
      "Server dimulai ulang dengan sendirinya. Muat ulang halaman ini beberapa detik lagi.",
    notSet: "belum diatur",
    configured: "Terpasang",
    partial: "Sebagian",
    notConfigured: "Belum diatur",
    required: "Wajib",
    selectPlaceholder: "Pilih...",
    boolTrue: "aktif",
    boolFalse: "nonaktif",
    logPathDisabled: "pencatatan ke berkas nonaktif",
    openSetup: "Buka penyiapan",
    restartWizard: "Panduan penyiapan",
    exportProd: "Ekspor untuk produksi",
    generate: "Buat otomatis",
    editConfirmHint: "[Enter] simpan  [Esc] batal",
    editSettings: "Ubah pengaturan",
    exit: "Keluar",
    loading: "Memuat pengaturan...",
    moduleLabels: {
      env: "Inti",
      agent: "Penyedia AI",
      leadsCampaigns: "Kampanye prospek",
      messenger: "Messenger / SMTP",
      imap: "IMAP",
      payment: "Pembayaran",
      sms: "SMS",
      serverSystem: "Server / Platform",
    },
  },

  wizard: {
    title: "Selamat datang di Penyiapan Vibe",
    subtitle: "Tiga langkah singkat, lalu langsung mulai mengobrol.",
    alreadyConfigured: "Sudah diatur",
    stepOf: "Langkah {{step}} dari {{total}}",
    next: "Lanjut",
    continue: "Lanjutkan",
    back: "Kembali",
    skip: "Lewati langkah ini",
    finish: "Selesaikan penyiapan",
    restart: "Ulangi panduan",
    done: "Penyiapan selesai",
    doneSubtitle:
      "Instans Anda siap dipakai. Anda bisa mengubah pengaturan kapan saja di Lihat semua pengaturan.",
    goToSettings: "Buka pengaturan lengkap",
    startChatting: "Mulai mengobrol",
    viewAllSettings: "Lihat semua pengaturan",
    encryptionNote:
      "Disimpan terenkripsi. Tidak ada yang bisa membacanya kembali dalam teks biasa.",
    autoGeneratedNote:
      "Dibuat otomatis untuk Anda. Pakai nilai ini atau tempel milik Anda sendiri.",
    steps: {
      admin: "Akun admin",
      database: "Database",
      security: "Kunci keamanan",
      ai: "Penyedia AI",
    },
    ai: {
      claudeCodeTitle: "Claude Code (terdeteksi di mesin ini)",
      claudeCodeDescription:
        "Memakai sesi Claude CLI lokal Anda. Tidak perlu kunci API.",
      claudeDetected:
        "Claude CLI ditemukan. Pastikan Anda sudah masuk lewat `claude login`.",
      claudeNotDetected:
        "Claude CLI tidak ditemukan. Pasang dari claude.ai/code lalu jalankan `claude login`, atau pilih opsi lain di halaman ini.",
      claudeInstallHint:
        "Opsional. Akun unbottled.ai Anda atau kunci OpenRouter juga bekerja sama baiknya.",
      openRouterTitle: "Kunci API OpenRouter",
      openRouterDescription:
        "Ratusan model dengan satu kunci. Bisa dipakai sendiri atau berdampingan dengan Claude Code.",
      openRouterHint:
        "Dapatkan kunci di openrouter.ai/keys. Model gratis tidak butuh kartu kredit.",
      recommended: "Disarankan",
      unbottledTitle: "Akun unbottled.ai Anda",
      unbottledDescription:
        "Masuk sekali dan instans ini langsung mendapat semua model unbottled.ai. Obrolan tetap tersimpan di database Anda, pemakaian model memotong kredit Anda. Membutuhkan paket berbayar atau paket kredit.",
      unbottledNoAccount:
        "Belum punya akun? Buat akun di unbottled.ai, lalu masuk di sini.",
      unbottledConnected: "Terhubung ke {{url}}",
      unbottledDisconnected: "Belum terhubung",
      unbottledSignIn: "Masuk",
      unbottledSigningIn: "Sedang masuk...",
      unbottledDisconnect: "Putuskan",
      unbottledEmail: "Email",
      unbottledPassword: "Kata sandi",
      unbottledRemoteUrl: "URL cloud",
      unbottledLoginFailed: "Gagal masuk. Periksa email dan kata sandi Anda.",
      unbottledConnectionError: "Tidak dapat terhubung ke server. Periksa URL.",
      orDivider: "Atau pakai penyedia sendiri",
    },
  },

  post: {
    title: "Masuk ke unbottled.ai",
    titleShort: "Masuk Unbottled",
    description:
      "Masuk lewat proksi sisi server. Kredensial tidak pernah keluar dari server Anda",
    tags: { settings: "Masuk Unbottled" },
    fields: {
      email: {
        label: "Email",
        description: "Email akun unbottled.ai",
        placeholder: "anda@contoh.com",
      },
      password: {
        label: "Kata sandi",
        description: "Kata sandi akun unbottled.ai",
        placeholder: "Kata sandi",
      },
      remoteUrl: {
        label: "URL jarak jauh",
        description: "URL instans unbottled.ai",
        placeholder: "https://unbottled.ai",
      },
      credential: {
        label: "Kredensial",
        description: "String kredensial terkode",
      },
      syncScope: {
        label: "Cakupan sinkronisasi",
        description: "Data apa saja yang disinkronkan lewat koneksi ini.",
      },
    },
    response: { resultMessage: { title: "Status" } },
    success: { title: "Berhasil masuk", description: "Kredensial diterima" },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa email, kata sandi, dan URL",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      network: {
        title: "Koneksi gagal",
        description: "Tidak dapat menjangkau instans jarak jauh",
      },
      server: {
        title: "Gagal masuk",
        description: "Email atau kata sandi salah",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
    },
  },

  export: {
    title: "Ekspor untuk produksi",
    subtitle:
      "Buat berkas .env siap pakai untuk server Anda. Nilai sensitif ditampilkan dalam teks biasa, simpan berkas ini dengan aman.",
    copyButton: "Salin ke papan klip",
    copied: "Tersalin!",
    downloadButton: "Unduh .env.prod",
    instructions:
      "Salin berkas ini ke server Anda:\n  scp .env.prod user@yourserver:/app/.env\nAtau tempel secara manual:\n  ssh user@yourserver && nano /app/.env",
    checklist: "Daftar periksa deployment",
    close: "Tutup",
  },
};

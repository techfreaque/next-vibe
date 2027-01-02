import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    fiveHourQuotas: "Kuota lima jam paket AI",
    weeklyQuotas: "Kuota mingguan paket AI",
  },
  tags: { providers: "Penyedia AI" },
  "claude-code": "Claude Code",
  codex: "Codex",
  "antigravity-google": "Antigravity (Google)",
  "antigravity-claude": "Antigravity (Claude)",
  list: {
    removeKey: "Hapus kunci",
    models: "Model: {{count}}.",
    more: "Penyedia lain: {{group}}",
    connected: "Terhubung",
    title: "Penyedia AI",
    description:
      "Semua penyedia AI di satu tempat: login, kuota, kunci API, dan saldo. Yang perlu ditangani ada di paling atas.",
    refresh: "Periksa lagi",
    refreshDescription:
      "Tanyakan ulang ke semua penyedia, bukan memakai data dari satu menit terakhir.",
    subscriptions: "Langganan koding di server ini",
    subscriptionsHint:
      "Akun Claude, Codex, dan Antigravity yang dipakai agen milik admin.",
    servers: "Server AI sendiri",
    facts: "Lokasi dan perjanjian",
    editFacts: "Lokasi dan perjanjian",
    quotas: "Kuota",
    keys: "Kunci API",
    writable: "Kunci bisa disimpan di sini",
    attention: "Perlu ditangani",
    rules: "Aturan pemakaian",
    back: "Kembali",
    signedOut: "Belum masuk",
    signedIn: "Sudah masuk",
    signIn: "Masuk",
    signInAgain: "Masuk lagi",
    addAccount: "Tambah akun",
    addKey: "Tambah kunci",
    replaceKey: "Ganti kunci",
    topUp: "Isi saldo",
    moreActions: "Lainnya untuk {{name}}",
    openAccount: "Buka akun",
    readOnly: "Server ini mengambil kunci dari environment-nya. Ubah di sana.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} kredit",
    lowBelow: "Rendah pada {{amount}} atau kurang",
    pausedUntil: "Dijeda sampai {{time}}",
    asOf: "Per {{time}}",
    search: "Cari penyedia atau layanannya",
    noMatch: "Tidak ada penyedia yang cocok dengan pencarian.",
    states: {
      removed: "Dihapus, dipakai sampai restart",
      rejected: "Kunci ditolak",
      empty: "Saldo habis",
      paused: "Ditolak penyedia",
      low: "Saldo rendah",
      unreachable: "Tidak merespons",
      restart: "Tersimpan, aktif setelah restart",
      working: "Berfungsi",
      saved: "Tersimpan, belum diperiksa",
      missing: "Belum ada kunci",
    },
  },
  key: {
    remove: {
      done: "Kunci dihapus. Mulai ulang server agar berhenti memakainya.",
      submit: "Hapus kunci",
      description:
        "Kunci dihapus di sini. Setelah restart berikutnya, model yang hanya ada di penyedia ini tidak lagi menjawab. Di penyedia, kunci tetap berlaku sampai Anda menghapusnya di sana.",
      title: "Hapus kunci penyedia",
    },
    bringsSome: "Model dengan kunci ini: {{count}}, di antaranya {{models}}.",
    brings: "Kunci ini membawa: {{models}}.",
    title: "Kunci penyedia",
    description:
      "Memeriksa kunci API ke penyedianya, lalu menyimpannya. Kunci yang ditolak tidak disimpan.",
    envKey: "Pengaturan",
    envKeyDescription: "Nama pengaturan kunci, misalnya OPENROUTER_API_KEY.",
    apiKey: "Kunci API",
    apiKeyDescription: "Diperiksa dengan permintaan gratis sebelum disimpan.",
    provider: "Penyedia",
    checked: "Diperiksa penyedia",
    balance: "Saldo",
    submit: "Periksa dan simpan",
    checking: "Memeriksa kunci…",
    saved: "Kunci tersimpan.",
    savedWorks: "{{provider}} menerima kunci ini. Kunci sudah disimpan.",
    savedUnchecked:
      "Kunci {{provider}} sudah disimpan. Penyedia ini tidak punya pemeriksaan gratis, jadi permintaan pertama yang akan menunjukkan apakah kuncinya berfungsi.",
    restart: "Mulai ulang server untuk memakainya.",
    restartInSetup:
      "Di akhir penyiapan, server dimulai ulang lalu memakainya. Sekarang tidak ada lagi yang perlu Anda lakukan.",
    getKey: "Dapatkan kunci dari {{provider}}",
    errors: {
      unknownProvider: "Tidak ada penyedia dengan pengaturan ini.",
      rejected:
        "{{provider}} menolak kunci ini. Tidak ada yang diubah. Pastikan kuncinya tersalin utuh.",
    },
  },
  accounts: {
    title: "Akun Claude",
    description:
      "Menampilkan akun Claude yang bisa dipakai agen, kuotanya, dan akun untuk tugas berikutnya.",
    intro:
      "Setiap tugas memakai akun yang harus dihabiskan paling cepat agar mencapai 100% sebelum reset mingguannya. Percakapan yang berjalan tetap di akunnya selama cache masih aktif.",
    refresh: "Ukur lagi",
    refreshDescription:
      "Memeriksa akun yang terakhir diukur minimal satu jam lalu. Biayanya satu jawaban singkat per akun. Pengukuran dari sebelum reset langsung diperiksa ulang.",
    account: "Akun",
    email: "Email",
    main: "Akun utama",
    numbered: "Akun {{number}}",
    add: "Tambah akun",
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
      stepOpen: "1. Buka tautan dan masuk dengan akun yang ingin ditambahkan.",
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
      "Ukur Antigravity sekarang juga. Claude Code dan Codex hanya diperiksa jika pengukuran terakhirnya sudah satu jam atau lebih. Pengukuran dari sebelum reset langsung diperiksa ulang.",
    weekly: "Mingguan",
    fiveHour: "Lima jam",
    capturedAt: "Waktu pencatatan",
    snapshotAgeHours: "Usia hasil pengukuran dalam jam",
    stale: "Data kuota kedaluwarsa",
    probeError: "Pemeriksaan kuota terakhir gagal",
    recommend: "Penyedia yang disarankan",
    unavailable: "Tidak tersedia",
    windowSummary:
      "{{title}} · {{used}}% terpakai · target {{target}} · reset {{reset}}",
    windowReset: "{{title}} · sudah direset, belum diukur",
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
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Server tidak bisa dihubungi.",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk untuk mengelola penyedia.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Hanya admin yang bisa mengelola penyedia.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Penyedia ini tidak ada.",
    },
    server: {
      title: "Kesalahan server",
      description: "Penyedia tidak bisa dimuat atau disimpan.",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi sesuatu yang tidak terduga.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan.",
    },
    conflict: {
      title: "Konflik",
      description:
        "Pengaturan berubah di tengah jalan. Muat ulang dan coba lagi.",
    },
  },
};

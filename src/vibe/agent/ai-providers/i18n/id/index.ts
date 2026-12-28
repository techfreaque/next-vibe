import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { providers: "Penyedia AI" },
  list: {
    title: "Penyedia AI",
    description:
      "Semua penyedia AI di satu tempat: login, kuota, kunci API, dan saldo. Yang perlu ditangani ada di paling atas.",
    refresh: "Periksa lagi",
    refreshDescription:
      "Tanyakan ulang ke semua penyedia, bukan memakai data dari satu menit terakhir.",
    subscriptions: "Langganan",
    quotas: "Kuota",
    keys: "Kunci API",
    writable: "Kunci bisa disimpan di sini",
    attention: "Perlu ditangani",
    rules: "Aturan pemakaian",
    back: "Kembali",
    notInstalled: "Belum terpasang di server ini",
    signedOut: "Belum masuk",
    signedIn: "Sudah masuk",
    signIn: "Masuk",
    signInAgain: "Masuk lagi",
    addAccount: "Tambah akun",
    addKey: "Tambah kunci",
    replaceKey: "Ganti kunci",
    openAccount: "Buka akun",
    readOnly: "Server ini mengambil kunci dari environment-nya. Ubah di sana.",
    balance: "Saldo {{amount}}",
    credits: "{{amount}} kredit",
    lowBelow: "Dianggap rendah di bawah {{amount}}",
    pausedUntil: "Dijeda sampai {{time}}",
    asOf: "Per {{time}}",
    states: {
      rejected: "Kunci ditolak",
      empty: "Saldo habis",
      paused: "Ditolak penyedia",
      low: "Saldo rendah",
      unreachable: "Tidak merespons",
      restart: "Tersimpan, aktif setelah restart",
      working: "Berfungsi",
      saved: "Tersimpan, tanpa pemeriksaan gratis",
      missing: "Belum ada kunci",
    },
  },
  key: {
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
    saved: "Kunci tersimpan.",
    savedWorks: "{{provider}} menerima kunci ini. Kunci sudah disimpan.",
    savedUnchecked:
      "Kunci {{provider}} sudah disimpan. Penyedia ini tidak punya pemeriksaan gratis, jadi permintaan pertama yang akan menunjukkan apakah kuncinya berfungsi.",
    restart: "Mulai ulang server untuk memakainya.",
    getKey: "Dapatkan kunci dari {{provider}}",
    errors: {
      unknownProvider: "Tidak ada penyedia dengan pengaturan ini.",
      rejected:
        "{{provider}} menolak kunci ini. Tidak ada yang diubah. Pastikan kuncinya tersalin utuh.",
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

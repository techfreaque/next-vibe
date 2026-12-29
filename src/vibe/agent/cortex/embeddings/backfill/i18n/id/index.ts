import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  enums: {
    action: {
      status: "Lihat",
      count: "Hitung",
      fill: "Tambahkan",
      stop: "Hentikan",
    },
  },
  post: {
    title: "Lengkapi pencarian",
    titleShort: "Lengkapi pencarian",
    description:
      "Menemukan chat, file, pencarian, dan skill yang belum dikenal pencarian Cortex, menyebutkan biayanya, lalu menambahkannya.",
    status: { loading: "Berjalan...", done: "Selesai" },
    tags: { cortex: "Cortex" },
    widget: {
      hint: "Hitung dulu. Sekitar 100 entri per menit ditambahkan di latar belakang; lihat kemajuannya di sini. Proses yang dihentikan berlanjut dari posisi terakhir.",
    },
    fields: {
      action: {
        label: "Tindakan",
        description:
          "Lihat proses terakhir, hitung yang belum ada, tambahkan, atau hentikan.",
      },
      maxCostUsd: {
        label: "Batas biaya dalam USD",
        description:
          "Proses berhenti sebelum melewati batas ini. Biaya yang sudah dipakai proses yang sama ikut dihitung.",
      },
      force: {
        label: "Buat ulang semuanya",
        description:
          "Menghapus semua vektor pencarian lalu menghitungnya lagi. Hanya setelah model embedding diganti.",
      },
    },
    submitButton: { label: "Mulai", loadingText: "Berjalan..." },
    state: {
      none: "Belum ada proses",
      running: "Berjalan",
      done: "Selesai",
      stopped: "Dihentikan. Mulai lagi untuk melanjutkan.",
      costLimit: "Berhenti di batas biaya. Naikkan batasnya untuk melanjutkan.",
    },
    response: {
      state: "Selesai",
      filled: "Ditambahkan ke pencarian",
      counted: "Dihitung, tidak ada yang berubah",
      accounts: "Akun yang dibaca",
      accountsTotal: "Akun yang dibaca",
      chats: "Chat",
      uploads: "File yang diunggah",
      searches: "Pencarian web",
      gens: "Media yang dibuat",
      skills: "Skill",
      tasks: "Tugas",
      vectors: "Entri tanpa vektor",
      copiedText: "Entri dengan teks salinan",
      failed: "Gagal",
      costUsd: "Terpakai",
      estimatedUsd: "Perkiraan biaya",
      limitUsd: "Batas",
    },
    errors: {
      validation: {
        title: "Masukan tidak valid",
        description: "Permintaan tidak valid",
      },
      network: {
        title: "Luring",
        description: "Gagal menghubungi server",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk terlebih dahulu",
      },
      forbidden: {
        title: "Khusus admin",
        description: "Perlu akses admin",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Layanan embedding gagal",
      },
      unknown: {
        title: "Kesalahan",
        description: "Terjadi kesalahan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan atau buang perubahan terlebih dahulu",
      },
      conflict: {
        title: "Sedang berjalan",
        description: "Pengisian embedding sudah berjalan",
      },
    },
    success: { title: "Selesai", description: "Selesai" },
  },
};

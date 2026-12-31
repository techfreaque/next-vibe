import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  get: {
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Masuk untuk mengakses skill kustom",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses sumber daya ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil daftar skill",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan bertentangan dengan status saat ini",
      },
    },
  },
  title: "Ringkasan AI",
  description:
    "Lihat apa yang perlu Anda tangani, siapa yang memakai AI, dan berapa biayanya.",
  models: "Model yang bisa dipakai",
  providers: "Penyedia yang terhubung",
  skills: "Skill komunitas yang sudah terbit",
  conversations: "Percakapan baru",
  reported: "Skill yang dilaporkan",
  clear: "Belum ada skill yang dilaporkan.",
  unavailable: "Status moderasi tidak tersedia.",
  failed: "Gagal memuat aktivitas AI.",
  moderation: "Moderasi",
  reportedTotal: "Keahlian yang dilaporkan: {{count}}",
  reviewSkills: "Tinjau keahlian yang dilaporkan",
  reviewChats: "Buka moderasi chat",
  conversationActivity: "Aktivitas percakapan",
  needsYou: "Perlu ditangani",
  nothingToDo: "Semua berjalan. Tidak ada yang perlu dilakukan.",
  noProvider: "Belum ada penyedia AI yang terhubung",
  noProviderHint: "Hubungkan satu agar semua orang bisa mulai.",
  openProviders: "Buka penyedia",
  providerHint: {
    key: "Masukkan kunci baru.",
    balance: "Isi ulang saldo.",
    account: "Periksa saldo dan batas akun Anda di sana.",
  },
  failedAnswers: "Jawaban gagal",
  failedAccount:
    "Jawaban terhenti karena penyedia menolak akun Anda: {{count}}",
  failedError: "Jawaban yang berakhir dengan kesalahan: {{count}}",
  failedErrorHint:
    "Penyebabnya ada di log kesalahan. Jika terus terjadi, tawarkan model lain.",
  otherModels: "Model lain",
  openErrorLog: "Buka log kesalahan",
  failedRefused: "Permintaan yang ditolak aturan penyedia: {{count}}",
  failedRefusedHint: "Tawarkan model lain untuk permintaan ini.",
  openModels: "Buka model",
};

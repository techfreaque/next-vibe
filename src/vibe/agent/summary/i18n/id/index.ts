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
  title: "Aktivitas AI",
  description:
    "Lihat katalog model dan percakapan baru dalam tujuh hari terakhir.",
  models: "Model dalam katalog",
  providers: "Penyedia model",
  skills: "Skill komunitas yang sudah terbit",
  conversations: "Percakapan baru",
  reported: "Skill yang dilaporkan",
  attention: "Perlu ditinjau",
  clear: "Belum ada skill yang dilaporkan.",
  unavailable: "Status moderasi tidak tersedia.",
  recent: "Aktivitas terbaru",
  loading: "Memuat aktivitas AI…",
  failed: "Gagal memuat aktivitas AI.",
  moderation: "Moderasi",
  reportedTotal: "Keahlian yang dilaporkan: {{count}}",
  reviewSkills: "Tinjau keahlian yang dilaporkan",
  reviewChats: "Buka moderasi chat",
  conversationActivity: "Aktivitas percakapan",
  conversationPeriod:
    "{{from}} hingga {{to}}, dibandingkan dengan periode sebelumnya (UTC)",
  catalog: "Katalog saat ini",
  retry: "Coba lagi",
};

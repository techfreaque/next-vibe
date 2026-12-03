import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Hentikan semua kampanye",
  description: "Hentikan semua kampanye email yang aktif",
  post: {
    title: "Hentikan semua kampanye",
    titleShort: "Hentikan kampanye",
    description:
      "Hentikan segera semua kampanye email aktif dan batalkan pengiriman yang masih mengantre",
    fields: {
      confirm: {
        label: "Konfirmasi penghentian",
        description: "Centang untuk menghentikan semua kampanye",
      },
      reason: {
        label: "Alasan",
        description: "Alasan penghentian (opsional)",
      },
    },
    response: {
      halted: "Kampanye dihentikan",
      emailsCancelled: "Pengiriman email dibatalkan",
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghentikan kampanye",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Centang kotak konfirmasi",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Kampanye dihentikan",
      description: "Semua kampanye sudah dihentikan",
    },
  },
  widget: {
    title: "Penghentian darurat",
    description:
      "Gunakan saat terjadi kesalahan atau masalah mendesak untuk langsung menghentikan semua kampanye email aktif.",
    haltButton: "Hentikan semua kampanye",
    halting: "Menghentikan…",
    confirmTitle: "Hentikan semua kampanye?",
    confirmDescription:
      "Semua kampanye email aktif akan langsung dihentikan. Pengiriman yang masih mengantre akan dibatalkan. Tindakan ini tidak bisa diurungkan.",
    confirmButton: "Ya, hentikan semua",
    cancelButton: "Batal",
    done: "Dihentikan",
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  quotaAlertTitle: "Peringatan kuota gratis",
  action: "Periksa kuota",
  description:
    "Thea mengirim email ke tim operasional saat pengeluaran untuk layanan gratis mencapai 80% atau 100% dari batas harian.",
  alertsSent: "Peringatan terkirim",
  success: {
    title: "Pemeriksaan kuota selesai",
    description: "Kuota berhasil diperiksa.",
  },
  errors: {
    failed: {
      title: "Gagal memeriksa kuota",
      description: "Lihat log server untuk mengetahui penyebabnya.",
    },
  },
};

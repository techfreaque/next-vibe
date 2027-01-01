import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Buka periode berikutnya",
    titleShort: "Periode berikut",
    description:
      "Membuka periode akuntansi berikutnya sebelum yang berjalan berakhir, sehingga tidak ada pembukuan yang ditolak saat pergantian tahun.",
    tag: "Periode",
    submit: "Buka sekarang",
    fields: {
      dryRun: {
        label: "Uji coba",
        description: "Hanya tampilkan yang akan dibuka",
      },
    },
    response: {
      company: "Perusahaan",
      period: "Periode",
      startDate: "Dari",
      endDate: "Sampai",
      failedCount: "Perusahaan yang gagal",
      dryRun: "Uji coba",
      none: "Setiap perusahaan sudah punya periode berikutnya atau belum waktunya.",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk sebagai admin untuk menjalankannya",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Hanya admin yang bisa menjalankannya",
      },
      server: {
        title: "Kesalahan server",
        description: "Periode berikutnya tidak bisa dibuka",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan",
      },
    },
    success: {
      title: "Periode diperiksa",
      description: "Periode mendatang sudah terbuka",
    },
  },
  task: {
    name: "Buka periode akuntansi mendatang",
    description:
      "Setiap hari: membuka periode berikutnya sebelum yang berjalan berakhir",
  },
};

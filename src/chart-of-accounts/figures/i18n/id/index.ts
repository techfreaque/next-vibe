import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
  },
  get: {
    title: "Angka akuntansi",
    titleShort: "Angka",
    description:
      "Saldo kas dan bank, laba, dan keadaan pembukuan sebagai angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang datanya ingin ditampilkan di dasbor",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      cashBalance: {
        label: "Kas dan bank",
        description: "Saldo terbukukan semua rekening kas dan bank hari ini",
        lastPosted:
          "Jurnal kas atau bank terakhir dibukukan pada {{timestamp}}",
      },
      profit: {
        label: "Laba",
        description:
          "Pendapatan dikurangi biaya dari jurnal yang sudah dibukukan sampai hari ini",
      },
      income: {
        label: "Pendapatan",
        description: "Pendapatan yang dibukukan sampai hari ini",
      },
      costs: {
        label: "Biaya",
        description: "Biaya yang dibukukan sampai hari ini",
      },
      resultByMonth: {
        label: "Pendapatan dan biaya per bulan",
        description: "Pendapatan, biaya, dan laba yang dibukukan per bulan",
      },
      books: {
        label: "Keadaan pembukuan",
        description:
          "Periode yang terbuka hari ini dan jurnal yang belum dibukukan",
        currentPeriod: "Periode berjalan",
        noPeriod: "Belum ada periode terbuka",
        noPeriodHint: "Buka periode akuntansi sebelum membukukan jurnal.",
        reviewPeriods: "Tinjau dan tutup periode",
        drafts: "Draf jurnal",
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk terlebih dahulu",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke perusahaan ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat dasbor",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Data dasbor dimuat",
    },
  },
};

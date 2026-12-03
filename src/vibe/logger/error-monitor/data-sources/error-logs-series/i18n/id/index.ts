import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    metric: {
      occurrences: "Jumlah kejadian",
      distinct: "Jenis kesalahan yang tercatat",
      new: "Jenis kesalahan baru",
      openBacklog: "Antrean terbuka (belum terselesaikan)",
    },
    level: {
      all: "Kesalahan dan peringatan",
      error: "Hanya kesalahan",
      warn: "Hanya peringatan",
    },
  },
  post: {
    title: "Deret log kesalahan",
    titleShort: "Log kesalahan",
    description:
      "Volume log kesalahan dari waktu ke waktu. Jumlah kejadian dan jenis kesalahan diambil dari hitungan per hari (riwayat sejak 2026-11-22). Jenis baru dihitung saat pertama kali muncul. Jumlah antrean yang belum terselesaikan dicatat setiap kali graf dijalankan.",
    fields: {
      resolution: {
        label: "Resolusi",
        description:
          "Interval perhitungan (kejadian dan jenis kesalahan dihitung paling sering sekali sehari)",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang ditelusuri",
      },
      lookback: {
        label: "Data sebelum rentang",
        description: "Jumlah interval tambahan sebelum awal rentang",
      },
      metric: {
        label: "Metrik",
        description:
          "Yang dihitung: kejadian, jenis kesalahan yang tercatat, jenis baru, atau antrean yang belum terselesaikan",
      },
      level: {
        label: "Tingkat",
        description: "Kesalahan, peringatan, atau keduanya",
      },
      result: {
        label: "Jumlah log kesalahan",
        description: "Deret waktu keluaran",
      },
      meta: {
        label: "Metadata",
        description: "Metadata eksekusi node",
      },
    },
    success: {
      title: "Deret log kesalahan berhasil dihitung",
      description: "Deret log kesalahan tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: { title: "Kesalahan server", description: "Kueri gagal" },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};

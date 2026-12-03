import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Langganan aktif",
    titleShort: "Langganan aktif",
    description:
      "Jumlah langganan yang sudah dimulai dan masih berjalan di akhir setiap interval. Langganan yang menunggak tetap dihitung sampai berakhir. Sesi pembayaran yang belum selesai dan akun admin tidak dihitung.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Interval penghitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang akan diambil datanya",
      },
      lookback: {
        label: "Data historis",
        description: "Interval tambahan sebelum awal rentang",
      },
      result: {
        label: "Langganan aktif",
        description: "Deret waktu hasil",
      },
      meta: {
        label: "Metadata",
        description: "Metadata eksekusi node",
      },
    },
    success: {
      title: "Langganan aktif dihitung",
      description: "Deret waktu langganan aktif tersedia",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Kueri gagal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik",
      },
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

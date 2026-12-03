import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  enums: {
    outcome: {
      started: "Dimulai",
      paid: "Dibayar",
      abandoned: "Tidak selesai atau ditolak",
    },
  },
  post: {
    title: "Sesi pembayaran",
    titleShort: "Sesi pembayaran",
    description:
      "Jumlah sesi pembayaran yang dibuka untuk paket dan langganan baru, per interval dan hasilnya. Sesi dianggap tidak selesai jika kedaluwarsa setelah 24 jam atau pembayaran ditolak. Perpanjangan langganan dan akun admin tidak dihitung.",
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
        label: "Sesi pembayaran",
        description: "Deret waktu hasil",
      },
      meta: {
        label: "Metadata",
        description: "Metadata eksekusi node",
      },
      outcome: {
        label: "Hasil",
        description: "Dimulai (semua), dibayar, atau tidak selesai/ditolak",
      },
    },
    success: {
      title: "Sesi pembayaran dihitung",
      description: "Deret waktu sesi pembayaran tersedia",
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

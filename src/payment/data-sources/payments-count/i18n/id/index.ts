import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Pembayaran lunas",
    titleShort: "Pembayaran lunas",
    description:
      "Pembayaran yang terkumpul per interval: paket, langganan baru, dan perpanjangan. Mencakup pembayaran berhasil maupun yang kemudian dikembalikan, tidak termasuk akun admin.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu kueri",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang",
      },
      result: {
        label: "Pembayaran lunas",
        description: "Deret waktu keluaran",
      },
      meta: {
        label: "Meta",
        description: "Metadata eksekusi node",
      },
    },
    success: {
      title: "Pembayaran lunas dihitung",
      description: "Deret pembayaran lunas dikembalikan",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Diperlukan akses admin",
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
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};

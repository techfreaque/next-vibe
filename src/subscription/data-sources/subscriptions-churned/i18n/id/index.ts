import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Langganan berakhir",
    titleShort: "Berakhir",
    description:
      "Langganan yang berhenti per interval (akses berakhir). Checkout belum selesai dan akun admin tidak termasuk.",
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
        label: "Langganan berakhir",
        description: "Deret waktu keluaran",
      },
      meta: {
        label: "Meta",
        description: "Metadata eksekusi node",
      },
    },
    success: {
      title: "Langganan berakhir dihitung",
      description: "Deret langganan berakhir dikembalikan",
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

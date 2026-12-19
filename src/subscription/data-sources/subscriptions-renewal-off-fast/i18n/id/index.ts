import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  post: {
    title: "Perpanjangan dimatikan dalam 1 jam",
    titleShort: "Perpanjangan mati < 1 j",
    description:
      "Langganan baru yang pembelinya membatalkan atau mematikan perpanjangan dalam 1 jam setelah membeli, per hari pembelian. Bagi dengan langganan baru untuk mendapatkan porsinya. Hanya permintaan pelanggan; tanpa checkout tak selesai dan akun admin.",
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
        label: "Perpanjangan mati dlm 1 j",
        description: "Deret waktu keluaran",
      },
      meta: {
        label: "Meta",
        description: "Metadata eksekusi node",
      },
    },
    success: {
      title: "Pematian cepat dihitung",
      description: "Deret pematian cepat dikembalikan",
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

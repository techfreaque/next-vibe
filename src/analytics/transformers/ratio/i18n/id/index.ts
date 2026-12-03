import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  post: {
    title: "Rasio",
    titleShort: "Rasio",
    description:
      "Membagi deret A dengan deret B yang diselaraskan berdasarkan stempel waktu",
    fields: {
      a: { label: "Pembilang (A)", description: "Deret waktu yang dibagi" },
      b: { label: "Penyebut (B)", description: "Deret waktu pembagi" },
      resolution: {
        label: "Resolusi",
        description: "Kerangka waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang dihitung",
      },
      lookback: {
        label: "Lookback",
        description: "Bar tambahan sebelum awal rentang untuk pemanasan",
      },
      result: { label: "Rasio", description: "Deret waktu keluaran (A / B)" },
      meta: { label: "Meta", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Rasio dihitung",
      description: "Deret rasio dikembalikan",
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
        description: "Perhitungan rasio gagal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      conflict: { title: "Konflik", description: "Konflik" },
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

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    kind: {
      paid: "Berbayar (paket + langganan)",
      packs: "Paket berbayar",
      subscriptions: "Kredit langganan",
      gifted: "Hadiah (pemberian admin)",
    },
  },
  post: {
    titleShort: "Kredit masuk",
    title: "Kredit masuk (berbayar dan hadiah)",
    description:
      "Jumlah kredit yang masuk ke dompet per interval, dalam satuan kredit. Mencakup kredit dari pembelian paket dan langganan serta hadiah dari admin untuk penguji, kreator, atau sebagai bentuk apresiasi.",
    fields: {
      resolution: { label: "Resolusi", description: "Interval penghitungan" },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang akan diambil datanya",
      },
      lookback: {
        label: "Data historis",
        description: "Interval tambahan sebelum awal rentang",
      },
      kind: {
        label: "Jenis",
        description:
          "Pilih jenis kredit yang dihitung: paket berbayar dan langganan, paket saja, langganan saja, atau hadiah dari admin.",
      },
      result: {
        label: "Kredit masuk",
        description: "Deret waktu hasil",
      },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Pembelian kredit dihitung",
      description: "Deret waktu pembelian kredit tersedia",
    },
    errors: {
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      server: { title: "Kesalahan server", description: "Kueri gagal" },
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

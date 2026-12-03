import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { vibeSense: "vibe-sense" },
  enums: {
    source: {
      public: "Publik (tamu)",
      usersFree: "Kredit gratis pengguna",
      paid: "Berbayar",
      gifted: "Hadiah",
      internal: "Internal (admin)",
      unattributed: "Tanpa sumber (riwayat)",
    },
  },
  post: {
    titleShort: "Pemakaian per sumber",
    title: "Kredit terpakai per sumber",
    description:
      "Kredit terpakai menurut jenis pengguna dan asal kreditnya: publik (tamu), kredit gratis pengguna, berbayar, hadiah, internal, atau tanpa sumber. Keenam kategori mencakup seluruh pemakaian kredit.",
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
      source: {
        label: "Sumber",
        description:
          "Pilih kredit yang dihitung: publik (tamu), kredit gratis pengguna yang masuk, berbayar (langganan + paket), hadiah dari admin, internal (akun admin), atau riwayat tanpa sumber.",
      },
      result: { label: "Kredit terpakai", description: "Deret waktu hasil" },
      meta: { label: "Metadata", description: "Metadata eksekusi node" },
    },
    success: {
      title: "Kredit dihitung per sumber",
      description: "Deret waktu pemakaian kredit per sumber tersedia",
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

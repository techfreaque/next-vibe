import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Prospek",
  tag: "Penautan berdasarkan IP",
  task: {
    description:
      "Cari prospek anonim dengan alamat IP yang sama, lalu tautkan sebagai satu orang",
  },
  post: {
    title: "Penautan berdasarkan IP",
    titleShort: "Penautan IP",
    description: "Tautkan prospek anonim yang memakai alamat IP yang sama",
    container: {
      title: "Penautan berdasarkan IP",
      description:
        "Mencari lalu menautkan prospek anonim dengan IP yang sama dalam rentang waktu yang ditentukan",
    },
    fields: {
      dryRun: {
        label: "Simulasi",
        description: "Jalankan tanpa mengubah data",
      },
      windowDays: {
        label: "Rentang waktu (hari)",
        description:
          "Prospek hanya dicocokkan jika selisih tanggal pembuatannya dalam batas ini",
      },
    },
    response: {
      pairsFound: "Pasangan ditemukan",
      pairsLinked: "Pasangan ditautkan",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      server: {
        title: "Kesalahan server",
        description: "Penautan prospek berdasarkan IP gagal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
    },
    success: {
      title: "Penautan berdasarkan IP selesai",
      description: "Prospek dengan IP yang sama berhasil ditautkan",
    },
  },
};

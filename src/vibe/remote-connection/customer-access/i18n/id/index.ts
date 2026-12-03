import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  denied: {
    notPaid:
      "Untuk menghubungkan instans sendiri, beli paket kredit atau langganan apa saja.",
    noConnection:
      "Akun ini belum memiliki koneksi aktif. Hubungkan instans Anda, lalu coba lagi.",
    connectionLimit:
      "Batas {{max}} instans per akun sudah tercapai. Putuskan salah satu koneksi sebelum menambah instans lain.",
    rateLimited:
      "Terlalu banyak permintaan dari instans Anda. Coba lagi dalam {{seconds}} dtk.",
    invalidUrl:
      "URL instans hanya boleh memuat origin seperti https://my-box.example.com, tanpa path atau kueri.",
  },
};

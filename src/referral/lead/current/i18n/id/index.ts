import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ambil rujukan prospek ini",
  titleShort: "Rujukan prospek",
  description: "Menampilkan kode rujukan yang tertaut ke prospek ini jika ada",
  tag: "Rujukan",
  noReferral: "Prospek ini belum memiliki rujukan",
  response: {
    referralCode: "Kode rujukan",
    referralLabel: "Label rujukan",
    subscriptionBonusCredits: "Kredit bonus untuk langganan pertama Anda",
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Permintaan tidak valid",
    },
    unauthorized: {
      title: "Autentikasi diperlukan",
      description: "Autentikasi diperlukan",
    },
    forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: { title: "Konflik", description: "Konflik data" },
    serverError: {
      title: "Kesalahan server",
      description: "Kesalahan internal server",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kesalahan tak terduga",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  success: {
    title: "Kode rujukan ditemukan",
    description: "Kode rujukan prospek ini berhasil dimuat",
  },
};

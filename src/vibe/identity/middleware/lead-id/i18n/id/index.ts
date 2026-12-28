import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  toolsUnavailable: {
    title: "Alat admin sedang tidak tersedia",
    description: "Tunggu sebentar, lalu muat ulang halaman ini.",
    reload: "Muat ulang halaman",
  },
  pageRetry: {
    title: "Halaman ini butuh waktu lebih lama",
    description:
      "Halaman akan dimuat ulang sendiri. Anda tidak perlu melakukan apa pun.",
    reload: "Muat sekarang",
  },
  formNotSent: {
    title: "Formulir Anda belum terkirim",
    description:
      "Halaman belum selesai dimuat. Kembali ke halaman sebelumnya untuk melihat isian Anda, atau muat ulang halaman dan isi formulirnya lagi.",
    reload: "Muat ulang halaman",
  },
};

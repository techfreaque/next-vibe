import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Masuk: {{appName}}",
    description: "Masuk ke akun {{appName}} Anda",
    category: "Autentikasi",
    imageAlt: "Masuk",
    keywords: "masuk, login, akun, {{appName}}",
    ogTitle: "Masuk ke {{appName}}",
    ogDescription: "Akses akun {{appName}} Anda",
    twitterTitle: "Masuk ke {{appName}}",
    twitterDescription: "Akses akun dan percakapan Anda",
  },
  installer: {
    title: "Masuk ke salinan Anda",
    body: "Gunakan login admin yang Anda buat di installer. Email Anda sudah terisi.",
  },
  errors: {
    failedToLoadBrowserIdentity:
      "Gagal memuat identitas browser. Muat ulang halaman.",
  },
};

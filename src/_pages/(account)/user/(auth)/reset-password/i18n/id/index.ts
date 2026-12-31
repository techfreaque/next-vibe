import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    unknown: "Terjadi kesalahan yang tidak diketahui",
    title: "Kesalahan",
  },
  meta: {
    passwordReset: {
      title: "Atur ulang kata sandi: {{appName}}",
      description: "Atur ulang kata sandi akun {{appName}} Anda",
      category: "Autentikasi",
      imageAlt: "Atur ulang kata sandi",
      keywords: "atur ulang kata sandi, lupa kata sandi, {{appName}}",
    },
  },
  auth: {
    resetPassword: {
      errors: {
        loadingError: "Formulir atur ulang kata sandi gagal dimuat",
      },
    },
  },
};

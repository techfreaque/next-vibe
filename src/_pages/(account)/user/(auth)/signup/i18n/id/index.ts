import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  errors: {
    failedToLoadBrowserIdentity:
      "Gagal memuat identitas browser. Muat ulang halaman.",
  },
  meta: {
    title: "Daftar: {{appName}}",
    description:
      "Buat akun {{appName}} dan chat dengan model AI mainstream dan tanpa sensor. Kredit gratis sudah termasuk, langsung mulai di browser.",
    category: "Autentikasi",
    imageAlt: "Buat akun {{appName}}",
    keywords: "daftar, registrasi, buat akun, {{appName}}",
    ogTitle: "Daftar di {{appName}}",
    ogDescription:
      "Gabung di {{appName}} dan mulai chat dengan model AI mainstream dan tanpa sensor hari ini",
    twitterTitle: "Daftar di {{appName}}",
    twitterDescription: "Buat akun Anda dan mulai chat di {{appName}}",
  },
  post: {
    title: "Pendaftaran",
    description: "Endpoint pendaftaran",
    form: {
      title: "Konfigurasi pendaftaran",
      description: "Atur parameter pendaftaran",
    },
    response: {
      title: "Respons",
      description: "Data respons pendaftaran",
    },
    errors: {
      unauthorized: {
        title: "Tidak diizinkan",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Error validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Error server",
        description: "Terjadi error internal server",
      },
      unknown: {
        title: "Error tidak dikenal",
        description: "Terjadi error yang tidak dikenal",
      },
      network: {
        title: "Error jaringan",
        description: "Terjadi error jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses tidak diizinkan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil diselesaikan",
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  title: "Opsi masuk",
  titleShort: "Opsi masuk",
  description: "Pilihan konfigurasi untuk masuk",
  tag: "login-options",
  container: {
    title: "Konfigurasi masuk",
    description: "Atur cara pengguna masuk",
  },
  fields: {
    email: {
      label: "Alamat email",
      description: "Masukkan alamat email Anda",
      placeholder: "your@email.com",
    },
    allowPasswordAuth: {
      label: "Izinkan masuk dengan kata sandi",
      description: "Aktifkan autentikasi dengan kata sandi",
    },
    allowSocialAuth: {
      label: "Izinkan masuk lewat akun sosial",
      description: "Aktifkan autentikasi melalui penyedia akun sosial",
    },
    maxAttempts: {
      label: "Batas percobaan masuk",
      description: "Jumlah percobaan masuk yang diizinkan",
    },
    requireTwoFactor: {
      label: "Wajibkan autentikasi dua faktor",
      description: "Wajibkan 2FA saat pengguna masuk",
    },
    socialProviders: {
      label: "Penyedia akun sosial",
      description: "Penyedia akun sosial yang tersedia untuk masuk",
    },
    socialProvider: {
      title: "Penyedia akun sosial",
      description: "Konfigurasi penyedia akun sosial",
      enabled: {
        label: "Aktif",
        description: "Status aktivasi penyedia ini",
      },
      name: {
        label: "Nama penyedia",
        description: "Nama penyedia akun sosial",
      },
      providers: {
        label: "Pilihan penyedia",
        description: "Daftar penyedia akun sosial yang tersedia",
      },
    },
  },
  response: {
    title: "Respons opsi masuk",
    description: "Pilihan konfigurasi masuk yang tersedia",
    success: {
      badge: "Berhasil",
    },
    message: {
      content: "Pesan status",
    },
    forUser: {
      content: "Alamat email",
    },
    loginMethods: {
      title: "Metode masuk",
      description: "Metode autentikasi yang tersedia",
      password: {
        title: "Masuk dengan kata sandi",
        description: "Autentikasi standar dengan kata sandi",
        enabled: {
          badge: "Aktif",
        },
      },
      social: {
        title: "Masuk lewat akun sosial",
        description: "Pilihan autentikasi lewat akun media sosial",
        enabled: {
          badge: "Aktif",
        },
        providers: {
          item: {
            title: "Penyedia akun sosial",
            description: "Penyedia autentikasi lewat akun sosial",
          },
          name: {
            content: "Nama penyedia",
          },
          id: {
            content: "ID penyedia",
          },
          enabled: {
            badge: "Tersedia",
          },
          description: "Deskripsi penyedia",
        },
      },
    },
    security: {
      title: "Pengaturan keamanan",
      description: "Persyaratan keamanan untuk autentikasi",
      maxAttempts: {
        content: "Batas percobaan masuk",
      },
      requireTwoFactor: {
        badge: "Wajib 2FA",
      },
    },
    recommendations: {
      item: "Opsi masuk yang disarankan",
    },
  },
  errors: {
    validation: {
      title: "Validasi gagal",
      description: "Parameter permintaan tidak valid",
    },
    unauthorized: {
      title: "Perlu autentikasi",
      description: "Lakukan autentikasi terlebih dahulu",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak memiliki izin akses",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
    unsavedChanges: {
      title: "Perubahan belum tersimpan",
      description: "Perubahan tidak tersimpan",
    },
  },
  success: {
    title: "Berhasil",
    description: "Opsi masuk berhasil dimuat",
  },
  post: {
    title: "Opsi masuk",
    description: "Lihat opsi masuk yang tersedia",
    response: {
      title: "Respons opsi masuk",
      description: "Pilihan konfigurasi masuk yang tersedia",
    },
    errors: {
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Lakukan autentikasi terlebih dahulu",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
    },
    success: {
      description: "Opsi masuk berhasil dimuat",
    },
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  messages: {
    successMessage: "Opsi masuk berhasil dimuat",
    passwordAuthDescription: "Masuk dengan email dan kata sandi",
    socialAuthDescription: "Masuk lewat akun media sosial Anda",
    continueWithProvider: "Lanjutkan dengan {{provider}}",
    twoFactorRequired: "Untuk keamanan tambahan, 2FA wajib digunakan",
    standardSecurity: "Persyaratan keamanan standar",
    tryPasswordFirst: "Coba masuk dengan kata sandi dulu",
    useSocialLogin: "Masuk lewat akun sosial",
    socialLoginFaster: "Baru pertama kali masuk? Lewat akun sosial lebih cepat",
  },
};

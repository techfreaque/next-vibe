import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",
  title: "Selamat datang kembali",
  titleShort: "Masuk",
  description: "Akses model AI tanpa sensor dan riwayat obrolan Anda.",
  accountIntro: "Masuk dengan akun Anda.",
  tag: "Autentikasi",
  options: {
    category: "Pengguna",

    title: "Opsi masuk",
    description: "Opsi konfigurasi masuk",
    tag: "opsi-masuk",
    container: {
      title: "Konfigurasi masuk",
      description: "Atur pengaturan dan opsi masuk",
    },
    fields: {
      email: {
        label: "Alamat email",
        description: "Masukkan alamat email Anda",
        placeholder: "nama@email.com",
      },
      allowPasswordAuth: {
        label: "Izinkan autentikasi kata sandi",
        description: "Aktifkan autentikasi berbasis kata sandi",
      },
      allowSocialAuth: {
        label: "Izinkan masuk lewat akun sosial",
        description: "Aktifkan autentikasi lewat penyedia sosial",
      },
      maxAttempts: {
        label: "Batas percobaan masuk",
        description: "Jumlah maksimum percobaan masuk yang diizinkan",
      },
      requireTwoFactor: {
        label: "Wajibkan autentikasi dua faktor",
        description: "Wajibkan 2FA saat pengguna masuk",
      },
      socialProviders: {
        label: "Penyedia sosial",
        description: "Penyedia autentikasi sosial yang tersedia",
      },
      socialProvider: {
        title: "Penyedia sosial",
        description: "Konfigurasi penyedia autentikasi sosial",
        enabled: {
          label: "Aktif",
          description: "Apakah penyedia ini diaktifkan",
        },
        name: {
          label: "Nama penyedia",
          description: "Nama penyedia sosial",
        },
        providers: {
          label: "Opsi penyedia",
          description: "Opsi penyedia sosial yang tersedia",
        },
      },
    },
    response: {
      title: "Respons opsi masuk",
      description: "Opsi konfigurasi masuk yang tersedia",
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
          description: "Autentikasi standar memakai kata sandi",
          enabled: {
            badge: "Aktif",
          },
        },
        social: {
          title: "Masuk lewat akun sosial",
          description: "Opsi autentikasi media sosial",
          enabled: {
            badge: "Aktif",
          },
          providers: {
            item: {
              title: "Penyedia sosial",
              description: "Penyedia autentikasi sosial",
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
        description: "Persyaratan keamanan autentikasi",
        maxAttempts: {
          content: "Batas percobaan masuk",
        },
        requireTwoFactor: {
          badge: "2FA wajib",
        },
      },
      recommendations: {
        item: "Opsi masuk yang disarankan",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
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
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum tersimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Opsi masuk berhasil dimuat",
    },
    post: {
      title: "Opsi masuk",
      description: "Ambil opsi masuk yang tersedia",
      response: {
        title: "Respons opsi masuk",
        description: "Opsi konfigurasi masuk yang tersedia",
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Parameter permintaan tidak valid",
        },
        unauthorized: {
          title: "Belum masuk",
          description: "Autentikasi diperlukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Terjadi kesalahan server internal",
        },
        unknown: {
          title: "Kesalahan tidak diketahui",
          description: "Terjadi kesalahan tak terduga",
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
      passwordAuthDescription: "Masuk dengan email dan kata sandi Anda",
      socialAuthDescription:
        "Masuk lewat akun sosial belum tersedia. Gunakan email dan kata sandi.",
      continueWithProvider: "Lanjutkan dengan {{provider}}",
      twoFactorRequired: "Keamanan tambahan: 2FA wajib aktif",
      standardSecurity: "Persyaratan keamanan standar",
      tryPasswordFirst: "Coba masuk dengan kata sandi dulu",
      useSocialLogin: "Gunakan akun sosial",
      socialLoginFaster:
        "Masuk lewat akun sosial lebih cepat untuk pengguna baru",
    },
  },
  actions: {
    submit: "Masuk",
    submitting: "Sedang masuk...",
  },
  fields: {
    email: {
      label: "Email Anda",
      description: "Email yang Anda pakai saat mendaftar.",
      placeholder: "Masukkan email Anda",
      validation: {
        required: "Email wajib diisi",
        invalid: "Masukkan alamat email yang valid",
      },
    },
    password: {
      label: "Kata sandi Anda",
      description: "Masukkan kata sandi yang Anda buat saat mendaftar.",
      placeholder: "Masukkan kata sandi Anda",
      help: "Masukkan kata sandi akun Anda",
      validation: {
        required: "Kata sandi wajib diisi",
        minLength: "Kata sandi minimal 8 karakter",
      },
    },
    twoFactorCode: {
      label: "Kode autentikasi",
      description: "Gunakan kode dari aplikasi atau kode pemulihan.",
      placeholder: "Kode 6 digit",
    },
    rememberMe: {
      label: "Tetap masuk",
    },
  },
  emailCode: "Kode konfirmasi email",
  twoFactorStep: {
    title: "Verifikasi dua langkah",
    helper: "Masukkan kode 6 digit dari aplikasi autentikator Anda.",
    recoveryHelper:
      "Masukkan salah satu kode pemulihan Anda. Setiap kode hanya berlaku sekali.",
    codeLabel: "Kode autentikasi",
    recoveryLabel: "Kode pemulihan",
    recoveryPlaceholder: "XXXXX-XXXXX",
    useRecovery: "Gunakan kode pemulihan",
    useApp: "Gunakan aplikasi autentikator",
    verify: "Verifikasi",
    verifying: "Memverifikasi...",
    back: "Kembali",
  },
  groups: {
    credentials: {
      title: "Kredensial masuk",
      description: "Masukkan informasi akun Anda",
    },
    options: {
      title: "Opsi masuk",
      description: "Preferensi dan pengaturan masuk tambahan",
    },
    preferences: {
      title: "Preferensi masuk",
      description: "Opsi masuk tambahan",
    },
    advanced: {
      title: "Opsi lanjutan",
      description: "Pengaturan masuk lanjutan",
    },
  },
  footer: {
    forgotPassword: "Lupa kata sandi?",
    createAccount: "Belum punya akun? Buat akun",
  },
  response: {
    title: "Respons masuk",
    description: "Data hasil proses masuk",
    success: "Berhasil masuk",
    message: "Pesan status",
    user: {
      title: "Detail pengguna",
      description: "Informasi pengguna yang sedang masuk",
      id: "ID pengguna",
      email: "Alamat email",
      firstName: "Nama depan",
      lastName: "Nama belakang",
      privateName: "Nama pribadi",
      publicName: "Nama publik",
      imageUrl: "Foto profil",
    },
    sessionInfo: {
      title: "Informasi sesi",
      description: "Detail sesi pengguna",
      expiresAt: "Sesi berakhir pada",
      rememberMeActive: "Status tetap masuk",
      loginLocation: "Lokasi masuk",
    },
    nextSteps: {
      title: "Langkah berikutnya",
      item: "Langkah berikutnya",
    },
  },
  errors: {
    title: "Gagal masuk",
    account_suspended:
      "Akun ditangguhkan. Hubungi dukungan jika menurut Anda ini keliru.",
    account_locked:
      "Terlalu banyak percobaan gagal. Coba lagi dalam {{minutes}} menit atau atur ulang kata sandi Anda. Belum punya akun? Buat akun.",
    account_locked_wait:
      "Terlalu banyak percobaan gagal. Coba lagi dalam {{minutes}} menit. Belum punya akun? Buat akun.",
    accountLocked: "Akun terkunci",
    accountLockedDescription: "Akun Anda terkunci. Hubungi tim dukungan.",
    pendingEmail: "Konfirmasi email Anda sebelum masuk.",
    resendPending: "Kirim ulang email konfirmasi",
    invalid_credentials:
      "Email atau kata sandi salah. Belum punya akun? Buat akun dulu.",
    shippedPassword:
      "Kata sandi ini bawaan aplikasi dan diketahui semua orang. Buat kata sandi Anda sendiri di halaman penyiapan.",
    shippedPasswordReset:
      "Kata sandi ini bawaan aplikasi dan diketahui semua orang. Buat kata sandi Anda sendiri lewat tautan lupa kata sandi.",
    two_factor_required: "Autentikasi dua faktor diperlukan",
    invalid_two_factor_code: "Kode autentikasi tidak valid",
    auth_error: "Autentikasi gagal untuk {{email}}: {{error}}",
    user_not_found: "Pengguna tidak ditemukan untuk {{userId}}",
    session_creation_failed: "Gagal membuat sesi untuk {{userId}}: {{error}}",
    token_save_failed: "Gagal menyimpan token autentikasi",
    validation: {
      title: "Validasi gagal",
      description: "Periksa kembali input Anda",
    },
    unauthorized: {
      title: "Gagal masuk",
      description: "Kredensial tidak valid",
    },
    unknown: {
      title: "Gagal masuk",
      description: "Terjadi kesalahan saat masuk",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi gagal",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Masuk tidak diizinkan",
    },
    notFound: {
      title: "Pengguna tidak ditemukan",
      description: "Akun pengguna tidak ditemukan",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Perubahan belum tersimpan",
    },
    conflict: {
      title: "Konflik masuk",
      description: "Terdeteksi konflik saat masuk",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan server internal",
    },
  },
  success: {
    title: "Berhasil masuk",
    description: "Anda sudah masuk",
    message: "Selamat datang kembali! Anda berhasil masuk.",
  },
  token: {
    save: {
      failed: "Gagal menyimpan token autentikasi",
      success: "Token autentikasi berhasil disimpan",
    },
  },
  process: {
    failed: "Proses masuk gagal",
  },
  enums: {
    socialProviders: {
      google: "Google",
      github: "GitHub",
      facebook: "Facebook",
    },
  },
  dev: {
    quickLogin: "Masuk cepat dev",
  },
};

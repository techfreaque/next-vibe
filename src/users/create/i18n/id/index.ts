import { regionalCountryNames } from "next-vibe/core/i18n/core/regions";

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",
  tags: {
    create: "Buat",
    admin: "Admin",
  },
  post: {
    title: "Buat pengguna",
    titleShort: "Buat pengguna",
    description: "Buat akun pengguna baru",
    form: {
      title: "Formulir pembuatan pengguna",
      description: "Isi detail berikut untuk membuat pengguna baru",
    },
    email: {
      label: "Alamat email",
      description: "Alamat email pengguna untuk masuk dan komunikasi",
    },
    password: {
      label: "Kata sandi",
      description:
        "Minimal 8 karakter. Kosongkan, dan kami mengirim email berisi tautan untuk membuat kata sandi.",
    },
    privateName: {
      label: "Nama pribadi",
      description: "Nama lengkap resmi pengguna (hanya terlihat oleh admin)",
    },
    publicName: {
      label: "Nama publik",
      description: "Nama tampilan pengguna (terlihat oleh semua pengguna)",
    },
    firstName: {
      label: "Nama depan",
      description: "Nama depan pengguna",
    },
    lastName: {
      label: "Nama belakang",
      description: "Nama belakang pengguna",
    },
    company: {
      label: "Perusahaan",
      description: "Perusahaan atau organisasi pengguna",
    },
    phone: {
      label: "Nomor telepon",
      description: "Nomor telepon kontak pengguna",
    },
    preferredContactMethod: {
      label: "Metode kontak pilihan",
      description: "Cara kontak yang dipilih pengguna",
    },
    roles: {
      label: "Peran pengguna",
      placeholder: "Tetapkan peran",
      description: "Tetapkan peran untuk pengguna",
    },
    imageUrl: {
      label: "URL foto profil",
      description: "URL foto profil pengguna",
    },
    bio: {
      label: "Biografi",
      description: "Deskripsi singkat tentang pengguna",
    },
    website: {
      label: "Situs web",
      description: "Situs web pribadi atau perusahaan pengguna",
    },
    jobTitle: {
      label: "Jabatan",
      description: "Jabatan atau posisi pengguna",
    },
    emailVerified: {
      label: "Email terverifikasi",
      description: "Apakah email pengguna sudah terverifikasi",
    },
    isActive: {
      label: "Status aktif",
      description: "Apakah akun pengguna aktif",
    },
    leadId: {
      label: "ID prospek",
      description: "Pengenal prospek terkait",
    },
    country: {
      label: "Negara",
      placeholder: "Pilih negara",
      description: "Negara tempat tinggal pengguna",
    },
    language: {
      label: "Bahasa",
      placeholder: "Pilih bahasa",
      description: "Bahasa pilihan pengguna",
    },
    response: {
      title: "Pengguna dibuat",
      description: "Detail pengguna yang baru dibuat",
      id: {
        content: "ID pengguna",
      },
      leadId: {
        content: "ID prospek terkait",
      },
      country: {
        label: "Negara",
        description: "Negara tempat tinggal pengguna",
      },
      language: {
        label: "Bahasa",
        description: "Bahasa pilihan pengguna",
      },
      email: {
        content: "Alamat email",
      },
      privateName: {
        content: "Nama pribadi",
      },
      publicName: {
        content: "Nama publik",
      },
      firstName: {
        content: "Nama depan",
      },
      lastName: {
        content: "Nama belakang",
      },
      company: {
        content: "Perusahaan",
      },
      phone: {
        content: "Nomor telepon",
      },
      preferredContactMethod: {
        content: "Metode kontak pilihan",
      },
      imageUrl: {
        content: "Foto profil",
      },
      bio: {
        content: "Biografi",
      },
      website: {
        content: "Situs web",
      },
      jobTitle: {
        content: "Jabatan",
      },
      emailVerified: {
        content: "Email terverifikasi",
      },
      isActive: {
        content: "Status aktif",
      },
      stripeCustomerId: {
        content: "ID pelanggan Stripe",
      },
      userRoles: {
        content: "Peran pengguna",
        id: {
          content: "ID peran",
        },
        role: {
          content: "Peran",
        },
      },
      createdAt: {
        content: "Dibuat pada",
      },
      updatedAt: {
        content: "Diperbarui pada",
      },
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk membuat pengguna",
      },
      validation: {
        title: "Validasi gagal",
        description: "Periksa data formulir lalu coba lagi",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat pengguna karena kesalahan server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga saat membuat pengguna",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Koneksi jaringan gagal saat membuat pengguna",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membuat pengguna",
      },
      notFound: {
        title: "Sumber daya tidak ditemukan",
        description:
          "Sumber daya yang dibutuhkan untuk membuat pengguna tidak ditemukan",
      },
      conflict: {
        title: "Pengguna sudah ada",
        description: "Pengguna dengan email ini sudah terdaftar",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan belum disimpan yang akan hilang",
      },
      internal: {
        title: "Kesalahan internal: {{details}}",
        description: "Terjadi kesalahan internal saat membuat pengguna",
      },
    },
    sms: {
      errors: {
        welcome_failed: {
          title: "SMS sambutan gagal",
          description: "Gagal mengirim SMS sambutan ke pengguna",
        },
        verification_failed: {
          title: "SMS verifikasi gagal",
          description: "Gagal mengirim SMS verifikasi ke pengguna",
        },
      },
    },
    success: {
      title: "Pengguna berhasil dibuat",
      description: "Akun pengguna baru telah dibuat",
      message: {
        content: "Pengguna berhasil dibuat",
      },
      created: {
        content: "Dibuat",
      },
    },
  },
  widget: {
    headerCreated: "Pengguna dibuat",
    headerCreate: "Pengguna baru",
    headerSubtitle:
      "Tambahkan akun admin atau pelanggan. Akun bisa langsung dipakai untuk masuk.",
    activeBadge: "Aktif",
    verifiedBadge: "Terverifikasi",
    copiedTooltip: "Tersalin!",
    copyUserIdTooltip: "Salin ID pengguna",
    copyIdButton: "Salin ID",
    copiedButton: "Tersalin!",
    viewUserButton: "Lihat pengguna",
    fullProfileButton: "Profil lengkap",
    creditHistoryButton: "Riwayat kredit",
    createAnotherButton: "Buat pengguna lain",
    createdPrefix: "Dibuat",
    createButton: "Buat pengguna",
    sections: {
      signIn: "Masuk",
      profile: "Profil",
      access: "Akses",
    },
  },
  email: {
    users: {
      welcome: {
        greeting: "Selamat datang di platform kami, {{firstName}}!",
        preview: "Akun Anda sudah berhasil dibuat",
        subject: "Selamat datang di {{companyName}}, akun Anda sudah siap!",
        introduction:
          "Halo {{firstName}}, senang menyambut Anda di sini! Akun Anda sudah berhasil dibuat dan seluruh fitur kini bisa langsung Anda gunakan.",
        accountDetails: "Detail akun",
        email: "Email",
        name: "Nama",
        publicName: "Nama tampilan",
        company: "Perusahaan",
        phone: "Telepon",
        nextSteps: "Langkah berikutnya",
        loginButton: "Masuk ke akun Anda",
        support: "Ada pertanyaan? Tim dukungan kami siap membantu kapan saja.",
      },
      admin: {
        newUser: "Pengguna baru dibuat",
        preview: "Pengguna baru {{firstName}} {{lastName}} telah dibuat",
        subject: "Akun pengguna baru dibuat: {{firstName}} {{lastName}}",
        notification:
          "Akun pengguna baru telah dibuat di sistem. Berikut detailnya:",
        userDetails: "Detail pengguna",
        viewUser: "Lihat profil pengguna",
      },
      errors: {
        missing_data:
          "Data pengguna yang diperlukan untuk templat email tidak lengkap",
      },
      error: {
        general: {
          internal_server_error: "Terjadi kesalahan server internal",
        },
      },
      labels: {
        id: "ID:",
        email: "Email:",
        name: "Nama:",
        privateName: "Nama lengkap:",
        publicName: "Nama tampilan:",
        company: "Perusahaan:",
        created: "Dibuat:",
        leadId: "ID prospek:",
      },
    },
  },
  sms: {
    welcome: {
      message:
        "Selamat datang, {{firstName}}! Akun Anda berhasil dibuat. Kunjungi {{appUrl}}",
    },
    verification: {
      message:
        "{{firstName}}, kode verifikasi Anda: {{code}}. Masukkan kode dalam 10 menit.",
    },
    errors: {
      welcome_failed: {
        title: "SMS sambutan gagal",
        description: "Gagal mengirim SMS sambutan ke pengguna",
      },
      verification_failed: {
        title: "SMS verifikasi gagal",
        description: "Gagal mengirim SMS verifikasi ke pengguna",
      },
    },
  },
  countries: {
    ...regionalCountryNames("id"),
    global: "Global",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
    us: "Amerika Serikat",
  },
  languages: {
    it: "Italia",
    es: "Spanyol",
    sk: "Slovakia",
    hi: "Hindi",
    pt: "Portugis",
    id: "Bahasa Indonesia",
    en: "Inggris",
    de: "Jerman",
    pl: "Polandia",
    fr: "Prancis",
  },
  enums: {
    userRole: {
      public: "Publik",
      customer: "Pelanggan",
      partnerAdmin: "Admin mitra",
      partnerEmployee: "Staf mitra",
      admin: "Admin",
      cliOff: "CLI nonaktif",
      cliAuthBypass: "Lewati autentikasi CLI",
      aiToolOff: "Alat AI nonaktif",
      aiAsksFirst: "AI bertanya dulu",
      webOff: "Web nonaktif",
      mcpOff: "MCP nonaktif",
      mcpVisible: "MCP terlihat",
      productionOff: "Produksi nonaktif",
      skillOff: "Skill nonaktif",
    },
  },
  invite: {
    name: "Akun Anda sudah siap",
    subject: "Akun Anda di {{appName}}",
    preview: "Buat kata sandi lalu masuk",
    title: "Akun Anda sudah siap",
    greeting: "Halo {{name}},",
    body: "Admin sudah membuat akun untuk Anda di {{appName}}. Anda masuk dengan alamat email ini: {{email}}. Buat kata sandi dulu.",
    button: "Buat kata sandi",
    expiry:
      'Tautan ini berlaku {{hours}} jam. Setelah itu, buka {{loginUrl}} dan pilih "Lupa kata sandi?". Anda akan menerima tautan baru.',
  },
};

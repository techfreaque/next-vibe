import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",
  title: "Permintaan atur ulang kata sandi",
  description: "Minta tautan untuk mengatur ulang kata sandi",
  tag: "Atur ulang kata sandi",
  ui: {
    title: "Atur ulang kata sandi",
    subtitle:
      "Masukkan alamat email. Kami akan mengirim tautan untuk mengatur ulang kata sandi.",
    sendResetLink: "Kirim tautan atur ulang",
    alreadyHaveAccount: "Sudah punya akun? Masuk",
  },
  actions: {
    submitting: "Mengirim...",
  },
  email: {
    title: "Atur ulang kata sandi {{appName}}",
    subject: "Permintaan atur ulang kata sandi untuk {{appName}}",
    previewText:
      "Atur ulang kata sandi {{appName}}. Tautan berlaku selama {{hours}} jam.",
    greeting: "Halo {{name}},",
    requestInfo:
      "Ada permintaan untuk mengatur ulang kata sandi akun {{appName}} Anda. Jika Anda yang memintanya, klik tombol di bawah.",
    buttonText: "Atur ulang kata sandi saya",
    expirationInfo:
      "Tautan ini kedaluwarsa dalam {{hours}} jam. Jika Anda tidak meminta pengaturan ulang, abaikan email ini. Kata sandi Anda tetap sama.",
    signoff: "Tim {{appName}}",
    promoText: "{{modelCount}} model AI. Tanpa sensor. Tanpa ceramah.",
  },
  groups: {
    emailInput: {
      title: "Isian email",
      description:
        "Masukkan alamat email untuk menerima petunjuk pengaturan ulang",
    },
  },
  fields: {
    email: {
      label: "Alamat email",
      description: "Masukkan alamat email Anda",
      placeholder: "your@email.com",
      help: "Masukkan alamat email yang terhubung ke akun Anda",
      validation: {
        invalid: "Masukkan alamat email yang valid",
      },
    },
  },
  response: {
    title: "Respons permintaan atur ulang",
    description: "Respons atas permintaan atur ulang kata sandi",
    success: {
      message: "Tautan atur ulang kata sandi sudah dikirim",
    },
    deliveryInfo: {
      estimatedTime: "dalam 5 menit",
      expiresAt: "4 jam dari sekarang",
    },
    nextSteps: {
      checkEmail: "Periksa kotak masuk dan folder spam",
      clickLink: "Klik tautan atur ulang dalam email",
      createPassword: "Buat kata sandi baru yang aman",
    },
  },
  errors: {
    title: "Kesalahan",
    validation: {
      title: "Kesalahan validasi",
      description: "Isian tidak valid",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Permintaan tidak diizinkan",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Kesalahan internal server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak dikenal",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gangguan koneksi jaringan",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya tidak ditemukan",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Perubahan tidak tersimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik data",
    },
    no_email: "Tidak ada akun dengan alamat {{email}}",
    email_generation_failed:
      "Email atur ulang untuk {{email}} gagal dibuat: {{errorMessage}}",
  },
  success: {
    title: "Permintaan terkirim",
    description: "Permintaan atur ulang kata sandi sudah dikirim",
  },
  post: {
    title: "Permintaan",
    description: "Endpoint permintaan",
    form: {
      title: "Pengaturan permintaan",
      description: "Atur parameter permintaan",
    },
    response: {
      title: "Respons",
      description: "Data respons permintaan",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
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
      description: "Operasi selesai",
    },
  },
  emailTemplates: {
    request: {
      name: "Email permintaan atur ulang kata sandi",
      description:
        "Email berisi tautan untuk mengatur ulang kata sandi pengguna",
      category: "Autentikasi",
      preview: {
        publicName: {
          label: "Nama publik",
          description: "Nama tampilan publik pengguna",
        },
        userId: {
          label: "ID pengguna",
          description: "Pengenal unik pengguna",
        },
        passwordResetUrl: {
          label: "URL atur ulang kata sandi",
          description: "URL untuk mengatur ulang kata sandi",
        },
      },
    },
  },
};

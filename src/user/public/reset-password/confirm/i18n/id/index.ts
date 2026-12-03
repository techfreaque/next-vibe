import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  title: "Konfirmasi pengaturan ulang kata sandi",
  description: "Atur kata sandi baru untuk mengonfirmasi permintaan",
  tag: "Atur ulang kata sandi",
  email: {
    title: "Kata sandi berhasil diatur ulang",
    subject: "Kata sandi {{appName}} berhasil diatur ulang",
    previewText:
      "Kata sandi {{appName}} sudah diatur ulang. Masuk dan mulai chat dengan {{modelCount}} model AI.",
    greeting: "Halo {{name}},",
    successMessage:
      "Kata sandi sudah diatur ulang. Silakan masuk untuk melanjutkan.",
    loginButton: "Masuk ke {{appName}}",
    promoText: "{{modelCount}} model AI. Tanpa sensor. Tanpa ceramah.",
    securityWarning:
      "Merasa tidak mengatur ulang kata sandi? Segera hubungi tim dukungan. Akun Anda mungkin terancam.",
  },
  groups: {
    verification: {
      title: "Verifikasi",
      description: "Verifikasi permintaan pengaturan ulang kata sandi",
    },
    newPassword: {
      title: "Kata sandi baru",
      description: "Atur kata sandi baru",
    },
  },
  fields: {
    token: {
      label: "Token pengaturan ulang",
      description: "Token pengaturan ulang kata sandi dari email",
      placeholder: "Masukkan token pengaturan ulang",
      help: "Cek email, lalu masukkan token pengaturan ulang kata sandi di sini",
      validation: {
        required: "Token pengaturan ulang wajib diisi",
      },
    },
    email: {
      label: "Alamat email",
      description: "Alamat email Anda",
      placeholder: "Masukkan alamat email",
      validation: {
        invalid: "Masukkan alamat email yang valid",
      },
    },
    password: {
      label: "Kata sandi baru",
      description: "Kata sandi baru Anda",
      placeholder: "Masukkan kata sandi baru",
      help: "Gunakan minimal 8 karakter dengan kombinasi huruf, angka, dan simbol",
      validation: {
        minLength: "Kata sandi harus berisi minimal 8 karakter",
      },
    },
    confirmPassword: {
      label: "Konfirmasi kata sandi",
      description: "Konfirmasi kata sandi baru",
      placeholder: "Konfirmasi kata sandi baru",
      validation: {
        minLength: "Kata sandi harus berisi minimal 8 karakter",
      },
    },
  },
  validation: {
    passwords: {
      mismatch: "Kata sandi tidak cocok",
    },
  },
  response: {
    title: "Hasil pengaturan ulang kata sandi",
    description: "Respons konfirmasi pengaturan ulang kata sandi",
    message: {
      label: "Pesan",
      description: "Pesan respons",
    },
    securityTip:
      "Pertimbangkan mengaktifkan autentikasi dua faktor agar akun lebih aman",
    nextSteps: [
      "Masuk dengan kata sandi baru",
      "Perbarui kata sandi yang tersimpan di browser",
      "Pertimbangkan mengaktifkan 2FA agar akun lebih aman",
    ],
  },
  errors: {
    title: "Gagal mengatur ulang kata sandi",
    no_email: "Tidak ada akun dengan alamat email itu",
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa isian, lalu coba lagi",
      passwordsDoNotMatch: "Kata sandi tidak cocok",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Token pengaturan ulang tidak valid atau kedaluwarsa",
    },
    internal: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server",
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
      description: "Anda tidak punya izin untuk melakukan tindakan ini",
    },
    notFound: {
      title: "Tidak ditemukan",
      description:
        "Token pengaturan ulang tidak ditemukan atau sudah kedaluwarsa",
    },
    unsaved: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Terjadi konflik saat memproses permintaan Anda",
    },
  },
  success: {
    title: "Kata sandi berhasil diatur ulang",
    description: "Kata sandi Anda berhasil diatur ulang",
    message: "Kata sandi berhasil diatur ulang",
    password_reset: "Kata sandi Anda berhasil diatur ulang",
  },
  actions: {
    requestNewLink: "Minta tautan pengaturan ulang baru",
  },
  emailTemplates: {
    confirm: {
      name: "Email konfirmasi pengaturan ulang kata sandi",
      description:
        "Email untuk pengguna yang berhasil mengatur ulang kata sandinya",
      category: "Autentikasi",
      preview: {
        publicName: {
          label: "Nama publik",
          description: "Nama publik yang ditampilkan untuk pengguna",
        },
        userId: {
          label: "ID pengguna",
          description: "ID unik pengguna",
        },
      },
    },
  },
};

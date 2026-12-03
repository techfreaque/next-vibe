import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Profil pengguna",

  title: "Ubah kata sandi",
  titleShort: "Ubah kata sandi",
  description: "Konfirmasi kata sandi saat ini, lalu buat kata sandi baru.",
  tag: "password-change",
  debug: {
    updatingPassword: "Memperbarui kata sandi",
    errorUpdatingPassword: "Kesalahan saat memperbarui kata sandi",
    settingPassword: "Mengatur kata sandi",
    errorSettingPassword: "Kesalahan saat mengatur kata sandi",
  },
  groups: {
    currentCredentials: {
      title: "Kata sandi saat ini",
      description: "Verifikasi kata sandi saat ini untuk melanjutkan",
    },
    newCredentials: {
      title: "Kata sandi baru",
      description: "Pilih kata sandi baru yang kuat untuk akun Anda",
    },
  },
  currentPassword: {
    label: "Kata sandi saat ini",
    description: "Masukkan kata sandi saat ini",
    placeholder: "Kata sandi saat ini",
    help: "Masukkan kata sandi saat ini untuk memverifikasi identitas sebelum mengubahnya",
  },
  newPassword: {
    label: "Kata sandi baru",
    description: "Minimal 8 karakter.",
    placeholder: "Minimal 8 karakter",
    help: "Gunakan minimal 8 karakter dengan kombinasi huruf, angka, dan simbol",
  },
  confirmPassword: {
    label: "Ulangi kata sandi baru",
    description: "Konfirmasi kata sandi baru",
    placeholder: "Ketik lagi",
    help: "Ketik ulang kata sandi baru untuk memastikan tidak ada salah ketik",
  },
  twoFactorCode: {
    label: "Kode autentikasi dua faktor",
    description: "Masukkan kode autentikasi dua faktor jika fitur ini aktif",
    placeholder: "Masukkan kode 2FA",
  },
  response: {
    title: "Hasil perubahan kata sandi",
    description: "Respons untuk perubahan kata sandi",
    success: "Kata sandi diubah",
    message: "Pesan status",
    securityTip: "Tip keamanan",
    nextSteps: {
      item: "Langkah berikutnya",
    },
  },
  validation: {
    currentPassword: {
      minLength: "Kata sandi saat ini harus berisi minimal 8 karakter",
    },
    newPassword: {
      minLength: "Kata sandi baru harus berisi minimal 8 karakter",
    },
    confirmPassword: {
      minLength: "Konfirmasi kata sandi harus berisi minimal 8 karakter",
    },
    passwords: {
      mismatch: "Kata sandi tidak cocok",
    },
  },
  errors: {
    passwords_do_not_match: "Kata sandi tidak cocok",
    user_not_found: "Pengguna {{userId}} tidak ditemukan",
    incorrect_password: "Kata sandi salah",
    update_failed: "Gagal memperbarui kata sandi",
    token_creation_failed: "Gagal membuat token kata sandi",
    two_factor_code_required: "Kode autentikasi dua faktor diperlukan",
    invalid_two_factor_code: "Kode autentikasi dua faktor tidak valid",
    invalid_request: {
      title: "Permintaan tidak valid",
      description: "Permintaan perubahan kata sandi tidak valid",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa isian, lalu coba lagi",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Masuk untuk mengubah kata sandi",
    },
    server: {
      title: "Kesalahan server",
      description: "Kata sandi gagal diperbarui karena kesalahan server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Koneksi jaringan gagal",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak punya izin untuk melakukan tindakan ini",
    },
    notFound: {
      title: "Pengguna tidak ditemukan",
      description: "Akun pengguna tidak ditemukan",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan yang belum disimpan akan hilang",
    },
    conflict: {
      title: "Konflik data",
      description: "Terjadi konflik saat memperbarui kata sandi",
    },
  },
  success: {
    updated: "Kata sandi berhasil diperbarui",
    securityTip: "Aktifkan autentikasi dua faktor agar akun lebih aman",
    nextSteps: {
      logoutOther:
        "Semua sesi lain telah berakhir. Gunakan kata sandi baru saat masuk lagi.",
      enable2fa:
        "Pertimbangkan mengaktifkan autentikasi dua faktor agar akun lebih aman",
    },
    title: "Kata sandi diperbarui",
    description: "Kata sandi Anda berhasil diperbarui",
  },
  update: {
    success: {
      title: "Kata sandi diperbarui",
      description: "Kata sandi Anda berhasil diperbarui",
    },
    errors: {
      unknown: {
        title: "Kesalahan tidak dikenal",
        description:
          "Terjadi kesalahan tak terduga saat memperbarui kata sandi",
      },
    },
  },
  widget: {
    back: "Kembali",
    submit: "Perbarui kata sandi",
    submitting: "Memperbarui…",
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  submit: {
    tag: "lead-magnet-capture",
    title: "Daftar untuk mendapat akses",
    titleShort: "Daftar",
    description:
      "Isi data untuk bergabung ke daftar email kreator dan mendapat akses ke skill ini",
    groups: {
      main: {
        title: "Dapatkan akses",
        description: "Isi data di bawah ini",
      },
    },
    fields: {
      skillId: {
        label: "Skill",
        description: "Skill tempat Anda mendaftar",
      },
      firstName: {
        label: "Nama depan",
        description: "Nama depan Anda",
        placeholder: "Misalnya Alex",
      },
      email: {
        label: "Alamat email",
        description: "Alamat email Anda",
        placeholder: "you@example.com",
      },
    },
    response: {
      captured: "Sudah terdaftar",
      nextStep: "Langkah selanjutnya",
      signupUrl: "URL pendaftaran",
    },
    success: {
      title: "Pendaftaran berhasil!",
      description:
        "Periksa kotak masuk, lalu buat akun untuk mulai memakai skill ini",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Skill tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan belum disimpan",
      },
      internal: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
    },
  },
  form: {
    signUp: "Buat akun",
    headline: "Ikuti kabar terbaru",
    namePlaceholder: "Nama depan Anda",
    emailPlaceholder: "Email Anda",
    send: "Daftar",
    sending: "...",
    doneHeading: "Selesai.",
    doneSub: "Anda sudah masuk daftar email.",
    finePrint: "Tanpa spam. Berhenti berlangganan kapan saja.",
    error: "Terjadi kesalahan. Coba lagi.",
  },
};

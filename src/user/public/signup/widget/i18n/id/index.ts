import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  passwordStrength: {
    label: "Kekuatan kata sandi",
    weak: "Lemah",
    fair: "Cukup",
    good: "Baik",
    strong: "Kuat",
    requirement: {
      minLength: {
        icon: "✗",
        text: "Minimal 8 karakter",
      },
      uppercase: {
        icon: "✗",
        text: "Minimal satu huruf besar",
      },
      lowercase: {
        icon: "✗",
        text: "Minimal satu huruf kecil",
      },
      number: {
        icon: "✗",
        text: "Minimal satu angka",
      },
      special: {
        icon: "!",
        text: "Karakter khusus (opsional, memperkuat sandi)",
      },
    },
  },
  post: {
    title: "_components",
    description: "Endpoint _components",
    form: {
      title: "Konfigurasi _components",
      description: "Atur parameter _components",
    },
    response: {
      title: "Respons",
      description: "Data respons _components",
    },
    errors: {
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tidak dikenal",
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
      description: "Operasi berhasil diselesaikan",
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  pages: {
    error: {
      title: "Ada yang salah!",
      message: "Maaf, terjadi sesuatu yang tidak terduga.",
      errorId: "ID error: {{id}}",
      error_message: "Error: {{message}}",
      stackTrace: "Stack trace: {{stack}}",
      tryAgain: "Coba lagi",
      backToHome: "Kembali ke beranda",
    },
    frame: {
      endpointNotFound: 'Endpoint "{{endpointId}}" tidak ditemukan',
      endpointLoadFailed: "Gagal memuat endpoint",
    },
    notFound: {
      title: "Halaman tidak ditemukan",
      description: "Halaman yang Anda cari tidak ada atau sudah dipindahkan.",
      goBack: "Kembali",
      goHome: "Ke beranda",
    },
  },
  meta: {
    title: "404: Halaman tidak ditemukan",
    category: "Error",
    description: "Halaman yang Anda cari tidak ada",
    imageAlt: "404 Tidak ditemukan",
    keywords: "404, tidak ditemukan, error",
  },
  post: {
    title: "[...notFound]",
    description: "Endpoint [...notFound]",
    form: {
      title: "Konfigurasi [...notFound]",
      description: "Atur parameter [...notfound]",
    },
    response: {
      title: "Respons",
      description: "Data respons [...notFound]",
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

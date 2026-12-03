import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pengguna",

  widget: {
    intro:
      "Semua perangkat yang masuk ke akun Anda. Keluarkan perangkat yang tidak dikenali.",
    revokeFailed: "Gagal mengeluarkan perangkat itu. Coba lagi.",
    back: "Kembali",
    loading: "Memuat sesi…",
    empty: "Belum ada sesi aktif",
    emptyHint: "Sesi otomatis dibuat setiap kali Anda masuk",
    browserSession: "Sesi browser",
    revoke: "Keluarkan",
    revoking: "Mencabut…",
    currentSession: "Saat ini",
    created: "Dibuat",
    expires: "Kedaluwarsa",
    never: "Tidak pernah",
  },

  list: {
    title: "Perangkat yang masuk",
    titleShort: "Sesi saya",
    description: "Lihat semua sesi aktif di akun Anda",
    tag: "Sesi",
    response: {
      sessions: "Sesi",
    },
    success: {
      title: "Sesi dimuat",
      description: "Daftar sesi aktif Anda berhasil dimuat",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
        detail: "Gagal memuat sesi Anda: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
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
        description: "Data tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
  },
  create: {
    title: "Buat token sesi",
    titleShort: "Buat token",
    description: "Buat token sesi bernama untuk akses terprogram",
    tag: "Sesi",
    form: {
      name: "Nama token",
      namePlaceholder: "mis. Bot agen saya",
    },
    response: {
      token: "Token",
      id: "ID sesi",
      name: "Nama",
      message: "Salin token ini sekarang karena tidak akan ditampilkan lagi",
    },
    success: {
      title: "Sesi dibuat",
      description: "Token sesi Anda berhasil dibuat",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
        detail: "Gagal membuat token sesi: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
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
        description: "Data tidak ditemukan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
  },
  revoke: {
    title: "Cabut sesi",
    titleShort: "Cabut sesi",
    description: "Cabut token sesi berdasarkan ID",
    tag: "Sesi",
    response: {
      message: "Sesi dicabut",
    },
    success: {
      title: "Sesi dicabut",
      description: "Sesi berhasil dicabut",
    },
    errors: {
      unauthorized: {
        title: "Belum masuk",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
        detail: "Gagal mencabut sesi: {{error}}",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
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
        description: "Sesi tidak ditemukan",
        detail: "Tidak ada sesi dengan ID {{sessionId}} di akun Anda",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
  },
};

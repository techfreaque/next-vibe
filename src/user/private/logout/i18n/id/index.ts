import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Keluar dari akun",
  titleShort: "Keluar",
  description: "Keluarkan pengguna dan akhiri sesi aktifnya",
  category: "Pengelolaan pengguna",
  tag: "keluar",
  logoutButton: "Keluar",
  loggingOut: "Sedang keluar…",
  retry: {
    title: "Gagal keluar dari akun",
    description:
      "Anda masih masuk. Kami akan mencoba lagi begitu koneksi Anda kembali.",
    action: "Coba lagi",
  },
  response: {
    title: "Respons keluar",
    description: "Respons yang menandakan pengguna berhasil keluar",
    success: "Berhasil",
    message: "Pesan",
    sessionsCleaned: "Sesi yang dihapus",
    nextSteps: "Langkah berikutnya setelah keluar",
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Permintaan keluar berisi data yang tidak valid",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Anda harus masuk sebelum bisa keluar",
    },
    internal: {
      title: "Kesalahan internal pada server",
      description: "Terjadi kesalahan internal saat keluar",
      detail: "Gagal keluar: {{error}} (pengguna {{userId}})",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga saat keluar",
    },
    session_deletion_failed: {
      title: "Gagal menghapus sesi",
      description: "Sesi pengguna tidak bisa dihapus",
    },
    conflict: {
      title: "Konflik saat keluar",
      description: "Terjadi konflik saat keluar",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak berhak mengakhiri sesi ini",
    },
    network_error: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan saat keluar",
    },
    not_found: {
      title: "Tidak ditemukan",
      description: "Sesi tidak ditemukan",
    },
    server_error: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal pada server saat keluar",
    },
    unsaved_changes: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    invalid_user: {
      title: "Pengguna tidak valid",
      description: "Pengguna tidak valid atau tidak ditemukan",
    },
  },
  success: {
    title: "Berhasil keluar",
    description: "Anda sudah keluar dari akun",
    message: "Pengguna sudah keluar",
  },
};

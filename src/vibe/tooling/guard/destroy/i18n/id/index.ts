import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard sistem",

  title: "Hapus lingkungan Guard",
  titleShort: "Hapus lingkungan Guard",
  description: "Hapus lingkungan Guard dan bersihkan sumber dayanya",
  tag: "guard-management",
  container: {
    title: "Konfigurasi penghapusan Guard",
    description: "Atur parameter untuk menghapus lingkungan Guard",
  },
  fields: {
    projectPath: {
      title: "Path proyek",
      description: "Path ke direktori proyek",
      placeholder: "/home/user/projects/my-project",
    },
    guardId: {
      title: "ID Guard",
      description: "ID unik lingkungan Guard",
      placeholder: "guard_my_project_abc123",
    },
    force: {
      title: "Paksa hapus",
      description: "Tetap hapus meski Guard masih berjalan",
    },
    cleanupFiles: {
      title: "Bersihkan file",
      description: "Hapus semua file terkait Guard",
    },
    dryRun: {
      title: "Simulasi",
      description:
        "Lihat apa saja yang akan dihapus tanpa benar-benar menghapusnya",
    },
    success: {
      title: "Berhasil",
    },
    output: {
      title: "Keluaran",
    },
    destroyedGuards: {
      title: "Lingkungan Guard yang dihapus",
    },
    warnings: {
      title: "Peringatan",
    },
    totalDestroyed: {
      title: "Jumlah yang dihapus",
    },
    username: {
      title: "Nama pengguna",
    },
    wasRunning: {
      title: "Sebelumnya berjalan",
    },
    filesRemoved: {
      title: "File yang dihapus",
    },
    userRemoved: {
      title: "Pengguna dihapus",
    },
  },
  form: {
    title: "Konfigurasi penghapusan",
    description: "Atur parameter penghapusan",
  },
  response: {
    title: "Respons",
    description: "Data respons penghapusan",
  },
  errors: {
    unauthorized: {
      title: "Akses ditolak",
      description: "Perlu autentikasi",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan internal",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Terjadi kesalahan jaringan",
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
    destruction_failed: {
      title: "Gagal menghapus Guard ({{error}})",
      description: "Lingkungan Guard tidak dapat dihapus",
    },
    guard_not_found: {
      title: "Guard untuk proyek '{{project}}' tidak ditemukan",
      description: "Tidak ada lingkungan Guard untuk proyek ini",
    },
  },
  success: {
    title: "Berhasil",
    description: "Operasi berhasil",
  },
};

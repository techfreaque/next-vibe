import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Jalankan Guard",
  titleShort: "Jalankan Guard",
  description: "Jalankan lingkungan Guard untuk proyek VSCode",
  tag: "Jalankan",
  category: "Guard",
  container: {
    title: "Setelan peluncuran",
    description: "Atur parameter untuk menjalankan Guard",
  },
  fields: {
    projectPath: {
      title: "Lokasi proyek",
      description: "Lokasi proyek VSCode",
      placeholder: "/home/user/projects/my-project",
    },
    guardId: {
      title: "ID Guard",
      description: "ID unik lingkungan Guard",
      placeholder: "guard_my_project_abc123",
    },
    startAll: {
      title: "Jalankan semua Guard",
      description: "Jalankan semua lingkungan Guard yang tersedia",
    },
    totalStarted: {
      title: "Jumlah yang dijalankan",
    },
    output: {
      title: "Keluaran",
    },
    startedGuards: {
      columns: {
        username: "Nama pengguna",
        projectPath: "Lokasi proyek",
      },
    },
    summary: {
      title: "Ringkasan",
    },
    status: {
      title: "Status",
    },
    hasIssues: {
      title: "Ada masalah",
    },
  },
  errors: {
    unauthorized: {
      title: "Perlu autentikasi",
      description: "Autentikasi diperlukan",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan internal pada server",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Lingkungan Guard tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Lingkungan Guard sudah berjalan",
    },
    jailSetupFailed: "Gagal menyiapkan isolasi Guard: {{detail}}",
    vscodeSetupFailed: "Gagal menyiapkan integrasi VSCode: {{detail}}",
    startFailed:
      "Terjadi kesalahan internal saat menjalankan Guard: {{detail}}",
    guardIdLookupUnsupported:
      "Pencarian berdasarkan ID Guard belum tersedia. Gunakan lokasi proyek.",
    notAVscodeProject:
      "Guard memerlukan proyek VSCode. Direktori .vscode tidak ditemukan di {{projectPath}}.",
  },
  success: {
    title: "Berhasil",
    description: "Guard berhasil dijalankan",
  },
};

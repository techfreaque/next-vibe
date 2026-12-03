import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Guard sistem",

  title: "Hentikan Guard",
  titleShort: "Hentikan Guard",
  description: "Hentikan lingkungan Guard untuk proyek VSCode",
  tag: "guard",

  container: {
    title: "Setelan penghentian Guard",
    description: "Atur parameter untuk menghentikan lingkungan Guard",
  },

  fields: {
    projectPath: {
      title: "Lokasi proyek",
      description: "Lokasi direktori proyek",
      placeholder: "/path/to/your/project",
    },
    guardId: {
      title: "ID Guard",
      description: "ID Guard yang akan dihentikan",
      placeholder: "guard_project_abc123",
    },
    username: {
      title: "Nama pengguna",
    },
    wasRunning: {
      title: "Sebelumnya berjalan",
    },
    nowRunning: {
      title: "Masih berjalan",
    },
    pid: {
      title: "ID proses",
    },
    forceStopped: {
      title: "Dihentikan paksa",
    },
    stopAll: {
      title: "Hentikan semua Guard",
      description: "Hentikan semua lingkungan Guard yang sedang berjalan",
    },
    force: {
      title: "Paksa berhenti",
      description: "Paksa berhenti meski Guard tidak merespons",
    },
    success: {
      title: "Status keberhasilan",
    },
    output: {
      title: "Keluaran perintah",
    },
    stoppedGuards: {
      title: "Guard yang dihentikan",
    },
    totalStopped: {
      title: "Jumlah yang dihentikan",
    },
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    internal: {
      title: "Kesalahan internal",
      description: "Terjadi kesalahan internal pada server",
    },
    unauthorized: {
      title: "Perlu autentikasi",
      description: "Autentikasi diperlukan",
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
    missingTarget:
      "Kesalahan validasi: tentukan projectPath, guardId, atau stopAll.",
    stopFailed:
      "Terjadi kesalahan internal saat menghentikan Guard: {{detail}}",
  },

  success: {
    title: "Berhasil",
    description: "Guard berhasil dihentikan",
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    authType: {
      password: "Kata sandi",
      privateKey: "Kunci privat (PEM)",
      keyAgent: "SSH Agent",
      local: "Mesin lokal",
    },
  },

  get: {
    title: "Koneksi",
    titleShort: "Koneksi",
    description:
      "Semua mesin yang bisa Anda hubungkan, termasuk shell lokal, server SSH, dan instans jarak jauh",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat daftar koneksi",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: { title: "Perubahan belum disimpan" },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      timeout: {
        title: "Waktu habis",
        description: "Waktu tunggu permintaan habis",
      },
    },
    success: {
      title: "Daftar koneksi dimuat",
      description: "Semua koneksi mesin berhasil dimuat",
    },
    response: {
      connections: {
        title: "Koneksi",
      },
    },
  },
  widget: {
    title: "Koneksi",
    back: "Kembali",
    addSsh: "Tambah SSH",
    connectRemote: "Hubungkan instans jarak jauh",
    openTerminal: "Terminal",
    viewRemote: "Detail",
    defaultBadge: "Bawaan",
    localType: "Lokal",
    sshType: "SSH",
    remoteType: "Jarak jauh",
    healthHealthy: "Terhubung",
    healthWarning: "Lambat",
    healthCritical: "Tidak terjangkau",
    healthDisconnected: "Luring",
    noConnections: "Belum ada mesin yang disiapkan",
    noConnectionsHint:
      "Tambahkan koneksi SSH atau hubungkan instans jarak jauh untuk mulai.",
    emptyState:
      "Belum ada koneksi. Tambahkan koneksi untuk mengakses mesin jarak jauh.",
  },
};

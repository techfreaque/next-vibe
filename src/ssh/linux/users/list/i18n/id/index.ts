import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  errors: {
    localModeOnly: {
      title: "Khusus mode lokal",
    },
    connectionNotFound: "Koneksi tidak ditemukan",
    encryptionFailed: "Enkripsi gagal. JWT_SECRET_KEY mungkin tidak valid",
    connectTimeout: "Waktu tunggu koneksi habis",
    sshAuthFailed: "Autentikasi SSH gagal",
    sshConnectionFailed: "Koneksi SSH gagal",
    fingerprintMismatch:
      "Sidik jari host berubah. Ada kemungkinan serangan MITM. Gunakan acknowledgeNewFingerprint=true untuk melanjutkan.",
  },

  get: {
    title: "Daftar pengguna Linux",
    titleShort: "Pengguna Linux",
    description:
      "Tampilkan akun pengguna sistem operasi pada host (uid >= 1000)",
    fields: {
      connectionId: {
        label: "Koneksi",
        description: "Koneksi SSH yang dipakai (kosongkan untuk koneksi lokal)",
        placeholder: "uuid",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu LOCAL_MODE" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menampilkan daftar pengguna",
      },
      notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: { title: "Perubahan belum disimpan" },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      timeout: {
        title: "Waktu tunggu habis",
        description: "Waktu tunggu permintaan habis",
      },
    },
    response: {
      users: { title: "Pengguna" },
    },
    success: {
      title: "Daftar pengguna tersedia",
      description: "Daftar pengguna sistem operasi berhasil dimuat",
    },
  },
  widget: {
    title: "Pengguna Linux",
    createButton: "Buat pengguna",
    lockButton: "Kunci",
    unlockButton: "Buka kunci",
    deleteButton: "Hapus",
    usernameCol: "Nama pengguna",
    uidCol: "UID",
    homeDirCol: "Direktori home",
    shellCol: "Shell",
    groupsCol: "Grup",
    statusCol: "Status",
    locked: "Terkunci",
    active: "Aktif",
    localModeOnly: "Hanya tersedia dalam LOCAL_MODE",
    noUsers: "Pengguna tidak ditemukan",
    confirmDelete:
      "Hapus pengguna {username}? Tindakan ini tidak dapat diurungkan.",
  },
};

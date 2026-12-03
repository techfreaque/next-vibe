import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    authType: {
      password: "Kata sandi",
      privateKey: "Kunci privat (PEM)",
      keyAgent: "Agen SSH",
      local: "Mesin lokal",
    },
  },

  errors: {
    sshSecretKeyNotSet:
      "Variabel lingkungan JWT_SECRET_KEY belum diatur. Tambahkan nilai heksadesimal 32 byte untuk mengaktifkan mode SSH.",
    encryptionFailed: "Enkripsi gagal. JWT_SECRET_KEY mungkin tidak valid.",
    noRowReturned: "Operasi insert tidak mengembalikan baris",
  },

  post: {
    title: "Buat koneksi SSH",
    titleShort: "Buat koneksi",
    description:
      "Simpan koneksi SSH baru. Kredensial disimpan dengan enkripsi AES-256-GCM.",
    fields: {
      label: {
        label: "Label",
        description: "Nama yang mudah dikenali untuk koneksi ini",
        placeholder: "prod-web-01",
      },
      host: {
        label: "Nama host / IP",
        description: "Nama host atau alamat IP server SSH",
        placeholder: "192.168.1.1",
      },
      port: {
        label: "Port",
        description: "Port server SSH (bawaan: 22)",
        placeholder: "22",
      },
      username: {
        label: "Nama pengguna",
        description: "Nama pengguna SSH untuk autentikasi",
        placeholder: "deploy",
      },
      authType: {
        label: "Metode autentikasi",
        description:
          "Kata sandi: masuk dengan kata sandi. Kunci privat: gunakan file kunci PEM. Agen SSH: gunakan agen SSH sistem (SSH_AUTH_SOCK).",
      },
      secret: {
        label: "Kata sandi / Kunci privat",
        description:
          "Untuk autentikasi kata sandi, masukkan kata sandi. Untuk kunci privat, tempel kunci PEM lengkap (-----BEGIN ... KEY-----). Kosongkan jika memakai agen SSH.",
        placeholder: "",
      },
      passphrase: {
        label: "Frasa sandi kunci",
        description:
          "Jika kunci privat dilindungi frasa sandi, masukkan di sini. Kosongkan jika kunci tidak terenkripsi.",
        placeholder: "",
      },
      isDefault: {
        label: "Jadikan koneksi bawaan",
        description:
          "Gunakan koneksi ini untuk sesi AI, terminal, dan perintah exec jika tidak ada koneksi yang ditentukan.",
      },
      notes: {
        label: "Catatan",
        description: "Catatan internal tentang koneksi ini (opsional)",
        placeholder: "VPS di balik NAT, memerlukan jump host",
      },
    },
    response: {
      id: { title: "ID koneksi" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian formulir lalu coba lagi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu akses admin",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membuat koneksi",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menyimpan koneksi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Label sudah dipakai",
        description: "Sudah ada koneksi dengan label ini",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      timeout: {
        title: "Waktu habis",
        description: "Waktu tunggu permintaan habis",
      },
    },
    success: {
      title: "Koneksi disimpan",
      description: "Koneksi SSH berhasil disimpan",
    },
    submitButton: {
      text: "Simpan koneksi",
      loadingText: "Menyimpan...",
    },
  },
  widget: {
    title: "Koneksi SSH baru",
    createButton: "Simpan koneksi",
    creating: "Menyimpan...",
    testFirst: "Uji koneksi sebelum menyimpan",
  },
};

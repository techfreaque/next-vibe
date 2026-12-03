import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "SSH",

  enums: {
    clusterRole: {
      none: "Tidak ada",
      controlPlane: "Control Plane",
      worker: "Worker",
      storage: "Storage",
    },
    authType: {
      password: "Kata sandi",
      privateKey: "Kunci privat (PEM)",
      keyAgent: "SSH Agent",
      local: "Mesin lokal",
    },
  },

  errors: {
    connectionNotFound: "Koneksi tidak ditemukan",
    encryptionFailed: "Enkripsi gagal: JWT_SECRET_KEY mungkin tidak valid",
  },

  get: {
    title: "Koneksi SSH",
    titleShort: "Koneksi SSH",
    description: "Lihat detail koneksi SSH",
    fields: {
      id: { label: "ID koneksi", description: "Koneksi yang ingin dilihat" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Diperlukan akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat koneksi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
    },
    response: {
      label: { title: "Label" },
      host: { title: "Host" },
      port: { title: "Port" },
      username: { title: "Nama pengguna" },
      authType: { title: "Jenis autentikasi" },
      isDefault: { title: "Bawaan" },
      fingerprint: { title: "Fingerprint" },
      notes: { title: "Catatan" },
      createdAt: { title: "Dibuat pada" },
    },
    success: {
      title: "Koneksi dimuat",
      description: "Detail koneksi berhasil diambil",
    },
  },
  patch: {
    title: "Perbarui koneksi SSH",
    titleShort: "Perbarui koneksi",
    description: "Perbarui pengaturan koneksi SSH",
    fields: {
      id: {
        label: "ID koneksi",
        description: "Koneksi yang ingin diperbarui",
      },
      label: {
        label: "Label",
        description: "Nama tampilan untuk koneksi ini",
        placeholder: "prod-web-01",
      },
      host: {
        label: "Host",
        description: "Hostname atau alamat IP",
        placeholder: "1.2.3.4",
      },
      port: { label: "Port", description: "Port SSH", placeholder: "22" },
      username: {
        label: "Nama pengguna",
        description: "Pengguna login SSH",
        placeholder: "deploy",
      },
      authType: {
        label: "Jenis autentikasi",
        description: "Metode autentikasi",
      },
      secret: {
        label: "Kata sandi / kunci privat",
        description: "Biarkan kosong untuk tetap memakai kredensial saat ini",
      },
      passphrase: {
        label: "Frasa sandi kunci",
        description:
          "Biarkan kosong untuk tetap memakai frasa sandi saat ini atau menghapusnya",
      },
      isDefault: {
        label: "Jadikan bawaan",
        description: "Gunakan koneksi ini secara otomatis untuk sesi terminal",
      },
      clusterRole: {
        label: "Peran klaster",
        description:
          "Peran server ini di klaster k8s (control-plane, worker, storage, atau none)",
      },
      notes: {
        label: "Catatan",
        description: "Catatan opsional tentang koneksi ini",
      },
    },
    response: {
      updatedAt: { title: "Diperbarui pada" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Diperlukan akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui koneksi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
    },
    success: {
      title: "Koneksi diperbarui",
      description: "Koneksi berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus koneksi SSH",
    titleShort: "Hapus koneksi",
    description: "Hapus koneksi SSH",
    fields: {
      id: { label: "ID koneksi", description: "Koneksi yang ingin dihapus" },
    },
    response: {
      deleted: { title: "Dihapus" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Diperlukan akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus koneksi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Koneksi tidak ditemukan",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
    },
    success: {
      title: "Koneksi dihapus",
      description: "Koneksi berhasil dihapus",
    },
  },
  widget: {
    title: "Detail koneksi",
    host: "Host",
    user: "Pengguna",
    auth: "Autentikasi",
    notes: "Catatan",
    saveButton: "Simpan perubahan",
    deleteButton: "Hapus koneksi",
    testButton: "Uji koneksi",
    confirmDelete: "Hapus koneksi ini? Tindakan ini tidak bisa dibatalkan.",
    mountsSection: "Direktori terpasang",
    manageMounts: "Kelola mount",
  },
};

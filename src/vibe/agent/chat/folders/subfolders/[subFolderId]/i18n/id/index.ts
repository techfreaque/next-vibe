import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },

  get: {
    title: "Tampilkan folder",
    titleShort: "Subfolder",
    description: "Tampilkan folder berdasarkan ID",
    container: {
      title: "Folder",
      description: "Rincian folder",
    },
    id: {
      label: "ID folder",
      description: "Pengenal unik folder",
    },
    response: {
      folder: {
        id: { content: "ID" },
        name: { content: "Nama" },
        icon: { content: "Ikon" },
        color: { content: "Warna" },
        parentId: { content: "ID folder induk" },
        rootFolderId: { content: "Folder utama" },
        expanded: { content: "Terbuka" },
        sortOrder: { content: "Urutan tampil" },
        createdAt: { content: "Dibuat pada" },
        updatedAt: { content: "Diperbarui pada" },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat memuat folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik" },
    },
    success: { title: "Berhasil", description: "Folder berhasil dimuat" },
  },

  delete: {
    title: "Hapus folder",
    titleShort: "Hapus folder",
    description: "Hapus folder berdasarkan ID",
    container: {
      title: "Hapus folder",
      description: "Konfirmasi penghapusan folder",
    },
    id: {
      label: "ID folder",
      description: "Pengenal unik folder yang akan dihapus",
    },
    response: {
      id: { content: "ID" },
      name: { content: "Nama" },
      updatedAt: { content: "Waktu dihapus" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus folder",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus folder ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan saat menghapus folder",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke server",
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
        title: "Konflik",
        description: "Folder gagal dihapus. Mungkin masih ada isinya.",
      },
    },
    success: { title: "Berhasil", description: "Folder berhasil dihapus" },
    backButton: { label: "Kembali" },
    submitButton: { label: "Hapus folder", loadingText: "Menghapus..." },
  },

  errors: {
    not_implemented_on_native: "{{method}} belum tersedia di aplikasi native",
  },
};

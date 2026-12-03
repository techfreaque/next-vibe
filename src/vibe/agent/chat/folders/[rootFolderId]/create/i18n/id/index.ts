import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },
  title: "Buat folder",
  titleShort: "Folder baru",
  description: "Buat folder baru",
  config: {
    folders: {
      private: "Obrolan pribadi",
      shared: "Obrolan bersama",
      public: "Obrolan publik",
      incognito: "Obrolan penyamaran",
    },
  },
  sections: {
    folder: {
      title: "Detail folder",
      description: "Informasi dasar folder",
      rootFolderId: {
        label: "Folder utama",
        description: "Folder utama (private, shared, public, incognito)",
      },
      name: {
        label: "Nama folder",
        description: "Nama folder ini",
      },
      icon: {
        label: "Ikon",
        description: "Ikon folder (nama ikon lucide atau si)",
      },
      color: {
        label: "Warna",
        description: "Kode warna heksadesimal untuk membedakan folder",
      },
      parentId: {
        label: "Folder induk",
        description:
          "ID folder induk jika folder ini berada di dalam folder lain",
      },
    },
  },
  response: {
    title: "Folder yang dibuat",
    description: "Detail folder yang baru dibuat",
    folder: {
      title: "Folder",
      id: { content: "ID folder" },
      userId: { content: "ID pengguna" },
      rootFolderId: { content: "Folder utama" },
      name: { content: "Nama folder" },
      icon: { content: "Ikon" },
      color: { content: "Warna" },
      parentId: { content: "ID folder induk" },
      expanded: { content: "Status buka atau lipat" },
      sortOrder: { content: "Urutan tampilan" },
      createdAt: { content: "Waktu dibuat" },
      updatedAt: { content: "Waktu diperbarui" },
    },
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Data folder tidak valid",
    },
    unauthorized: {
      title: "Akses ditolak",
      description: "Masuk untuk membuat folder",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Anda tidak memiliki izin untuk membuat folder",
      incognitoNotAllowed: "Folder penyamaran tidak dapat dibuat di server",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya yang diminta tidak ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan saat membuat folder",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Tidak dapat terhubung ke server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Sudah ada folder dengan nama ini",
    },
  },
  backButton: {
    label: "Kembali",
  },
  submitButton: {
    label: "Buat folder",
    loadingText: "Sedang membuat...",
  },
  success: {
    title: "Berhasil",
    description: "Folder berhasil dibuat",
  },
};

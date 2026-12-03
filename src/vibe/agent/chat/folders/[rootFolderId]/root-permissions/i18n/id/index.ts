import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    folders: "Folder",
  },

  get: {
    title: "Lihat izin folder utama",
    titleShort: "Akses folder",
    description: "Tentukan izin yang berlaku untuk folder utama",
    container: {
      title: "Izin folder utama",
      description: "Lihat izin untuk folder utama",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "ID folder utama yang izinnya akan diperiksa",
      options: {
        private: "Pribadi",
        shared: "Bersama",
        public: "Publik",
        background: "Latar belakang",
        incognito: "Samaran",
        remote: "Jarak jauh",
      },
    },
    response: {
      canCreateThread: {
        content: "Bisa membuat percakapan",
      },
      canCreateFolder: {
        content: "Bisa membuat folder",
      },
    },
    success: {
      title: "Berhasil",
      description: "Izin folder utama sudah dimuat",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID folder utama tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memeriksa izin",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengakses sumber daya ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Folder utama tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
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
        description: "Terjadi konflik",
      },
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    messages: "Pesan",
  },
  config: {
    folders: {
      private: "Obrolan pribadi",
      shared: "Obrolan bersama",
      public: "Obrolan publik",
      incognito: "Obrolan penyamaran",
      background: "Utas latar belakang",
      remote: "Obrolan jarak jauh",
    },
  },
  post: {
    title: "Beri suara pada pesan",
    titleShort: "Beri suara",
    description: "Beri suara naik atau turun pada pesan",
    container: {
      title: "Suara",
      description: "Berikan suara untuk pesan ini",
    },
    form: {
      title: "Beri suara pada pesan",
      description: "Beri suara naik, beri suara turun, atau hapus suara",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas yang memuat pesan",
    },
    messageId: {
      label: "ID pesan",
      description: "ID pesan yang akan diberi suara",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas untuk perutean di klien",
    },
    vote: {
      label: "Suara",
      description: "Pilih suara naik, suara turun, atau hapus suara",
      placeholder: "Pilih jenis suara...",
      options: {
        upvote: "Suara naik",
        downvote: "Suara turun",
        remove: "Hapus suara",
      },
    },
    response: {
      title: "Hasil pemberian suara",
      description: "Jumlah suara terbaru",
      upvotes: {
        content: "Suara naik",
      },
      downvotes: {
        content: "Suara turun",
      },
      userVote: {
        content: "Suara Anda",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data suara tidak valid",
      },
      network: {
        title: "Penilaianmu belum tersimpan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Akses ditolak",
        description: "Masuk untuk memberi suara pada pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description:
          "Anda tidak memiliki izin untuk memberi suara pada pesan ini",
        incognitoNotAllowed: "Utas penyamaran tidak dapat diakses di server",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pesan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mencatat suara",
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
        description: "Terjadi konflik saat mencatat suara",
      },
    },
    success: {
      title: "Suara dicatat",
      description: "Suara Anda sudah dicatat",
    },
  },
};

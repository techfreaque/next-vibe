import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    messages: "Pesan",
  },
  threadVote: {
    cast: "Beri suara pada utas",
    read: "Lihat suara pada utas",
    up: "Beri suara positif pada utas",
    down: "Beri suara negatif pada utas",
    score: "Suara untuk utas",
    combinedScore: "Suara untuk utas + suara untuk pesan",
    signIn: "Masuk untuk memberi suara pada utas",
    notFound: "Utas tidak ditemukan",
  },
  post: {
    threadId: {
      label: "ID utas",
    },
    vote: {
      label: "Suara",
      description: "Pilih suara naik, suara turun, atau hapus suara",
      options: {
        upvote: "Suara naik",
        downvote: "Suara turun",
        remove: "Hapus suara",
      },
    },
    response: {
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
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Akses ditolak",
      },
      forbidden: {
        title: "Akses ditolak",
        incognitoNotAllowed: "Utas penyamaran tidak dapat diakses di server",
      },
      notFound: {
        title: "Tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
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

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "AI",
  tags: {
    files: "File",
  },
  post: {
    title: "Tautan file bertanda tangan",
    description:
      "Tautan berumur pendek ke file chat untuk pemutar media dan unduhan yang tidak bisa memakai login Anda.",
    container: {
      title: "Tautan file bertanda tangan",
      description:
        "Tautan berumur pendek ke file chat untuk pemutar media dan unduhan yang tidak bisa memakai login Anda.",
    },
    paths: {
      label: "Jalur file",
      description: "Jalur penyimpanan file chat yang tampil di halaman.",
    },
    response: {
      urls: "Tautan bertanda tangan",
    },
    success: {
      title: "Tautan siap",
      description: "Setiap tautan berlaku satu jam.",
    },
    errors: {
      validation: {
        title: "Permintaan tidak valid",
        description: "Kirim 1 sampai 50 jalur file.",
      },
      network: {
        title: "Koneksi terputus",
        description: "Periksa koneksi Anda lalu coba lagi.",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Muat ulang halaman lalu coba lagi.",
      },
      forbidden: {
        title: "Tidak ada akses",
        description: "Anda tidak bisa membuka file ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "File ini sudah tidak ada.",
      },
      server: {
        title: "Kesalahan server",
        description: "Tautan gagal dibuat. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi masalah. Coba lagi.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan Anda dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Muat ulang halaman lalu coba lagi.",
      },
    },
  },
};

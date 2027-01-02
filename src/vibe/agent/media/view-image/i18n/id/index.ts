import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  post: {
    title: "Lihat gambar",
    titleShort: "Lihat gambar",
    description: "Lihat lagi tangkapan layar atau gambar dari awal obrolan.",
    aiDescription:
      "Buka kembali gambar dari URL penyimpanannya. Gunakan untuk memeriksa tangkapan layar atau gambar dari giliran percakapan sebelumnya. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    dynamicTitle: "Lihat gambar di {{url}}",
    url: {
      label: "URL gambar",
      description: "URL penyimpanan gambar yang ingin dilihat",
      placeholder: "https://...",
    },
    response: {
      url: "URL gambar",
    },
    errors: {
      validation_failed: {
        title: "Kesalahan validasi",
        description: "URL yang dimasukkan tidak valid",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Gagal mengambil gambar",
      },
      unauthorized: {
        title: "Belum terautentikasi",
        description: "Anda tidak memiliki izin untuk melihat gambar ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ke gambar ini ditolak",
      },
      too_large: {
        title: "Gambar terlalu besar",
        description:
          "Gambar ini lebih besar dari {{limit}} MB, jadi tidak dimuat. Lampirkan filenya langsung ke chat atau pakai versi yang lebih kecil.",
      },
      not_found: {
        title: "Gambar tidak ditemukan",
        description: "Gambar tidak ditemukan di URL yang dimasukkan",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
      },
      unknown_error: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Gambar dimuat",
      description: "Gambar berhasil diambil",
    },
  },
  tags: {
    vision: "Gambar",
    ai: "AI",
  },
};

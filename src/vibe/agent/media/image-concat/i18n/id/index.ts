import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Gambar",
    concat: "Gabung",
    ai: "AI",
  },
  post: {
    title: "Gabungkan gambar",
    titleShort: "Gabungkan gambar",
    dynamicTitle: "Gabungkan {{count}} gambar",
    description:
      "Gabungkan beberapa gambar jadi satu: berdampingan, bertumpuk, atau dalam kisi. Gratis.",
    aiDescription:
      "Menggabungkan 2 sampai 12 gambar menjadi satu, sesuai urutan: berdampingan (layout horizontal, default), bertumpuk (vertical), atau dalam baris dan kolom (grid, columns opsional). Semua gambar disamakan dengan tinggi (horizontal, grid) atau lebar (vertical) gambar terkecil; tidak ada yang dipotong. Opsional: gap dalam piksel (0-400) dan background sebagai #rrggbb, #rrggbbaa, atau transparent (default #000000). format webp (default), jpeg atau png. Kirim imageUrls: nilai imageUrl persis dari gambar yang dibuat di sini atau diunggah pengguna ini (atau tautan https publik; file orang lain ditolak). Tanpa AI, gratis. Hasilnya bisa dipakai sebagai satu inputMediaUrl untuk generate_image. Mengembalikan imageUrl, width, height, dan imageCount. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    imageUrls: {
      label: "Gambar sesuai urutan",
      description:
        "Satu tautan gambar per baris, gambar pertama di kiri atau atas. Hanya gambar milikmu: file yang dibuat atau diunggah di chat atau studio. Tautan https publik juga bisa.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    layout: {
      label: "Tata letak",
      description:
        "Berdampingan, bertumpuk, atau grid. Semua gambar mendapat tinggi yang sama (bertumpuk: lebar yang sama).",
      options: {
        horizontal: "Berdampingan",
        vertical: "Bertumpuk",
        grid: "Grid",
      },
    },
    columns: {
      label: "Kolom grid",
      description:
        "Jumlah gambar per baris di grid. Kosong: sebisa mungkin persegi (4 gambar = 2 x 2).",
    },
    gap: {
      label: "Jarak (px)",
      description: "Jarak antar gambar, 0 sampai 400 piksel.",
    },
    background: {
      label: "Latar",
      description:
        "Gunakan #rgb, #rrggbb, #rrggbbaa, atau transparent untuk celah dan sel kisi yang kosong.",
      placeholder: "#000000",
    },
    format: {
      label: "Format file",
      description:
        "PNG menjaga setiap piksel. File WebP jauh lebih kecil. JPEG bisa dibuka di mana saja.",
      options: {
        png: "PNG",
        webp: "WebP",
        jpeg: "JPEG",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Gabungkan gambar",
      loadingText: "Menggabungkan...",
    },
    response: {
      imageUrl: "Gambar gabungan",
      width: "Lebar dalam piksel",
      height: "Tinggi dalam piksel",
      imageCount: "Gambar digabung",
    },
    errors: {
      validation_failed: {
        title: "Periksa gambarmu",
        description:
          "Masukkan 2 sampai 12 tautan gambar serta tata letak, jarak, dan latar yang valid.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menggabungkan gambar.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Gambar tidak ditemukan",
        description: "Salah satu gambar tidak ada atau bukan milikmu.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat menggabungkan gambar.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Gambar tidak bisa digabungkan.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahanmu dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      imageUnavailable:
        "Gambar {{position}} tidak bisa dibuka. Pakai imageUrl persis dari gambar yang kamu buat atau unggah di sini.",
      notAnImage:
        "Gambar {{position}} bukan PNG, JPEG, WebP, GIF, atau AVIF, atau lebih dari {{megapixels}} megapiksel.",
      fileTooLarge: "Gambar {{position}} lebih besar dari {{limit}} MB.",
      tooLarge:
        "Dengan jarak ini gambar gabungan jadi terlalu besar. Kecilkan jarak atau kurangi gambar.",
      combineFailed: "Gambar tidak bisa digabungkan. Coba lagi.",
      storeFailed: "Gambar gabungan tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Gambar digabung",
      description: "Gambar-gambarmu sekarang jadi satu file.",
    },
  },
  widget: {
    images: "{{count}} gambar",
    size: "{{width}} x {{height}} px",
    free: "Gratis",
    download: "Unduh",
    open: "Buka ukuran penuh",
    combining: "Menggabungkan gambarmu...",
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Gambar",
    crop: "Potong",
    ai: "AI",
  },
  post: {
    title: "Potong gambar",
    titleShort: "Potong gambar",
    dynamicTitle: "Potong ke {{ratio}}",
    description:
      "Memotong dan mengubah ukuran gambar tanpa AI. Gratis. Kirim inputMediaUrl: imageUrl persis dari gambar yang dibuat di sini atau diunggah pengguna ini (tautan luar ditolak). Langkah opsional, sesuai urutan: 1) potong area dengan x, y (sudut kiri atas, default 0), cropWidth, dan cropHeight dalam piksel asli. 2) aspectRatio sebagai L:T (mis. 9:16) dan/atau targetWidth/targetHeight (sampai 8192). fit menentukan cara bentuk baru dicapai: crop (default) memotong tepi secara rata dan menjaga bagian tengah, pad memuat seluruh gambar dan mengisi sisanya dengan background (#rrggbb, #rrggbbaa, atau transparent), stretch menarik lebar dan tinggi secara terpisah. Satu sisi target saja menjaga bentuk. format webp (default) atau png. Mengembalikan imageUrl, width, height, sourceWidth, dan sourceHeight. Salin path huruf demi huruf dari imageUrl atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    inputMediaUrl: {
      label: "Gambar",
      description:
        "Tautan ke salah satu gambarmu: dibuat atau diunggah di chat atau studio.",
      placeholder: "/api/en-GLOBAL/vibe/agent/chat/threads/files/...png",
    },
    x: {
      label: "Kiri (x)",
      description: "Piksel dari tepi kiri ke area potong. Default 0.",
    },
    y: {
      label: "Atas (y)",
      description: "Piksel dari tepi atas ke area potong. Default 0.",
    },
    cropWidth: {
      label: "Lebar area",
      description: "Lebar area potong dalam piksel gambar asli.",
    },
    cropHeight: {
      label: "Tinggi area",
      description: "Tinggi area potong dalam piksel gambar asli.",
    },
    aspectRatio: {
      label: "Rasio aspek",
      description: "Bentuk baru sebagai lebar:tinggi, misalnya 9:16 atau 4:5.",
      placeholder: "9:16",
    },
    fit: {
      label: "Penyesuaian",
      description:
        "Cara mencapai bentuk baru: potong tepi, tambah bingkai, atau tarik.",
      options: {
        crop: "Potong tepi (tengah tetap)",
        pad: "Tambah bingkai",
        stretch: "Tarik",
      },
    },
    targetWidth: {
      label: "Lebar akhir",
      description:
        "Lebar pas dalam piksel. Sendirian: tinggi mengikuti bentuk.",
    },
    targetHeight: {
      label: "Tinggi akhir",
      description:
        "Tinggi pas dalam piksel. Sendirian: lebar mengikuti bentuk.",
    },
    background: {
      label: "Warna bingkai",
      description:
        "Mengisi bingkai saat fit pad: #rrggbb, #rrggbbaa, atau transparent.",
      placeholder: "#000000",
    },
    format: {
      label: "Format file",
      description: "PNG menjaga setiap piksel. File WebP jauh lebih kecil.",
      options: {
        png: "PNG",
        webp: "WebP",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Potong gambar",
      loadingText: "Memotong...",
    },
    response: {
      imageUrl: "Gambar terpotong",
      width: "Lebar dalam piksel",
      height: "Tinggi dalam piksel",
      sourceWidth: "Lebar asli",
      sourceHeight: "Tinggi asli",
    },
    errors: {
      validation_failed: {
        title: "Periksa isianmu",
        description:
          "Tambahkan tautan gambar. Ukuran dalam piksel bulat, rasio ditulis seperti 9:16.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Server tidak bisa dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memotong gambar.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini.",
      },
      not_found: {
        title: "Gambar tidak ditemukan",
        description: "Gambar tidak ada atau bukan milikmu.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat memotong gambar.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Gambar tidak bisa dipotong.",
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
        "Gambar tidak bisa dibuka. Pakai imageUrl persis dari gambar yang kamu buat atau unggah di sini.",
      imageNotStoredHere:
        "Gambar tidak bisa dibuka: tidak ada file dengan ID itu di chat ini. Gambar Anda yang tersimpan di sini, dari yang terbaru:\n{{files}}\nSalin salah satu path ini persis.",
      notAnImage:
        "File ini bukan gambar PNG, JPEG, WebP, GIF, atau AVIF, atau lebih dari {{megapixels}} megapiksel.",
      fileTooLarge: "Gambar lebih besar dari {{limit}} MB.",
      badRatio:
        "{{ratio}} bukan rasio aspek. Tulis sebagai lebar:tinggi, misalnya 9:16.",
      boxIncomplete:
        "Area potong butuh cropWidth dan cropHeight (x dan y default 0).",
      boxOutside:
        "Area potong melewati tepi gambar. Gambar berukuran {{width}} x {{height}} piksel: x + cropWidth dan y + cropHeight harus tetap di dalam.",
      ratioConflict:
        "targetWidth dan targetHeight memberi bentuk berbeda dari aspectRatio. Kirim salah satunya atau nilai yang cocok.",
      tooLarge:
        "Hasilnya akan lebih dari {{limit}} piksel di satu sisi. Gambar berukuran {{width}} x {{height}} piksel.",
      cropFailed: "Gambar tidak bisa dipotong. Coba lagi.",
      storeFailed: "Gambar terpotong tidak bisa disimpan. Coba lagi.",
    },
    success: {
      title: "Gambar terpotong",
      description: "Gambar terpotongmu sudah siap.",
    },
  },
  widget: {
    size: "{{width}} x {{height}} px",
    from: "dari {{width}} x {{height}} px",
    free: "Gratis",
    download: "Unduh",
    open: "Buka ukuran penuh",
    cropping: "Memotong gambarmu...",
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Gambar",
    upscale: "Perbesar",
    ai: "AI",
  },
  post: {
    title: "Perbesar Gambar",
    titleShort: "Perbesar",
    dynamicTitle: "Perbesar {{scale}}x",
    dynamicTitleSize: "Perbesar ke {{width}} x {{height}}",
    description:
      "Memperbesar gambar 2x atau 4x dan mempertajam detail tanpa mengubah isinya, atau ke ukuran yang pas. Kirim inputMediaUrl (imageUrl dari generate_image, URL gambar HTTP(S) absolut, atau path storage atau unggahan Cortex) dan scale (2 atau 4, default 2). Untuk ukuran pas kirim targetWidth dan/atau targetHeight (sampai 8192): dipakai faktor terkecil yang mencapainya, lalu hasilnya diubah ke ukuran itu persis (bagian tengah tetap, kalau rasionya beda tepinya dipotong rata; satu sisi saja menjaga bentuk). Target yang tidak lebih besar dari gambar cukup diubah ukurannya: gratis. format webp (default), jpeg atau png. Langkah AI butuh minimal 256x256 piksel. Mengembalikan imageUrl, width, height, appliedScale, dan creditCost. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    form: {
      title: "Perbesar gambar",
      description: "Pilih gambar dan faktor perbesaran",
    },
    inputMediaUrl: {
      label: "URL gambar",
      description:
        "Gambar yang mau diperbesar: tautan ke file PNG, JPEG, atau WebP, atau salah satu gambar buatan Anda.",
      placeholder: "https://",
      previewFailed:
        "Pratinjau tidak dapat dimuat. Tempel tautan langsung ke file gambar (PNG, JPEG, atau WebP), bukan halaman web atau tautan berbagi.",
    },
    scale: {
      label: "Faktor perbesaran",
      description:
        "2x menggandakan lebar dan tinggi. 4x membuatnya empat kali lipat; gambar yang sangat besar dibatasi sekitar 16 megapiksel.",
      x2: "2x",
      x4: "4x",
    },
    targetWidth: {
      label: "Lebar pas",
      description: "Lebar akhir dalam piksel. Kosongkan untuk memakai faktor.",
    },
    targetHeight: {
      label: "Tinggi pas",
      description: "Tinggi akhir dalam piksel. Satu sisi saja menjaga bentuk.",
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
      label: "Perbesar gambar",
      loadingText: "Sedang diperbesar...",
    },
    response: {
      imageUrl: "Gambar yang diperbesar",
      creditCost: "Kredit terpakai",
      width: "Lebar dalam piksel",
      height: "Tinggi dalam piksel",
      appliedScale: "Faktor yang dipakai",
    },
    errors: {
      validation_failed: {
        title: "Periksa input Anda",
        description: "Tambahkan URL gambar dan pilih 2x atau 4x.",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Layanan perbesar gambar tidak dapat dihubungi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbesar gambar.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Anda tidak punya izin untuk memakai alat ini.",
      },
      not_found: {
        title: "Gambar tidak ditemukan",
        description: "Gambar tidak dapat ditemukan.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi masalah saat memperbesar gambar.",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Gambar tidak dapat diperbesar.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan Anda dulu.",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama.",
      },
      providerUnavailable:
        "Fitur perbesar gambar sedang tidak tersedia di server ini.",
      imageUnavailable:
        "Gambar tidak tersedia. Gambar sudah dihapus atau milik chat yang tidak bisa Anda buka. Pakai gambar dari chat ini atau unggah ulang.",
      imageUnreachable:
        "Gambar tidak bisa diunduh dari {{host}} (status {{status}}). Gunakan tautan langsung ke file gambarnya.",
      notAnImage: "File ini bukan gambar PNG, JPEG, atau WebP.",
      tooSmall:
        "Gambar berukuran {{width}}x{{height}} piksel. Untuk diperbesar, minimal 256x256.",
      tooLarge: "File gambar lebih besar dari {{limit}} MB.",
      upscaleFailed: "Gambar tidak dapat diperbesar: {{error}}",
      contentRejected: "Penyedia menolak gambar ini.",
      noImage: "Penyedia tidak mengembalikan gambar. Anda tidak dikenai biaya.",
      resizeFailed:
        "Ukuran gambar tidak bisa diubah. Kamu tidak dikenai biaya.",
    },
    success: {
      title: "Gambar diperbesar",
      description: "Gambar Anda kini lebih besar dan lebih tajam.",
    },
  },
  widget: {
    perImage: "{{amount}} kredit / gambar",
    size: "{{width}} x {{height}} px",
    download: "Unduh",
    creating: "Gambar Anda sedang diperbesar...",
    open: "Buka dalam ukuran penuh",
  },
};

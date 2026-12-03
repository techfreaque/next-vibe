import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    favorites: "Favorit",
  },
  voices: {
    MALE: "Suara pria",
    FEMALE: "Suara wanita",
  },

  post: {
    title: "Buat favorit",
    titleShort: "Tambahkan favorit",
    description: "Buat pengaturan skill favorit baru",
    container: {
      title: "Favorit baru",
      description: "Simpan pengaturan skill sebagai favorit",
    },
    backButton: {
      label: "Kembali ke favorit",
    },
    submitButton: {
      label: "Buat favorit",
      loadingText: "Sedang membuat...",
    },
    addModeButton: {
      label: "Tambahkan mode",
      loadingText: "Sedang menambahkan...",
    },
    useWithoutSavingButton: {
      label: "Gunakan tanpa menyimpan",
      loadingText: "Sedang menerapkan...",
    },
    skillId: {
      label: "Skill",
      description:
        'ID skill dalam format gabungan: "skillSlug" untuk varian bawaan atau "skillSlug__variantId" untuk varian tertentu, misalnya "thea__brilliant". Jalankan skills untuk melihat ID yang tersedia.',
    },
    customVariantName: {
      label: "Label",
      description:
        "Nama khusus untuk varian ini. Kosongkan untuk memakai nama bawaan skill.",
    },
    customIcon: {
      label: "Ikon kustom",
      description: "Ikon khusus untuk favorit ini (opsional)",
    },
    chatModel: {
      label: "Model obrolan",
      placeholder: "Ikuti skill",
    },
    voice: {
      label: "Suara",
      description:
        "Pilih suara TTS lain untuk favorit ini. Nilai null mengikuti pengaturan suara global karena model penghubung mengutamakan pengaturan pengguna.",
      placeholder: "Ikuti skill",
    },
    sttModel: {
      label: "Model transkripsi suara",
      description:
        "Pilih model STT lain jika membutuhkan transkripsi khusus. Nilai null mengikuti preferensi STT global (model penghubung).",
      placeholder: "Ikuti skill",
    },
    imageVisionModel: {
      label: "Model pemahaman gambar",
      description:
        "Pilih LLM lain untuk memahami gambar. Nilai null mengikuti preferensi global pengguna (model penghubung).",
      placeholder: "Ikuti skill",
    },
    videoVisionModel: {
      label: "Model pemahaman video",
      description:
        "Pilih LLM lain untuk memahami video. Nilai null mengikuti preferensi global pengguna (model penghubung).",
      placeholder: "Ikuti skill",
    },
    audioVisionModel: {
      label: "Model pemahaman audio",
      description:
        "Pilih LLM lain untuk memahami audio. Nilai null mengikuti preferensi global pengguna (model penghubung).",
      placeholder: "Ikuti skill",
    },
    imageGenModel: {
      label: "Model pembuat gambar",
      description:
        "Pilih pembuat gambar selain yang ditetapkan skill. Nilai null mengutamakan imageGenModelSelection milik skill untuk pembuatan media.",
      placeholder: "Ikuti skill",
    },
    musicGenModel: {
      label: "Model pembuat musik",
      description:
        "Pilih pembuat musik lain. Nilai null mengutamakan musicGenModelSelection milik skill untuk pembuatan media.",
      placeholder: "Ikuti skill",
    },
    videoGenModel: {
      label: "Model pembuat video",
      description:
        "Pilih pembuat video lain. Nilai null mengutamakan videoGenModelSelection milik skill untuk pembuatan media.",
      placeholder: "Ikuti skill",
    },
    mode: {
      label: "Mode pemilihan",
      description: "Cara memilih model",
    },
    modelSelection: {
      title: "Pemilihan model",
      label: "Pemilihan model",
      description:
        "Pilih model lain untuk slot ini. Gunakan filter atau pilih model tertentu. Kirim null untuk memakai model bawaan skill.",
    },
    selectionType: {
      label: "Cara memilih",
      characterBased: "Ikuti skill",
      manual: "Model tertentu",
      filters: "Kriteria filter",
    },
    intelligence: {
      label: "Tingkat kecerdasan",
      description: "Tingkat kecerdasan minimum yang dibutuhkan",
    },
    intelligenceRange: {
      label: "Rentang kecerdasan",
      description:
        "Tingkat kecerdasan atau kemampuan yang dibutuhkan dari model",
      minLabel: "Kecerdasan minimum",
      maxLabel: "Kecerdasan maksimum",
    },
    minIntelligence: {
      label: "Kecerdasan minimum",
      description:
        "Tingkat kecerdasan atau kemampuan minimum yang dibutuhkan dari model",
    },
    maxIntelligence: {
      label: "Kecerdasan maksimum",
      description: "Batas atas tingkat kecerdasan atau kemampuan model",
    },
    priceRange: {
      label: "Rentang harga",
      description: "Rentang biaya kredit per pesan",
      minLabel: "Harga minimum",
      maxLabel: "Harga maksimum",
    },
    minPrice: {
      label: "Harga minimum",
      description: "Biaya kredit minimum per pesan",
    },
    maxPrice: {
      label: "Harga maksimum",
      description: "Batas atas tingkat harga yang dipakai",
    },
    contentRange: {
      label: "Rentang moderasi konten",
      description: "Rentang tingkat moderasi konten",
      minLabel: "Moderasi minimum",
      maxLabel: "Moderasi maksimum",
    },
    minContent: {
      label: "Tingkat moderasi minimum",
      description: "Tingkat moderasi konten minimum untuk model",
    },
    maxContent: {
      label: "Tingkat moderasi maksimum",
      description: "Tingkat moderasi konten maksimum untuk model",
    },
    content: {
      label: "Tingkat moderasi",
      description: "Tingkat moderasi konten",
    },
    preferredStrengths: {
      label: "Keunggulan yang diutamakan",
      description: "Kemampuan dan keunggulan model yang diutamakan",
    },
    ignoredWeaknesses: {
      label: "Kelemahan yang diabaikan",
      description: "Kelemahan model yang boleh diabaikan atau diterima",
    },
    manualModelId: {
      label: "Model pilihan manual",
      description: "Model tertentu yang dipakai dalam mode manual",
    },
    icon: {
      label: "Ikon kustom",
      description: "Ganti ikon bawaan skill untuk slot favorit ini",
    },
    compactTrigger: {
      label: "Ambang pemadatan (token)",
      description:
        "Ganti jumlah token yang memicu pemadatan percakapan. Kirim null untuk mengikuti nilai bawaan skill atau pengaturan global.",
    },
    availableTools: {
      label: "Alat yang diizinkan",
      description:
        "Ganti daftar alat yang diizinkan untuk slot ini. Setiap entri perlu toolId (gunakan system_help_GET untuk melihat ID alat yang tersedia). Atur requiresConfirmation: true agar pengguna diminta mengonfirmasi sebelum alat dijalankan. Kirim null untuk mengikuti pengaturan skill atau pengaturan global.",
    },
    pinnedTools: {
      label: "Alat yang disematkan",
      description:
        "Ganti alat yang disematkan di bilah alat untuk slot ini. Kirim null untuk mengikuti pengaturan skill atau pengaturan global.",
    },
    response: {
      id: {
        content: "Favorit dibuat dengan ID: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa data yang dimasukkan, lalu coba lagi",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menambahkan favorit",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk membuat favorit",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Item yang ingin ditambahkan ke favorit tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menambahkan ke favorit",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Favorit ini sudah ada",
      },
    },
    success: {
      title: "Berhasil",
      description: "Favorit berhasil dibuat",
    },
    changeSkill: {
      label: "Ganti skill",
    },
    modifySkill: {
      label: "Ubah skill",
    },
    character: {
      name: "Nama",
      tagline: "Slogan",
      description: "Deskripsi",
    },
  },
};

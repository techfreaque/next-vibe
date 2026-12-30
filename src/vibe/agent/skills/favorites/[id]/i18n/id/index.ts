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

  get: {
    title: "Ambil favorit",
    titleShort: "Favorit",
    description: "Ambil konfigurasi favorit tertentu",
    container: {
      title: "Rincian favorit",
    },
    editButton: {
      label: "Edit favorit",
    },
    deleteButton: {
      label: "Hapus favorit",
    },
    viewSkillButton: {
      label: "Lihat keahlian",
    },
    signupPrompt: {
      title: "Sesuaikan karakter keahlian",
      description:
        "Ubah prompt sistem dan perilaku keahlian. Buat akun untuk mulai.",
      backButton: "Kembali",
      signupButton: "Buat akun",
      loginButton: "Masuk",
    },
    id: {
      label: "ID favorit",
    },
    response: {
      skillId: {
        content: "Keahlian: {{value}}",
      },
      customVariantName: {
        content: "Nama varian: {{value}}",
      },
      customIcon: {
        content: "Ikon khusus: {{value}}",
      },
      voice: {
        content: "Suara: {{value}}",
      },
      mode: {
        content: "Mode: {{value}}",
      },
      intelligence: {
        content: "Kecerdasan: {{value}}",
      },
      modelSelection: {
        title: "Pilihan model",
      },
      selectionType: {
        content: "Jenis pilihan: {{value}}",
      },
      minIntelligence: {
        content: "Kecerdasan minimum: {{value}}",
      },
      maxIntelligence: {
        content: "Kecerdasan maksimum: {{value}}",
      },
      minPrice: {
        content: "Harga minimum: {{value}}",
      },
      maxPrice: {
        content: "Harga maksimum: {{value}}",
      },
      minContent: {
        content: "Tingkat moderasi minimum: {{value}}",
      },
      maxContent: {
        content: "Tingkat moderasi maksimum: {{value}}",
      },
      content: {
        content: "Tingkat moderasi: {{value}}",
      },
      preferredStrengths: {
        content: "Kemampuan yang diutamakan: {{value}}",
      },
      ignoredWeaknesses: {
        content: "Kelemahan yang diabaikan: {{value}}",
      },
      manualModelId: {
        content: "Model pilihan manual: {{value}}",
      },
      position: {
        content: "Posisi: {{value}}",
      },
      color: {
        content: "Warna: {{value}}",
      },
      isActive: {
        content: "Aktif: {{value}}",
      },
      useCount: {
        content: "Jumlah pemakaian: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID favorit tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat favorit ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat favorit ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Favorit tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Gagal memuat favorit",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memproses permintaan Anda",
      },
    },
    success: {
      title: "Berhasil",
      description: "Favorit berhasil dimuat",
    },
  },
  patch: {
    title: "Perbarui favorit",
    titleShort: "Perbarui favorit",
    description: "Perbarui konfigurasi favorit yang ada",
    container: {
      title: "Edit pengaturan keahlian",
    },
    backButton: {
      label: "Kembali ke favorit",
    },
    deleteButton: {
      label: "Hapus favorit",
    },
    viewSkillButton: {
      label: "Lihat keahlian",
    },
    reportButton: {
      label: "Laporkan",
    },
    useThisSkillButton: {
      label: "Gunakan keahlian ini",
    },
    useThisModelButton: {
      label: "Gunakan model ini",
    },
    currentlyActiveButton: {
      label: "Sedang aktif",
    },
    signupPrompt: {
      title: "Sesuaikan karakter keahlian",
      description:
        "Ubah prompt sistem dan perilaku keahlian. Buat akun untuk mulai.",
      backButton: "Kembali",
      signupButton: "Buat akun",
      loginButton: "Masuk",
    },
    saveButton: {
      label: "Simpan",
      loadingText: "Menyimpan...",
    },
    saveAndUseButton: {
      label: "Simpan dan gunakan",
      loadingText: "Menyimpan dan mengaktifkan...",
      notSaved:
        "Belum tersimpan, jadi mode ini belum dipakai. Perubahan Anda masih ada di sini. Coba lagi.",
    },
    id: {
      label: "ID favorit",
    },
    skillId: {
      label: "Keahlian",
      description:
        'ID keahlian. Gunakan "skillSlug" untuk varian bawaan atau "skillSlug__variantId" untuk varian tertentu.',
    },
    customVariantName: {
      label: "Label",
      description:
        "Nama khusus varian ini. Kosongkan untuk memakai nama bawaan keahlian.",
    },
    chatModel: {
      label: "Model obrolan",
      placeholder: "Ikuti keahlian",
    },
    voice: {
      label: "Suara AI",
      description:
        "Tentukan suara TTS khusus untuk favorit ini. Gunakan null untuk mengikuti pengaturan suara global. Pada model penghubung, pengaturan pengguna didahulukan.",
      placeholder: "Ikuti keahlian",
    },
    sttModel: {
      label: "Model transkripsi suara",
      description:
        "Tentukan model STT khusus untuk favorit ini. Gunakan null untuk mengikuti pilihan STT global (model penghubung). Atur hanya jika ada kebutuhan transkripsi khusus.",
      placeholder: "Ikuti keahlian",
    },
    imageVisionModel: {
      label: "Model pemahaman gambar",
      description:
        "Tentukan LLM untuk memahami gambar pada favorit ini. Gunakan null untuk mengikuti pilihan global pengguna (model penghubung).",
      placeholder: "Ikuti keahlian",
    },
    videoVisionModel: {
      label: "Model pemahaman video",
      description:
        "Tentukan LLM untuk memahami video pada favorit ini. Gunakan null untuk mengikuti pilihan global pengguna (model penghubung).",
      placeholder: "Ikuti keahlian",
    },
    audioVisionModel: {
      label: "Model pemahaman audio",
      description:
        "Tentukan LLM untuk memahami audio pada favorit ini. Gunakan null untuk mengikuti pilihan global pengguna (model penghubung).",
      placeholder: "Ikuti keahlian",
    },
    imageGenModel: {
      label: "Model pembuat gambar",
      description:
        "Tentukan model pembuat gambar khusus untuk favorit ini. Gunakan null untuk mengikuti imageGenModelSelection pada keahlian. Pada pembuatan media, pengaturan keahlian didahulukan.",
      placeholder: "Ikuti keahlian",
    },
    musicGenModel: {
      label: "Model pembuat musik",
      description:
        "Tentukan model pembuat musik khusus untuk favorit ini. Gunakan null untuk mengikuti musicGenModelSelection pada keahlian. Pada pembuatan media, pengaturan keahlian didahulukan.",
      placeholder: "Ikuti keahlian",
    },
    videoGenModel: {
      label: "Model pembuat video",
      description:
        "Tentukan model pembuat video khusus untuk favorit ini. Gunakan null untuk mengikuti videoGenModelSelection pada keahlian. Pada pembuatan media, pengaturan keahlian didahulukan.",
      placeholder: "Ikuti keahlian",
    },
    mode: {
      label: "Mode pemilihan",
    },
    modelSelection: {
      title: "Pilihan model",
      label: "Pilihan model",
      description:
        "Atur model khusus untuk slot ini. Gunakan kriteria penyaringan atau pilih model tertentu. Gunakan null untuk memakai model bawaan keahlian.",
    },
    selectionType: {
      label: "Jenis pilihan",
      characterBased: "Ikuti keahlian",

      manual: "Model tertentu",
      filters: "Kriteria penyaringan",
    },
    intelligence: {
      label: "Tingkat kecerdasan",
    },
    minIntelligence: {
      label: "Kecerdasan minimum",
      description:
        "Tingkat kecerdasan atau kemampuan terendah yang harus dimiliki model",
    },
    maxIntelligence: {
      label: "Kecerdasan maksimum",
      description:
        "Tingkat kecerdasan atau kemampuan tertinggi yang diizinkan untuk model",
    },
    minPrice: {
      label: "Harga minimum",
      description: "Biaya kredit minimum per pesan",
    },
    maxPrice: {
      label: "Harga maksimum",
    },
    minContent: {
      label: "Tingkat moderasi minimum",
      description: "Tingkat moderasi konten terendah untuk model",
    },
    maxContent: {
      label: "Tingkat moderasi maksimum",
      description: "Tingkat moderasi konten tertinggi untuk model",
    },
    content: {
      label: "Tingkat moderasi",
    },
    preferredStrengths: {
      label: "Kemampuan yang diutamakan",
      description: "Kemampuan dan keunggulan model yang diutamakan",
    },
    ignoredWeaknesses: {
      label: "Kelemahan yang diabaikan",
      description: "Kelemahan model yang bisa diabaikan atau ditoleransi",
    },
    manualModelId: {
      label: "Model pilihan manual",
    },
    isActive: {
      label: "Aktif",
    },
    position: {
      label: "Posisi",
    },
    color: {
      label: "Warna",
      description: "Warna khusus untuk favorit ini",
    },
    customIcon: {
      label: "Ikon khusus",
      description: "Ikon khusus untuk favorit ini",
    },
    icon: {
      label: "Ikon khusus",
      description: "Ganti ikon bawaan keahlian untuk slot favorit ini",
    },
    availableTools: {
      label: "Alat yang diizinkan",
      description:
        "Atur alat yang diizinkan untuk slot ini. Setiap entri memerlukan toolId. Gunakan system_help_GET untuk melihat ID alat yang tersedia. Atur requiresConfirmation: true untuk meminta konfirmasi sebelum alat dijalankan. Gunakan null untuk mengikuti pengaturan keahlian atau global.",
    },
    pinnedTools: {
      label: "Alat yang disematkan",
      description:
        "Atur alat yang disematkan di bilah alat untuk slot ini. Gunakan null untuk mengikuti pengaturan keahlian atau global.",
    },
    deniedTools: {
      label: "Alat yang diblokir",
      description:
        "Blokir alat tertentu untuk slot ini, di luar daftar blokir keahlian. Alat ini tidak dapat dipanggil, apa pun pengaturan lainnya.",
      clearAll: "Kosongkan semua",
      noToolsFound: "Tidak ada alat yang ditemukan",
      blockedNote:
        "Alat yang diblokir tidak dapat dipanggil, apa pun pengaturan lainnya.",
      searchPlaceholder: "Cari alat...",
      blocked: "diblokir",
    },
    promptAppend: {
      label: "Instruksi tambahan",
      description:
        "Instruksi ini ditambahkan ke prompt sistem keahlian khusus untuk slot ini. Gunakan untuk menyesuaikan perilaku tanpa mengubah keahlian bersama. Untuk agen AI, isikan nama pengguna, bahasa pilihan, tingkat kemampuan teknis, dan konteks bidangnya. Contoh: 'Nama saya Max. Saya lebih suka TypeScript dan bun. Jawab dalam bahasa Inggris.'",
      placeholder:
        "Contoh: Nama saya Alex. Jawab dengan ringkas dalam bahasa Inggris.",
    },
    compactTrigger: {
      label: "Ambang peringkasan (token)",
      description:
        "Atur jumlah token yang memicu peringkasan percakapan untuk slot ini. Gunakan null untuk mengikuti pengaturan bawaan keahlian atau global.",
    },
    memoryEnabled: {
      label: "Memori",
      description:
        "AI memakai yang diketahuinya tentang Anda dari obrolan lain dan menyimpan hal baru.",
      offDescription:
        "Di sini AI tidak memakai atau menyimpan apa pun tentang Anda. Yang sudah tersimpan tetap ada.",
    },
    memoryLimit: {
      label: "Memori per jawaban (token)",
      description:
        "Berapa token catatan tersimpan yang masuk ke tiap jawaban. Model dan panjang percakapan bisa membatasinya. Null memakai bawaan 7500.",
    },
    changeSkill: {
      label: "Ganti keahlian",
    },
    modifySkill: {
      label: "Ubah keahlian",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbarui favorit ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui favorit ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Favorit tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Gagal memperbarui favorit",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memperbarui favorit",
      },
    },
    slotOverride: {
      label: "Pengaturan khusus slot ini",
    },
    globalDefault: {
      label: "Bawaan saya (cadangan)",
    },
    success: {
      title: "Berhasil",
      description: "Favorit berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus favorit",
    titleShort: "Hapus favorit",
    description: "Hapus konfigurasi favorit",
    container: {
      title: "Hapus favorit",
      description: "Hapus konfigurasi favorit ini secara permanen",
    },
    backButton: {
      label: "Batal",
    },
    actions: {
      delete: "Hapus favorit",
      deleting: "Menghapus favorit",
    },
    id: {
      label: "ID favorit",
      description: "Slug atau ID favorit yang mudah dibaca untuk dihapus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID favorit tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus favorit ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus favorit ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Favorit tidak ditemukan",
      },
      server: {
        title: "Gangguan server",
        description: "Gagal menghapus favorit",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan yang belum disimpan akan hilang",
      },
      conflict: {
        title: "Konflik",
        description: "Favorit tidak bisa dihapus karena konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Favorit berhasil dihapus",
    },
  },
};

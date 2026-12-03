import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  id: {
    category: "Chat",
    tags: {
      favorites: "Favorit",
    },
    voices: {
      MALE: "Suara pria",
      FEMALE: "Suara wanita",
    },

    get: {
      title: "Ambil favorit",
      description: "Ambil konfigurasi untuk satu favorit",
      container: {
        title: "Detail favorit",
      },
      editButton: {
        label: "Edit favorit",
      },
      deleteButton: {
        label: "Hapus favorit",
      },
      viewSkillButton: {
        label: "Lihat skill",
      },
      signupPrompt: {
        title: "Atur karakter skill",
        description:
          "Ubah prompt sistem dan perilaku skill. Buat akun untuk mulai.",
        backButton: "Kembali",
        signupButton: "Buat akun",
        loginButton: "Masuk",
      },
      id: {
        label: "ID favorit",
      },
      response: {
        skillId: {
          content: "Skill: {{value}}",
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
          title: "Pemilihan model",
        },
        selectionType: {
          content: "Cara memilih: {{value}}",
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
          content: "Keunggulan yang diutamakan: {{value}}",
        },
        ignoredWeaknesses: {
          content: "Kelemahan yang diabaikan: {{value}}",
        },
        manualModelId: {
          content: "Model pilihan: {{value}}",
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
          description: "Tidak dapat terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk melihat favorit ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk melihat favorit ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Favorit tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memuat favorit",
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
          description: "Terjadi konflik saat memproses permintaan Anda",
        },
      },
      success: {
        title: "Berhasil",
        description: "Favorit sudah dimuat",
      },
    },
    patch: {
      title: "Perbarui favorit",
      description: "Perbarui konfigurasi favorit yang sudah ada",
      container: {
        title: "Edit favorit",
      },
      backButton: {
        label: "Kembali ke favorit",
      },
      deleteButton: {
        label: "Hapus favorit",
      },
      viewSkillButton: {
        label: "Lihat skill",
      },
      useThisSkillButton: {
        label: "Gunakan skill ini",
      },
      useThisModelButton: {
        label: "Gunakan model ini",
      },
      currentlyActiveButton: {
        label: "Sedang aktif",
      },
      signupPrompt: {
        title: "Atur karakter skill",
        description:
          "Ubah prompt sistem dan perilaku skill. Buat akun untuk mulai.",
        backButton: "Kembali",
        signupButton: "Buat akun",
        loginButton: "Masuk",
      },
      saveButton: {
        label: "Simpan",
        loadingText: "Menyimpan…",
      },
      saveAndUseButton: {
        label: "Simpan dan gunakan",
        loadingText: "Menyimpan dan mengaktifkan…",
      },
      id: {
        label: "ID favorit",
      },
      skillId: {
        label: "Skill",
        description:
          'ID skill. Gunakan "skillSlug" untuk varian bawaan atau "skillSlug__variantId" untuk varian tertentu.',
      },
      customVariantName: {
        label: "Nama varian",
        description:
          "Nama khusus untuk varian ini. Kosongkan untuk memakai nama bawaan skill.",
      },
      chatModel: {
        label: "Model obrolan",
        placeholder: "Ikuti setelan skill",
      },
      voice: {
        label: "Suara AI",
        description:
          "Pilih suara TTS khusus untuk favorit ini. Dengan null, model perantara mengikuti setelan suara Anda.",
        placeholder: "Ikuti setelan skill",
      },
      sttModel: {
        label: "Model transkripsi ucapan",
        description:
          "Pilih model STT khusus untuk favorit ini jika perlu transkripsi tertentu. Dengan null, model perantara mengikuti setelan STT Anda.",
        placeholder: "Ikuti setelan skill",
      },
      imageVisionModel: {
        label: "Model pemahaman gambar",
        description:
          "Pilih LLM khusus untuk menganalisis gambar di favorit ini. Dengan null, model perantara mengikuti setelan Anda.",
        placeholder: "Ikuti setelan skill",
      },
      videoVisionModel: {
        label: "Model pemahaman video",
        description:
          "Pilih LLM khusus untuk menganalisis video di favorit ini. Dengan null, model perantara mengikuti setelan Anda.",
        placeholder: "Ikuti setelan skill",
      },
      audioVisionModel: {
        label: "Model pemahaman audio",
        description:
          "Pilih LLM khusus untuk menganalisis audio di favorit ini. Dengan null, model perantara mengikuti setelan Anda.",
        placeholder: "Ikuti setelan skill",
      },
      imageGenModel: {
        label: "Model pembuat gambar",
        description:
          "Pilih model pembuat gambar khusus untuk favorit ini. Dengan null, model mengikuti imageGenModelSelection pada skill.",
        placeholder: "Ikuti setelan skill",
      },
      musicGenModel: {
        label: "Model pembuat musik",
        description:
          "Pilih model pembuat musik khusus untuk favorit ini. Dengan null, model mengikuti musicGenModelSelection pada skill.",
        placeholder: "Ikuti setelan skill",
      },
      videoGenModel: {
        label: "Model pembuat video",
        description:
          "Pilih model pembuat video khusus untuk favorit ini. Dengan null, model mengikuti videoGenModelSelection pada skill.",
        placeholder: "Ikuti setelan skill",
      },
      mode: {
        label: "Mode pemilihan",
      },
      modelSelection: {
        title: "Pemilihan model",
        label: "Pemilihan model",
        description:
          "Atur model khusus untuk slot ini. Gunakan filter atau pilih model langsung. Gunakan null untuk mengikuti model bawaan skill.",
      },
      selectionType: {
        label: "Cara memilih",
        characterBased: "Ikuti skill",

        manual: "Model tertentu",
        filters: "Kriteria filter",
      },
      intelligence: {
        label: "Tingkat kecerdasan",
      },
      minIntelligence: {
        label: "Kecerdasan minimum",
        description: "Tingkat kemampuan minimum yang harus dimiliki model",
      },
      maxIntelligence: {
        label: "Kecerdasan maksimum",
        description: "Tingkat kemampuan tertinggi yang boleh dimiliki model",
      },
      minPrice: {
        label: "Harga minimum",
        description: "Biaya minimum dalam kredit per pesan",
      },
      maxPrice: {
        label: "Harga maksimum",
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
      },
      preferredStrengths: {
        label: "Keunggulan yang diutamakan",
        description: "Kemampuan dan keunggulan model yang ingin diprioritaskan",
      },
      ignoredWeaknesses: {
        label: "Kelemahan yang diabaikan",
        description: "Kelemahan model yang dapat ditoleransi",
      },
      manualModelId: {
        label: "Model pilihan",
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
        description: "Pilih ikon khusus untuk slot favorit ini",
      },
      availableTools: {
        label: "Alat yang diizinkan",
        description:
          "Tentukan alat yang boleh dipakai di slot ini. Tiap entri memerlukan toolId. Gunakan system_help_GET untuk melihat ID alat. Tetapkan requiresConfirmation: true untuk meminta konfirmasi sebelum alat dijalankan. Gunakan null untuk mengikuti setelan skill atau setelan umum.",
      },
      pinnedTools: {
        label: "Alat yang disematkan",
        description:
          "Pilih alat yang disematkan di bilah alat slot ini. Gunakan null untuk mengikuti setelan skill atau setelan umum.",
      },
      deniedTools: {
        label: "Alat yang diblokir",
        description:
          "Tambahkan alat ke daftar blokir skill untuk slot ini. Setelan lain tidak dapat mengaktifkan alat ini.",
        clearAll: "Kosongkan semua",
        noToolsFound: "Tidak ada alat yang ditemukan",
        blockedNote:
          "Setelan lain tidak dapat mengaktifkan alat yang diblokir.",
        searchPlaceholder: "Cari alat…",
        blocked: "diblokir",
      },
      promptAppend: {
        label: "Instruksi tambahan",
        description:
          "Tambahkan instruksi ke prompt sistem khusus untuk slot ini. Gunakan untuk menyesuaikan slot tanpa mengubah skill bersama. Agen AI: masukkan nama pengguna, bahasa pilihan, tingkat kemampuan teknis, dan konteks bidangnya. Contoh: 'Nama saya Max. Saya lebih suka TypeScript dan bun. Jawab dalam bahasa Inggris.'",
        placeholder:
          "Contoh: Nama saya Alex. Jawab singkat dalam bahasa Inggris.",
      },
      compactTrigger: {
        label: "Ambang peringkasan (token)",
        description:
          "Atur jumlah token yang memicu peringkasan obrolan di slot ini. Gunakan null untuk mengikuti setelan skill atau setelan umum.",
      },
      memoryLimit: {
        label: "Batas memori (token)",
        description:
          "Batasi jumlah token memori yang ditambahkan pada setiap giliran di slot ini. Gunakan null untuk mengikuti setelan skill atau setelan umum.",
      },
      changeSkill: {
        label: "Ganti skill",
      },
      modifySkill: {
        label: "Ubah skill",
      },
      response: {
        success: {
          content: "Diperbarui: {{value}}",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Periksa isian, lalu coba lagi",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk memperbarui favorit ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk memperbarui favorit ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Favorit tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal memperbarui favorit",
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
          description: "Terjadi konflik saat memperbarui favorit",
        },
      },
      slotOverride: {
        label: "Setelan khusus slot ini",
      },
      globalDefault: {
        label: "Setelan saya (cadangan)",
      },
      success: {
        title: "Berhasil",
        description: "Favorit sudah diperbarui",
      },
    },
    delete: {
      title: "Hapus favorit",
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
        description: "Slug atau ID singkat favorit yang akan dihapus",
      },
      response: {
        success: {
          content: "Dihapus: {{value}}",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "ID favorit tidak valid",
        },
        network: {
          title: "Gangguan jaringan",
          description: "Tidak dapat terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk menghapus favorit ini",
        },
        forbidden: {
          title: "Akses ditolak",
          description: "Anda tidak punya izin untuk menghapus favorit ini",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Favorit tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Gagal menghapus favorit",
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
          description: "Favorit gagal dihapus karena terjadi konflik",
        },
      },
      success: {
        title: "Berhasil",
        description: "Favorit sudah dihapus",
      },
    },
  },
  category: "Chat",
  tags: {
    favorites: "Favorit",
  },
  active: "Aktif",
  fallbacks: {
    unknownSkill: "Skill tak dikenal",
    unknownModel: "Model tak dikenal",
    unknown: "Tidak diketahui",
    unknownProvider: "tidak diketahui",
    noTagline: "",
    noDescription: "",
    zeroCredits: "0 kredit",
    noModelConfiguration: "Kesalahan: konfigurasi model belum ada",
    configurationMissing: "Konfigurasi tidak tersedia",
    noModel: "Belum ada model",
    dash: "–",
  },
  enums: {
    selectionType: {
      characterBased: "Ikuti skill",
      manual: "Model tertentu",
      filters: "Kriteria filter",
    },
    mode: {
      auto: "Otomatis",
      manual: "Manual",
    },
    intelligence: {
      any: "Bebas",
      quick: "Cepat",
      smart: "Cerdas",
      brilliant: "Sangat cerdas",
    },
    price: {
      any: "Bebas",
      cheap: "Murah",
      standard: "Standar",
      premium: "Premium",
    },
    content: {
      any: "Bebas",
      mainstream: "Arus utama",
      open: "Terbuka",
      uncensored: "Tanpa sensor",
    },
    variantsMode: {
      all: "Semua varian",
      some: "Beberapa varian",
    },
  },
  modelSelection: {
    sort: {
      intelligence: "Urutkan menurut tingkat kecerdasan",
      price: "Urutkan menurut harga",
      content: "Urutkan menurut kebijakan konten",
    },
    sortDirection: {
      asc: "Terendah ke tertinggi",
      desc: "Tertinggi ke terendah",
    },
    sortField: {
      intelligence: "Kecerdasan",
      price: "Harga",
      content: "Konten",
    },
  },
  get: {
    title: "Ambil daftar favorit",
    titleShort: "Favorit",
    description:
      "Ambil semua konfigurasi skill yang Anda simpan sebagai favorit",
    userId: {
      label: "ID pengguna",
      description:
        "Khusus admin. Ambil daftar favorit pengguna tertentu. Kosongkan untuk melihat favorit Anda sendiri.",
    },
    fields: {
      query: {
        label: "Cari",
        description: "Cari favorit berdasarkan nama, slogan, atau ID skill.",
      },
      page: {
        label: "Halaman",
        description:
          "Nomor halaman hasil. Untuk AI/MCP, bawaan 25 hasil per halaman.",
      },
      pageSize: {
        label: "Hasil per halaman",
        description:
          "Jumlah favorit per halaman (1–500). Untuk AI/MCP, bawaan 25. Pengguna langsung mendapat semua hasil.",
      },
    },
    actions: {
      menu: "Opsi",
      share: "Bagikan dan dapatkan imbalan",
      addAi: "Tambah AI",
      edit: "Edit",
      active: "Aktif",
      reorder: "Seret untuk mengatur urutan",
      moveUp: "Geser ke atas",
      moveDown: "Geser ke bawah",
      showMore: "{{count}} model lain",
      showLess: "Tampilkan lebih sedikit",
      settings: "Pengaturan chat",
    },
    addVariant: "Tambah model lain",
    viewSkill: "Detail",
    deleteVariant: "Hapus model ini?",
    deleteVariantAction: "Hapus",
    deleteGroup: {
      trigger: "Hapus skill",
      confirm: "Hapus skill ini beserta {{count}} modelnya?",
      cancel: "Batal",
      action: "Hapus",
    },
    emptyState: "Belum ada skill. Pilih satu untuk mulai mengobrol.",
    tabs: {
      myFavorites: "Skill saya",
      browseSkills: "Jelajahi skill",
    },
    sections: {
      companion: "Teman ngobrol",
      skills: "Daftar skill",
      model: "Model tanpa skill",
      background: "Agen latar belakang",
    },
    container: {
      title: "Skill Anda",
      description: "Kelola konfigurasi skill dan model favorit",
    },
    createButton: {
      label: "Temukan skill",
    },
    response: {
      favorite: {
        title: "Konfigurasi favorit",
        id: {
          content: "ID: {{value}}",
        },
        skillId: {
          content: "Skill: {{value}}",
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
          title: "Pemilihan model",
        },
        selectionType: {
          content: "Cara memilih: {{value}}",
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
          content: "Keunggulan yang diutamakan: {{value}}",
        },
        ignoredWeaknesses: {
          content: "Kelemahan yang diabaikan: {{value}}",
        },
        manualModelId: {
          content: "Model pilihan: {{value}}",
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
        separator: {
          content: "•",
        },
      },
      hasCompanion: {
        content: "Punya teman ngobrol: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat daftar favorit",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk mengakses sumber daya ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Belum ada favorit",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat daftar favorit",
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
        description: "Terjadi konflik saat memproses permintaan Anda",
      },
    },
    success: {
      title: "Berhasil",
      description: "Daftar favorit sudah dimuat",
    },
  },
  post: {
    title: "Buat favorit",
    description: "Buat konfigurasi skill favorit yang baru",
    container: {
      title: "Favorit baru",
      description: "Simpan konfigurasi skill sebagai favorit",
    },
    backButton: {
      label: "Batal",
    },
    useWithoutSavingButton: {
      label: "Gunakan tanpa menyimpan",
      loadingText: "Menerapkan…",
    },
    submitButton: {
      label: "Tambahkan ke favorit",
      loadingText: "Menambahkan…",
    },
    skillId: {
      label: "Skill",
      description: "Pilih skill untuk favorit ini",
    },
    customVariantName: {
      label: "Nama varian",
      description:
        "Nama khusus untuk varian ini. Kosongkan untuk memakai nama bawaan skill.",
    },
    customIcon: {
      label: "Ikon khusus",
      description: "Ikon khusus untuk favorit ini, jika diperlukan",
    },
    voice: {
      label: "Suara",
      description: "Pilihan suara untuk membacakan teks",
    },
    mode: {
      label: "Mode pemilihan",
      description: "Cara memilih model",
    },
    modelSelection: {
      title: "Pemilihan model",
      description:
        "Pilih sendiri model AI atau biarkan sistem memilih sesuai filter.",
    },
    selectionType: {
      label: "Cara memilih",
      manual: "Model tertentu",
      filters: "Kriteria filter",
    },
    intelligence: {
      label: "Tingkat kecerdasan",
      description: "Tingkat kecerdasan minimum yang dibutuhkan",
    },
    intelligenceRange: {
      label: "Rentang kecerdasan",
      description: "Rentang kemampuan model yang dibutuhkan",
      minLabel: "Kecerdasan min.",
      maxLabel: "Kecerdasan maks.",
    },
    minIntelligence: {
      label: "Kecerdasan minimum",
      description: "Tingkat kemampuan minimum yang harus dimiliki model",
    },
    maxIntelligence: {
      label: "Kecerdasan maksimum",
      description: "Tingkat kemampuan tertinggi yang boleh dimiliki model",
    },
    priceRange: {
      label: "Rentang harga",
      description: "Rentang biaya dalam kredit per pesan",
      minLabel: "Harga min.",
      maxLabel: "Harga maksimum",
    },
    minPrice: {
      label: "Harga minimum",
      description: "Biaya minimum dalam kredit per pesan",
    },
    maxPrice: {
      label: "Harga maksimum",
      description: "Tingkat harga tertinggi yang boleh dipakai",
    },
    contentRange: {
      label: "Rentang moderasi",
      description: "Rentang tingkat moderasi konten",
      minLabel: "Moderasi min.",
      maxLabel: "Moderasi maks.",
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
      description: "Kemampuan dan keunggulan model yang ingin diprioritaskan",
    },
    ignoredWeaknesses: {
      label: "Kelemahan yang diabaikan",
      description: "Kelemahan model yang dapat ditoleransi",
    },
    manualModelId: {
      label: "Model pilihan",
      description: "Model yang ingin dipakai dalam mode manual",
    },
    response: {
      id: {
        content: "Favorit dibuat dengan ID: {{value}}",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian, lalu coba lagi",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menambahkan favorit",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk membuat favorit",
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
      description: "Favorit sudah dibuat",
    },
  },
  reorder: {
    post: {
      title: "Atur ulang urutan favorit",
      description: "Ubah urutan konfigurasi favorit Anda",
      errors: {
        validation: {
          title: "Urutan tidak valid",
          description: "Periksa susunan favorit, lalu coba lagi",
        },
        network: {
          title: "Gangguan koneksi",
          description: "Urutan baru gagal disimpan. Coba lagi.",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk mengatur ulang urutan favorit",
        },
        forbidden: {
          title: "Izin ditolak",
          description: "Anda tidak punya izin untuk mengubah urutan favorit",
        },
        notFound: {
          title: "Favorit tidak ditemukan",
          description: "Favorit yang ingin diurutkan tidak ditemukan",
        },
        server: {
          title: "Terjadi kesalahan",
          description: "Urutan baru gagal disimpan. Silakan coba lagi.",
        },
        unknown: {
          title: "Kesalahan tidak terduga",
          description: "Terjadi kesalahan yang tidak terduga. Coba lagi.",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Perubahan Anda belum disimpan",
        },
        conflict: {
          title: "Konflik urutan",
          description: "Urutannya sudah berubah. Muat ulang, lalu coba lagi.",
        },
      },
      success: {
        title: "Urutan tersimpan",
        description: "Urutan favorit sudah diperbarui",
      },
    },
  },
};

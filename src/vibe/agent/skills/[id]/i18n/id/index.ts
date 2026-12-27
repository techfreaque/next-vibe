import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Alat AI",
  tags: {
    skills: "skill",
  },
  voices: {
    MALE: "Suara pria",
    FEMALE: "Suara wanita",
  },
  enums: {
    category: {
      companion: "Teman ngobrol",
      assistant: "Asisten",
      coding: "Pemrograman",
      creative: "Kreativitas",
      writing: "Menulis",
      analysis: "Analisis",
      roleplay: "Bermain peran",
      education: "Pendidikan",
      controversial: "Kontroversial",
      background: "Latar belakang",
      custom: "Kustom",
    },
    ownershipType: {
      system: "Skill bawaan",
      user: "Buatan Anda",
      public: "Dari komunitas",
    },
  },

  get: {
    title: "Ambil skill",
    titleShort: "Detail skill",
    dynamicTitle: "Skill {{name}}",
    description: "Ambil skill tertentu berdasarkan ID",
    container: {
      title: "Detail skill",
      description: "Detail skill yang diminta",
    },
    backButton: {
      label: "Kembali ke daftar skill",
    },
    openFullPage: "Buka halaman lengkap",
    editButton: {
      label: "Edit skill",
    },
    customizeButton: {
      label: "Sesuaikan skill",
    },
    deleteButton: {
      label: "Hapus skill",
    },
    addToFavoritesButton: {
      label: "Tambahkan ke favorit",
    },
    inCollection: "Ada di koleksi",
    useNow: "Gunakan sekarang",
    goToChat: "Buka chat",
    addAnother: "Tambahkan lagi",
    addAnotherTooltip: "Tambahkan salinan lain dari skill ini ke koleksi Anda",
    variants: {
      title: "Pilih model",
      strength: "Kelebihan",
      weakness: "Kekurangan",
    },
    addToCollection: "Tambahkan ke koleksi:",
    addAllToFavorites: "Tambahkan semua model",
    quickAdd: "Tambah",
    tweakAndAdd: "Sesuaikan dan tambahkan",
    edit: "Edit",
    copyAndCustomize: "Buat versi sendiri",
    delete: "Hapus",
    vote: "Beri suara",
    report: "Laporkan",
    actions: "Tindakan",
    designSelector: {
      label: "Desain:",
      current: "Saat ini",
      a: "A: App Store",
      b: "B: Header terpisah",
      c: "C: Kartu utama",
      d: "D: Dua baris",
    },
    addVariant: "Tambahkan model lain",
    addVariantHint: "Model, kepribadian, atau gaya lain",
    yourskill: "Skill Anda",
    signupPrompt: {
      title: "Sesuaikan skill ini",
      description:
        "Buat versi sendiri dengan pengaturan dan preferensi pilihan Anda. Buat akun untuk mulai.",
      backButton: "Kembali",
      signupButton: "Buat akun",
      loginButton: "Masuk",
    },
    id: {
      label: "ID skill",
      description: "Slug atau ID skill yang mudah dibaca",
    },
    systemPrompt: {
      label: "Prompt sistem",
      copy: "Salin",
      copied: "Tersalin!",
      view: "Lihat prompt lengkap",
    },
    models: {
      brain: "Otak",
      eyes: "Mata",
      ears: "Telinga dan suara",
      media: "Media",
      slots: {
        chat: "Chat",
        imageVision: "Pemahaman gambar",
        videoVision: "Pemahaman video",
        stt: "Suara ke teks",
        tts: "Teks ke suara",
        audioVision: "Pemahaman audio",
        imageGen: "Pembuatan gambar",
        musicGen: "Pembuatan musik",
        videoGen: "Pembuatan video",
      },
    },
    response: {
      skill: {
        title: "Skill",
        id: { content: "ID skill" },
        name: { content: "Nama skill" },
        description: { content: "Deskripsi skill" },
        icon: { content: "Ikon skill" },
        systemPrompt: { content: "Prompt sistem" },
        category: { content: "Kategori" },
        source: { content: "Sumber" },
        preferredModel: { content: "Model pilihan" },
        voice: { content: "Suara" },
        modelSelection: { title: "Pemilihan model" },
        selectionType: { content: "Jenis pemilihan" },
        minIntelligence: { content: "Kecerdasan minimum" },
        maxIntelligence: { content: "Kecerdasan maksimum" },
        minPrice: { content: "Harga minimum" },
        maxPrice: { content: "Harga maksimum" },
        minContent: { content: "Tingkat konten minimum" },
        maxContent: { content: "Tingkat konten maksimum" },
        preferredStrengths: { content: "Kelebihan yang diutamakan" },
        ignoredWeaknesses: { content: "Kekurangan yang diabaikan" },
        manualModelId: { content: "Model pilihan manual" },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengakses sumber daya ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses sumber daya ini",
      },
      notFound: {
        title: "Skill tidak ditemukan",
        description: "Skill yang diminta tidak ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil skill",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Ada konflik dengan kondisi saat ini",
      },
    },
    voiceModelSelection: {
      systemDefault: "Default sistem",
    },
    success: {
      title: "Berhasil",
      description: "Skill berhasil diambil",
    },
    share: {
      button: "Bagikan dan raih komisi",
      titleNamed: "Bagikan {{name}} dan raih komisi",
      title: "Bagikan skill ini dan raih komisi",
      description:
        "Bagikan skill ini lewat tautan rujukan Anda. Dapatkan komisi berulang 10% dari tiap pengguna yang mendaftar.",
      selectCode: "Pilih kode rujukan:",
      noCodesYet: "Belum ada kode rujukan",
      createCode: "Buat kode",
      codePlaceholder: "Mis. MYCODE",
      creating: "Membuat...",
      createFailed: "Kode gagal dibuat. Coba kode lain.",
      linkReady: "Tautan untuk dibagikan:",
      copied: "Tersalin!",
      copyLink: "Salin tautan",
      close: "Tutup",
      authRequired:
        "Buat akun gratis untuk mendapatkan tautan rujukan dan mulai meraih komisi.",
      signup: "Buat akun gratis",
      login: "Sudah punya akun? Masuk",
    },
  },
  patch: {
    noChanges:
      "Kirim minimal satu kolom yang ingin diubah, seperti name, tagline, atau variants.",
    endpointDescription:
      "Perbarui skill dengan skillId persis dari skills atau id dari skill-create. Kirim kolom yang ingin diubah. Untuk mengubah varian, kirim daftar variants lengkap.",
    title: "Perbarui skill",
    titleShort: "Perbarui skill",
    dynamicTitle: "Edit {{name}}",
    container: {
      title: "Perbarui skill",
      description: "Ubah skill kustom yang sudah ada",
    },
    backButton: {
      label: "Kembali ke skill",
    },
    deleteButton: {
      label: "Hapus skill",
    },
    submitButton: {
      label: "Perbarui skill",
      loadingText: "Memperbarui skill...",
    },
    actions: {
      update: "Perbarui skill",
      updating: "Memperbarui skill",
    },
    response: {
      success: {
        content: "Skill berhasil diperbarui",
      },
    },
    id: {
      label: "ID skill",
      description:
        "Slug atau ID yang mudah dibaca untuk skill yang akan diperbarui",
    },
    name: {
      label: "Nama skill",
      description:
        "Pilih nama yang mudah diingat agar Anda dan orang lain mudah mengenali skill ini.",
      placeholder: "Masukkan nama skill",
      validation: {
        minLength: "Nama harus memuat minimal 2 karakter",
        maxLength: "Nama harus kurang dari 100 karakter",
      },
    },
    tagline: {
      label: "Slogan skill",
      description:
        "Rangkum fungsi utama skill ini dalam satu kalimat singkat yang mudah diingat.",
      placeholder: "Masukkan slogan singkat",
      validation: {
        minLength: "Slogan harus memuat minimal 2 karakter",
        maxLength: "Slogan harus kurang dari 500 karakter",
      },
    },
    icon: {
      label: "Ikon skill",
      description:
        "Pilih emoji yang mewakili skill ini. Ikon ini muncul di setiap tampilan skill.",
    },
    description: {
      label: "Deskripsi skill",
      description:
        "Ringkasan yang tampil di kartu skill. Tulis petunjuk percakapan di systemPrompt.",
      placeholder: "Jelaskan tujuan dan kemampuan skill",
      validation: {
        minLength: "Deskripsi harus memuat minimal 10 karakter",
        maxLength: "Deskripsi harus kurang dari 500 karakter",
      },
    },
    category: {
      label: "Kategori",
      description:
        "Pilih kategori yang paling sesuai agar skill mudah ditata dan ditemukan.",
    },
    isPublic: {
      label: "Jadikan publik",
      description:
        "Aktifkan untuk membagikan skill dengan komunitas. Jika nonaktif, hanya Anda yang bisa melihatnya.",
    },
    chatModel: {
      label: "Model chat",
      placeholder: "Default sistem",
    },
    voice: {
      label: "Suara",
      description:
        "Pilih suara untuk mengubah jawaban teks menjadi audio. Setiap skill bisa punya suara sendiri.",
      placeholder: "Default sistem",
    },
    sttModel: {
      label: "Model suara ke teks",
      description: "Model untuk mengenali ucapan",
      placeholder: "Default sistem",
    },
    imageVisionModel: {
      label: "Model pemahaman gambar",
      description: "Model untuk menganalisis gambar",
      placeholder: "Default sistem",
    },
    videoVisionModel: {
      label: "Model pemahaman video",
      description: "Model untuk menganalisis video",
      placeholder: "Default sistem",
    },
    audioVisionModel: {
      label: "Model pemahaman audio",
      description: "Model untuk menganalisis audio",
      placeholder: "Default sistem",
    },
    imageGenModel: {
      label: "Model pembuat gambar",
      description: "Model untuk membuat gambar",
      placeholder: "Default sistem",
    },
    musicGenModel: {
      label: "Model pembuat musik",
      description: "Model untuk membuat musik",
      placeholder: "Default sistem",
    },
    videoGenModel: {
      label: "Model pembuat video",
      description: "Model untuk membuat video",
      placeholder: "Default sistem",
    },
    systemPrompt: {
      label: "Prompt sistem",
      description:
        "Petunjuk yang diikuti AI saat mengobrol. Lewati kolom ini untuk menyimpan petunjuk yang ada. Gunakan null untuk menghapusnya.",
      placeholder: "Anda adalah asisten yang siap membantu dan ahli dalam...",
      validation: {
        minLength: "Prompt sistem harus memuat minimal 10 karakter",
        maxLength: "Prompt sistem harus kurang dari 5000 karakter",
      },
    },
    source: {
      label: "Sumber",
      description: "Asal skill ini (bawaan, kustom, atau komunitas)",
    },
    modelSelection: {
      label: "Pemilihan model",
      description:
        "Pilih model AI secara langsung atau biarkan sistem memilih berdasarkan filter",
    },
    variants: {
      label: "Varian",
      description:
        "Kirim array JSON berisi varian. Setiap varian perlu id unik dengan huruf kecil dan modelSelection. Untuk filter, isi selectionType dengan enums.selectionType.filters. Untuk model tertentu, gunakan enums.selectionType.manual dan manualModelId yang persis. Tetapkan isDefault ke true pada satu varian saja. Lewati variants untuk mempertahankan daftar, atau gunakan [] untuk mengosongkannya.",
      addButton: "Tambahkan varian",
      setDefault: "Jadikan default",
      remove: "Hapus",
      defaultBadge: "Default",
      unnamed: "Varian {{number}}",
      namePlaceholder: "Nama varian (opsional)",
      skillDefaults: "Setelan default skill",
      skillDefaultsHint:
        "Setelan cadangan jika varian tidak mengatur suatu modalitas",
    },
    preferredModel: {
      label: "Model pilihan",
      description: "Model AI pilihan untuk skill ini",
    },
    availableTools: {
      label: "Alat yang diizinkan",
      description:
        "Kirim array JSON berisi objek dengan toolId dari tool-help dan requiresConfirmation jika perlu (bawaan false). Gunakan [] jika tidak mengizinkan alat apa pun, atau null untuk mengikuti pengaturan.",
    },
    pinnedTools: {
      label: "Alat yang disematkan",
      description:
        "Kirim array JSON berisi objek dengan toolId dan requiresConfirmation jika perlu (bawaan false). Gunakan [] jika tidak ingin menyematkan alat, atau null untuk mengikuti pengaturan.",
    },
    toolGuardrails: {
      label: "Aturan Pagar Alat",
      description:
        "Gerbang yang ditegakkan platform sebelum setiap panggilan alat AI. Pelanggaran diblokir dengan galat.",
      reasonPlaceholder: "Alasan saat diblokir (opsional)",
      forbiddenTools: {
        title: "Alat Terlarang",
        toolPlaceholder: "Nama alat (mis. cortex-delete)",
      },
      forbiddenArgPatterns: {
        title: "Pola Argumen Terlarang",
        toolPlaceholder: "Alat atau *",
        fieldPlaceholder: "Kolom (opsional)",
        patternPlaceholder: "Regex atau teks",
      },
      requiredOrder: {
        title: "Urutan Alat Wajib (giliran sama)",
        afterLabel: "hanya setelah",
        toolPlaceholder: "Alat dibatasi (mis. cortex-write)",
        mustFollowPlaceholder: "Harus setelah (mis. cortex-read)",
      },
      protectedPaths: {
        title: "Jalur Cortex Terlindungi",
        pathPlaceholder: "Awalan jalur (mis. /documents/rules)",
        modeBlock: "Blokir",
        modeConfirm: "Konfirmasi",
      },
      verbatimFragments: {
        title: "Fragmen Persis Terlindungi",
        labelPlaceholder: "Label (opsional)",
        toolsPlaceholder: "ID alat dipisah koma (opsional)",
        fragmentPlaceholder: "Teks persis yang harus muncul tanpa perubahan",
      },
    },
    compactTrigger: {
      label: "Ambang peringkasan (token)",
      description:
        "Jumlah token yang memicu peringkasan percakapan secara otomatis. Tetapkan ke null untuk memakai default global.",
    },

    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data skill tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbarui skill",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui skill ini",
      },
      notFound: {
        title: "Skill tidak ditemukan",
        description: "Skill yang ingin diperbarui tidak ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memperbarui skill",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memperbarui skill",
      },
    },
    success: {
      title: "Skill diperbarui",
      description: "Skill kustom Anda berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus skill",
    titleShort: "Hapus skill",
    dynamicTitle: "Hapus {{name}}",
    description: "Hapus skill kustom",
    container: {
      title: "Hapus skill",
      description: "Hapus skill kustom ini secara permanen",
    },
    backButton: {
      label: "Kembali ke skill",
    },
    actions: {
      delete: "Hapus skill",
      deleting: "Menghapus skill",
    },
    id: {
      label: "ID skill",
      description:
        "Slug atau ID yang mudah dibaca untuk skill yang akan dihapus",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data skill tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda tidak berwenang menghapus skill ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus skill ini",
      },
      notFound: {
        title: "Skill tidak ditemukan",
        description: "Skill yang ingin dihapus tidak ada",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menghapus skill",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga saat menghapus skill",
      },
      unsavedChanges: {
        title: "Perubahan belum tersimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Pengguna lain telah mengubah skill ini",
      },
    },
    success: {
      title: "Skill terhapus",
      description: "Skill berhasil dihapus",
      content: "Skill berhasil dihapus",
    },
  },
};

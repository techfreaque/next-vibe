import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    models: "Model",
  },
  endpointCategories: {
    ai: "AI",
  },
  enums: {
    modelType: {
      text: "Teks",
      image: "Gambar",
      video: "Video",
      audio: "Audio",
    },
    content: {
      mainstream: "Utama",
      open: "Terbuka",
      uncensored: "Tanpa sensor",
    },
    intelligence: {
      quick: "Cepat",
      smart: "Cerdas",
      brilliant: "Brilian",
    },
  },
  get: {
    title: "Katalog model",
    titleShort: "Katalog model",
    description:
      "Jelajahi semua model AI. Filter berdasarkan jenis (teks/gambar/video/audio), tingkat konten, dan kecerdasan. Untuk model video: supportedDurations mencantumkan durasi klip valid dalam detik, supportedAspectRatios mencantumkan rasio valid, supportedFrameImages menunjukkan input bingkai yang diterima (first_frame = gambar ke video, last_frame = animasi menuju gambar akhir), allowedPassthroughParameters mencantumkan opsi tambahan yang diterima model (mis. negative_prompt, cfg_scale), generateAudio menandakan model menghasilkan audio dalam video. Kirim model id sebagai parameter model saat memanggil generate_video. Semua hasil ada dalam satu jawaban, tanpa halaman berikutnya.",
    dynamicTitle: "{{count}} model",

    fields: {
      query: {
        label: "Cari",
        description:
          "Filter model berdasarkan nama, penyedia, atau kemampuan (mis. 'coding', 'tanpa sensor', 'gambar', 'cepat').",
        placeholder: "mis. GPT, Gemini, coding, tanpa sensor…",
      },
      modelType: {
        label: "Jenis",
        description:
          "Filter menurut jenis model: text (obrolan/LLM), image (pembuatan gambar), video, atau audio (TTS/STT/musik). Biarkan kosong untuk semua jenis.",
        placeholder: "Semua jenis",
      },
      inputType: {
        label: "Masukan",
        description:
          "Hanya model yang menerima jenis masukan ini. Pilih Gambar sebagai jenis dan sebagai masukan untuk melihat model yang bisa mengedit gambar yang sudah ada.",
        placeholder: "Semua masukan",
      },
      contentLevel: {
        label: "Tingkat konten",
        description:
          "Filter menurut kebijakan konten. Utama = filter keamanan standar. Terbuka = pembatasan lebih sedikit. Tanpa sensor = tanpa sensor dari platform.",
        placeholder: "Semua tingkat konten",
      },
      intelligence: {
        label: "Kecerdasan",
        description:
          "Tingkat kecerdasan minimum. Cepat = cepat dan hemat. Cerdas = kualitas seimbang. Brilian = penalaran mendalam.",
        placeholder: "Semua kecerdasan",
      },
      page: {
        label: "Halaman",
        description: "Nomor halaman untuk paginasi (mulai dari 1).",
      },
      pageSize: {
        label: "Ukuran halaman",
        description: "Jumlah model per halaman (bawaan 50, maks. 200).",
      },
    },

    response: {
      models: "Model",
      totalCount: "Total",
      matchedCount: "Cocok",
      currentPage: "Halaman",
      totalPages: "Halaman",
      hint: "Petunjuk",
      model: {
        id: "ID model",
        name: "Nama",
        provider: "Penyedia",
        type: "Jenis",
        description: "Deskripsi",
        contextWindow: "Konteks",
        parameterCount: "Parameter",
        intelligence: "Kecerdasan",
        content: "Konten",
        price: "Harga (kredit)",
        priceUnit: "Dasar harga",
        supportsTools: "Alat",
        utilities: "Kemampuan",
        inputs: "Input",
        outputs: "Output",
        supportedDurations: "Durasi (dtk)",
        supportedAspectRatios: "Rasio aspek",
        supportedResolutions: "Resolusi",
        supportedFrameImages: "Jenis gambar bingkai",
        generateAudio: "Menghasilkan audio",
        supportedSizes: "Ukuran pasti",
        allowedPassthroughParameters: "Parameter tambahan",
      },
    },

    priceUnit: {
      characters:
        "per {{amount}} karakter ({{per1k}} kredit per 1.000 karakter)",
      audioSeconds: "per {{amount}} detik audio",
      image: "per gambar",
      clip: "per klip",
      clipSeconds: "per klip {{seconds}} detik",
      request: "per permintaan",
      message:
        "per pesan (~{{input}} token masukan + {{output}} token keluaran)",
    },
    errors: {
      server: {
        title: "Kesalahan server",
        description: "Gagal mengambil daftar model. Coba lagi.",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Koneksi jaringan gagal. Periksa koneksi Anda.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga.",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter filter tidak valid.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Anda harus masuk untuk melihat daftar model.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk mengakses sumber ini.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada model ditemukan.",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik permintaan.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan.",
      },
    },

    success: {
      title: "Model dimuat",
      description: "Daftar model AI berhasil diambil.",
    },

    browser: {
      subtitle:
        "Semua model di platform beserta harga, jendela konteks, dan tingkat kontennya.",
      adminSubtitle:
        "Semua model yang disetujui beserta harganya. Setiap suara punya entri sendiri, jadi daftar ini lebih panjang daripada daftar model yang disetujui.",
      emptyTitle: "Tidak ada model yang cocok dengan filter ini",
      emptyHint:
        "Coba jenis atau tingkat konten lain, atau hapus kata pencarian.",
      clearFilters: "Hapus filter",
      toolCalls: "Pemanggilan alat",
      context: "Konteks {{size}}",
      supportsTools: "✓ alat",
      noModels: "Tidak ada model yang cocok dengan filter Anda.",
      allLabel: "Semua",
      statsLabel: "{{matched}} dari {{total}} model",
      free: "Gratis",
      credits: "~{{cost}} kr",
      ctx: "ctx",
    },
  },
};

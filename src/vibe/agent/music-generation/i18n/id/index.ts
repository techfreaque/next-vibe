import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    music: "Musik",
    generation: "Pembuatan",
    ai: "AI",
  },
  post: {
    title: "Buat musik",
    titleShort: "Buat musik",
    dynamicTitle: "Musik: {{prompt}}",
    description:
      "Buat musik dari prompt teks. Gunakan alat models dengan modelType=audio untuk melihat model musik yang tersedia. Masukkan ID model untuk memilih model tertentu atau kosongkan untuk memakai model bawaan pengguna. Tambahkan inputMediaUrl jika ingin menerapkan gaya pada audio. Mengembalikan audioUrl dan durationSeconds. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    form: {
      title: "Pembuatan musik",
      description: "Masukkan prompt untuk membuat musik",
    },
    prompt: {
      label: "Prompt",
      description: "Jelaskan musik yang ingin dibuat",
      placeholder: "Musik elektronik ceria dengan melodi yang mudah diingat...",
    },
    model: {
      label: "Model",
      description:
        "ID model pembuat musik. Kosongkan untuk memakai model bawaan pengguna. Gunakan alat models (modelType=audio) untuk melihat model yang tersedia.",
    },
    duration: {
      label: "Durasi",
      description: "Durasi klip audio yang dihasilkan",
      short: "Pendek (~8 detik)",
      medium: "Sedang (~20 detik)",
      long: "Panjang (~30 detik)",
    },
    inputMediaUrl: {
      label: "URL audio referensi",
      description:
        "URL audio untuk mengubah gaya atau membuat remix. Model memakai audio ini sebagai bahan awal. Hanya berlaku untuk model yang mendukung masukan audio.",
      placeholder: "https://example.com/audio.mp3",
    },
    download: "Unduh",
    separator: "·",
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      text: "Buat musik",
      label: "Buat musik",
      loadingText: "Membuat musik...",
    },
    response: {
      audioUrl: "URL audio hasil",
      creditCost: "Kredit yang digunakan",
      durationSeconds: "Durasi dalam detik",
      jobId: "ID tugas asinkron",
    },
    errors: {
      promptTooLong:
        "{{model}} menerima prompt hingga {{limit}} karakter. Prompt kamu berisi {{length}} karakter. Persingkat atau pilih model dengan batas lebih tinggi.",
      modelNoReferenceAudio:
        "{{model}} tidak menerima rekaman referensi. Hapus rekamannya atau pilih model yang bisa memakainya: {{models}}.",
      referenceUnavailable:
        "Audio referensi tidak tersedia. Audio mungkin sudah dihapus atau berasal dari chat yang tidak bisa Anda buka. Gunakan audio dari chat ini atau unggah ulang.",
      validation_failed: {
        title: "Kesalahan validasi",
        description: "Periksa prompt dan pengaturan",
      },
      network_error: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke layanan pembuatan musik",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membuat musik",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menggunakan fitur ini",
      },
      not_found: {
        title: "Tidak ditemukan",
        description: "Model yang diminta tidak ditemukan",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan yang tidak terduga saat membuat musik",
      },
      unknown_error: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak dikenal",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum membuat musik",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat membuat musik",
      },
      pickedModelUnavailable:
        "{{model}} saat ini tidak bisa membuat musik karena tidak ada penyedia yang tersedia. Model yang bisa: {{models}}. Pilih salah satu dan coba lagi.",
      noModelConfigured:
        "Belum ada model musik yang diatur. Pilih model musik di pengaturan favorit.",
      notAnAudioModel:
        "Model yang dipilih tidak bisa membuat musik. Pilih model musik.",
      notConfigured:
        "{{label}} belum diatur. Tambahkan {{envKey}} ke berkas .env. Dapatkan kunci di {{url}}",
      providerUnsupported: "{{label}} belum didukung",
      insufficientCredits:
        "Kredit tidak cukup. Saldo: {{balance}}, diperlukan: {{minimum}}",
      balanceCheckFailed: "Saldo kredit gagal diperiksa",
      unsupportedDuration:
        "Model {{model}} tidak mendukung durasi {{duration}}. Durasi yang didukung: {{supported}}",
      generationFailed: "Musik gagal dibuat",
      providerError: "Musik gagal dibuat: {{error}}. Kredit tidak dipotong.",
      contentRejected:
        "Filter konten penyedia musik menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. Model dengan filter lebih longgar: {{models}}. Tawarkan salah satunya ke pengguna atau ubah prompt. Kredit Anda tidak dipotong.",
      contentRejectedNoAlternative:
        "Filter konten penyedia musik menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. Ubah prompt-nya. Kredit Anda tidak dipotong.",
      providerAccountUnavailable:
        "Model ini sedang tidak tersedia karena ada masalah di pihak kami. Pilih model lain atau coba lagi nanti. Tidak ada kredit yang dipotong.",
      providerOutage:
        "Kesalahan layanan menghentikan pembuatan musik: {{error}}. Kredit tidak dipotong.",
      moderationFlag: "Penyedia menandai konten.",
      noAudioUrl: "Penyedia tidak mengembalikan URL audio",
      creditsFailed: "Kredit untuk pembuatan musik gagal dipotong",
      apiKeyNotConfigured: "Kunci API belum diatur",
      externalServiceError: "Kesalahan layanan eksternal: {{message}}",
      requestAborted: "Permintaan dibatalkan",
      requestTimedOut:
        "Batas waktu permintaan habis saat menunggu musik dibuat",
      requestFailed: "Permintaan gagal: {{message}}",
      pollFailed:
        "Permintaan pemeriksaan status gagal dengan status {{status}}",
    },
    success: {
      title: "Musik selesai dibuat",
      description: "Musik Anda sudah siap",
    },
  },
  models: {
    names: {
      MUSICGEN_STEREO: "MusicGen Stereo",
      MUSIC_GEN: "ModelsLab Music Gen",
      ELEVENLABS_MUSIC: "ElevenLabs Music",
      CASSETTE_MUSIC: "CassetteAI Music",
      SONAUTO_SONG: "Sonauto Song",
      LYRIA_3: "Lyria 3",
      LYRIA_3_PRO_PREVIEW: "Lyria 3 Pro Preview",
      LYRIA_3_CLIP_PREVIEW: "Lyria 3 Clip Preview",
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    generation: "Pembuatan",
    ai: "AI",
  },
  post: {
    capabilities: {
      textOnly: "Hanya teks",
      startFrame: "Gambar awal",
      startEndFrame: "Gambar awal + akhir",
      startFrameRequired: "Wajib gambar awal",
      guideImages: "Gambar acuan",
      sourceVideo: "Mengedit video",
      audio: "Trek audio",
      maxSeconds: "Hingga {{seconds}} dtk",
      uncensored: "Tanpa sensor",
      open: "Moderasi ringan",
      mainstream: "Dimoderasi",
      removeFrames: "Hapus gambar",
      textOnlyWithImage:
        "{{model}} hanya menerima teks. Hapus gambar atau pilih model yang menerima gambar awal.",
      noEndFrameWithImage:
        "{{model}} tidak menerima gambar akhir. Hapus atau pilih model dengan gambar awal dan akhir.",
    },
    title: "Buat video",
    titleShort: "Buat video",
    dynamicTitle: "Video: {{prompt}}",
    description:
      "Gunakan id persis seperti yang dikembalikan models (modelType=video). Kosongkan model untuk memakai model bawaan yang tersimpan. Buat video dari prompt teks. Buka alat models (modelType=video) untuk melihat pilihan model, supportedDurations (durasi klip dalam detik), supportedAspectRatios, dan supportedFrameImages (first_frame/last_frame menandakan dukungan gambar ke video). Gunakan frameReferences untuk mengarahkan hasil. Peran 'first' menetapkan bingkai pembuka dan 'last' menetapkan bingkai penutup. Keduanya wajib berupa URL gambar. Bingkai penutup hanya tersedia pada model yang mendukung last_frame. Peran 'reference' atau peran kosong menjadikan gambar, audio, atau video sebagai acuan. Kirim negativePrompt pada model yang mendukungnya. Hasilnya memuat videoUrl. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file.",
    form: {
      title: "Pembuatan video",
      description: "Tulis prompt untuk membuat video.",
    },
    prompt: {
      label: "Prompt",
      description: "Jelaskan video yang ingin dibuat.",
      placeholder:
        "Rekaman sinematik danau di pegunungan saat matahari terbenam...",
    },
    model: {
      label: "Model",
      description:
        "ID model video. Kosongkan untuk memakai model bawaan pengguna. Buka alat models (modelType=video) untuk melihat pilihan model dan kemampuannya.",
    },
    duration: {
      label: "Durasi",
      description: "Durasi klip video yang dihasilkan",
      short: "Pendek (~5 detik)",
      medium: "Sedang (~10 detik)",
      long: "Panjang (~15 detik)",
    },
    aspectRatio: {
      label: "Rasio aspek",
      description:
        'Rasio aspek video yang dihasilkan. Kosongkan untuk default Studio yang disimpan; "auto" tidak mengirim rasio dan model yang menentukan.',
    },
    resolution: {
      label: "Resolusi",
      description: "Resolusi video yang dihasilkan",
    },
    frameReferences: {
      label: "Referensi bingkai",
      description:
        "Setiap referensi berformat { url, role }. Berikan URL file media langsung, path lampiran obrolan, atau path unggahan Cortex, bukan tautan halaman web. Salin URL atau path lengkap secara persis: nama file saja bukan tautan. Gunakan URL gambar dengan peran 'first' untuk bingkai pembuka atau 'last' untuk bingkai penutup. Periksa supportedFrameImages untuk model pilihanmu di models (modelType=video). Gunakan 'reference' atau kosongkan role untuk gambar, audio, atau video acuan. Untuk acuan audio atau video, inputs model harus memuat 'audio' atau 'video' sesuai jenisnya.",
      placeholder: "https://example.com/first-frame.jpg",
    },
    negativePrompt: {
      label: "Prompt negatif",
      description:
        "Jelaskan apa yang perlu dihindari dalam video. Prompt ini hanya dikirim jika model mendukung negative_prompt atau negativePrompt.",
      placeholder: "buram, kualitas rendah, berubah bentuk...",
    },

    download: "Unduh",
    generatingNote: "Pembuatan video bisa memakan waktu 1–3 menit",
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      text: "Buat video",
      label: "Buat video",
      loadingText: "Membuat video...",
    },
    response: {
      videoUrl: "URL video yang dihasilkan",
      creditCost: "Kredit terpakai",
      durationSeconds: "Durasi dalam detik",
      jobId: "ID tugas asinkron",
    },
    errors: {
      promptTooLong:
        "{{model}} menerima prompt hingga {{limit}} karakter. Prompt kamu berisi {{length}} karakter. Persingkat atau pilih model dengan batas lebih tinggi.",
      referenceNotImage:
        "Tautan di {{host}} membuka halaman web. Pakai tautan langsung ke file gambar dengan mengeklik kanan gambar dan menyalin alamatnya, atau unggah gambar tersebut.",
      referenceUnreachable:
        "Gambar dari tautan di {{host}} gagal dimuat (HTTP {{status}}). Periksa tautan atau unggah gambarnya. Kredit tidak dipotong.",
      modelDiscontinued:
        "Penyedia telah menghentikan {{model}}, sehingga model ini tidak lagi bisa membuat video. Pilih model video lain. Kredit tidak dipotong.",
      referenceStagingFailed:
        "Penyedia video gagal menerima gambar masukan. Coba lagi atau pilih model video lain. Kredit tidak dipotong.",
      referenceUnavailable:
        "Gambar masukan tidak tersedia. Gambar mungkin sudah dihapus atau berasal dari chat yang tidak dapat Anda buka. Gunakan gambar dari chat ini atau unggah kembali.",
      validation_failed: {
        title: "Kesalahan validasi",
        description: "Periksa prompt dan pengaturan.",
      },
      network_error: {
        title: "Gangguan jaringan",
        description: "Gagal terhubung ke layanan pembuatan video.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk membuat video.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memakai fitur ini.",
      },
      not_found: {
        title: "Tidak ditemukan",
        description: "Model yang diminta tidak ditemukan.",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan tak terduga saat membuat video.",
      },
      unknown_error: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal.",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum membuat video.",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat membuat video.",
      },
      notAVideoModel:
        "Model yang dipilih tidak bisa membuat video. Pilih model video.",
      notConfigured:
        "{{label}} belum dikonfigurasi. Tambahkan {{envKey}} ke file .env. Ambil kunci di {{url}}.",
      providerUnsupported: "{{label}} belum didukung.",
      pickedModelUnavailable:
        "{{model}} saat ini tidak bisa membuat video karena tidak ada penyedia yang tersedia. Model yang bisa: {{models}}. Pilih salah satu dan coba lagi.",
      modelUnavailable: "Model ini sedang tidak tersedia. Pilih model lain.",
      insufficientCredits:
        "Kredit tidak cukup. Saldo {{balance}}, diperlukan {{minimum}}.",
      balanceCheckFailed: "Gagal memeriksa saldo kredit.",
      unsupportedDuration:
        "Model {{model}} tidak mendukung durasi {{duration}}. Gunakan salah satu dari {{supported}}.",
      unsupportedAspectRatio:
        "Model {{model}} tidak mendukung rasio aspek {{aspectRatio}}. Gunakan salah satu dari {{supported}}.",
      unsupportedResolution:
        "Model {{model}} tidak mendukung resolusi {{resolution}}. Gunakan salah satu dari {{supported}}.",
      generationFailed: "Gagal membuat video: {{error}}",
      providerError: "Kesalahan dari penyedia video: {{error}}",
      noVideoUrl: "Penyedia tidak mengembalikan URL video.",
      generationFailedUnknown:
        "Pembuatan video gagal tanpa keterangan dari penyedia.",
      providerErrorUnknown:
        "Penyedia video gagal dan tidak mengirim pesan kesalahan.",
      nonJsonResponse:
        "Respons penyedia video bukan JSON (HTTP {{status}}): {{body}}",
      providerHttpError:
        "Penyedia video mengembalikan HTTP {{status}}: {{body}}",
      jobFailedStatus:
        "Tugas pembuatan video berakhir dengan status {{status}}.",
      requestAborted: "Pembuatan video dibatalkan.",
      requestTimedOut: "Waktu tunggu pembuatan video habis.",
      providerPolicyRefused:
        "Penyedia video menolak permintaan ini sesuai aturan kontennya. Tidak ada kredit yang dipotong.",
      providerPolicyRefusedTool:
        "Penyedia video menolak permintaan ini sesuai aturan kontennya. Tidak ada kredit yang dipotong. Jelaskan alasan penolakan. Tunggu pengguna menentukan apa yang ingin diubah sebelum mencoba lagi.",
      contentRejected:
        "Filter konten penyedia video menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. Model dengan filter lebih longgar: {{models}}. Tawarkan salah satunya ke pengguna atau ubah prompt. Kredit Anda tidak dipotong.",
      contentRejectedNoAlternative:
        "Filter konten penyedia video menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. Ubah prompt-nya. Kredit Anda tidak dipotong.",
      providerAccountUnavailable:
        "Model ini sedang tidak tersedia karena ada masalah di pihak kami. Pilih model lain atau coba lagi nanti. Tidak ada kredit yang dipotong.",
      providerOutage:
        "Penyedia video sedang mengalami gangguan atau kelebihan beban: {{error}}. Coba lagi dalam satu menit atau pilih model lain. Kredit tidak dipotong.",
      consentRequired:
        "Penyedia video meminta konfirmasi persetujuan untuk wajah orang sungguhan dalam gambar masukan: {{error}}. Pakai gambar tanpa wajah orang sungguhan atau pilih model video lain. Kredit tidak dipotong.",
      storageFailed:
        "Video sudah dibuat, tetapi gagal disimpan. Kredit tidak dipotong. Coba lagi.",
      creditsFailed: "Gagal memotong kredit untuk pembuatan video.",
      referenceImagesUnsupported:
        "{{model}} hanya menerima satu gambar, yang dipakai sebagai frame pembuka. Kirim satu gambar saja atau pilih model video yang menerima beberapa gambar. Kamu tidak dikenai biaya.",
      audioReferenceUnsupported:
        "{{model}} tidak mendukung referensi audio. Periksa inputs di models (modelType=video), lalu pilih model yang mendukung 'audio' atau hapus referensi audio. Kreditmu tidak dipotong.",
      videoReferenceUnsupported:
        "{{model}} tidak mendukung referensi video. Periksa inputs di models (modelType=video), lalu pilih model yang mendukung 'video' atau hapus referensi video. Kreditmu tidak dipotong.",
      imageRequiredForModel:
        "{{model}} mengubah gambar menjadi animasi. Tambahkan gambar pembuka, lalu coba lagi.",
      inputMediaRequired:
        "Model ini memerlukan URL gambar sebagai masukan. Tempel tautan gambar untuk menganimasikannya.",
      imageInputUnsupported:
        "Model video {{model}} menolak gambar masukan. Pilih model yang menerima gambar awal (parameter model di generate_video menunjukkan apa yang diterima tiap model), atau hapus gambarnya.",
      modelTextOnly:
        "{{model}} hanya menerima teks, tanpa gambar awal. Model yang menerima gambar awal: {{models}}. Hapus gambar atau pilih salah satunya. Kamu tidak dikenai biaya.",
      modelNoEndFrame:
        "{{model}} menerima gambar awal, tetapi tidak gambar akhir. Model dengan gambar awal dan akhir: {{models}}. Hapus gambar akhir atau pilih salah satunya. Kamu tidak dikenai biaya.",
    },
    success: {
      title: "Video berhasil dibuat",
      description: "Video Anda berhasil dibuat.",
    },
  },
};

// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/id";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Gambar",
    generation: "Pembuatan",
    ai: "AI",
  },
  post: {
    refusalRetry: {
      action: "Coba dengan model tanpa sensor",
      running: "{{model}} sedang membuat gambar...",
      usedModel: "Model yang digunakan: {{model}}",
      cancel: "Batal",
    },
    title: "Buat gambar",
    titleShort: "Buat gambar",
    dynamicTitle: "Gambar: {{prompt}}",
    description:
      "Buat gambar baru dari deskripsi, edit satu gambar yang disediakan dengan model yang sesuai, atau potong gambar unggahan dengan crop_image.",
    form: {
      title: "Pembuatan gambar",
      description: "Masukkan prompt untuk membuat gambar",
    },
    prompt: {
      label: "Prompt",
      description: "Jelaskan gambar yang ingin dibuat",
      placeholder: "Foto realistis matahari terbenam di danau pegunungan...",
    },
    model: {
      label: "Model",
      description:
        "ID model pembuat gambar. Kosongkan untuk memakai bawaan pengguna. Gunakan alat models (modelType=image) untuk melihat model yang tersedia.",
    },
    approxCost: "~kredit",
    size: {
      label: "Ukuran",
      description: "Pilih dimensi gambar hasil",
      square1024: "Persegi (1024×1024)",
      landscape1792: "Mendatar (1792×1024)",
      portrait1792: "Tegak (1024×1792)",
    },
    quality: {
      label: "Kualitas",
      description: "Pilih kualitas gambar hasil",
      standard: "Standar",
      hd: "HD",
    },
    aspectRatio: {
      label: "Rasio aspek",
      description:
        'Rasio aspek hasil: 16:9 atau 21:9 mendatar, 9:16 tegak, 4:3, 3:4, 3:2, 2:3, atau 1:1. Kosongkan untuk memakai default Studio yang disimpan pengguna; "auto" tidak mengirim rasio dan model yang menentukan. Setiap model memakai rasio terdekat yang didukungnya. Jelaskan gambar berdasarkan lebar, tinggi, dan rasio yang tercantum pada hasil. Qwen Edit mengabaikannya saat mengedit gambar acuan dan tetap memakai bentuk gambar acuan, jadi kosongkan saja di sana.',
    },
    inputMediaUrl: {
      label: "URL gambar acuan",
      description:
        "URL langsung opsional ke file gambar (PNG, JPEG, WebP, atau GIF), path lampiran obrolan, atau path unggahan Cortex untuk mengedit atau mengubah gaya gambar yang sudah ada. Berikan file gambar langsung, bukan tautan halaman web. Salin URL atau path lengkap persis seperti yang ditampilkan: nama file saja bukan tautan. Kosongkan saat membuat gambar dari teks dan jangan pernah mengarang URL contoh. Hanya tersedia untuk model yang mendukung masukan gambar.",
      placeholder: "https://example.com/image.jpg",
    },
    download: "Unduh",
    slowProvider:
      "{{vendor}} sedang lebih lambat dari biasanya. Gambarmu masih dalam antrean dan akan muncul di sini begitu selesai.",
    dimensionSeparator: "×",
    backButton: {
      label: "Kembali",
    },
    format: {
      label: "Format",
      square: "Persegi",
      landscape: "Lanskap",
      portrait: "Potret",
      wide: "Lebar",
    },
    moreOptions: "Opsi lainnya",
    availableBalance: "Saldo: {{count}} kredit",
    enterPromptReason: "Masukkan prompt untuk membuat gambar.",
    submitButton: {
      text: "Buat gambar",
      label: "Buat gambar",
      withCost: "Buat gambar · {{cost}}",
      loadingText: "Membuat...",
    },
    response: {
      imageUrl: "URL gambar hasil",
      creditCost: "Kredit terpakai",
      jobId: "ID pekerjaan asinkron",
      width: "Lebar (px)",
      height: "Tinggi (px)",
      outputAspectRatio: "Rasio aspek",
      slowProvider: "Penyedia lambat",
    },
    errors: {
      unknownModelId:
        "ID model gambar tidak dikenal. Panggil models dengan modelType=image, lalu salin nilai id model yang dipilih persis ke model. Untuk mengedit gambar, tambahkan inputType=image agar hanya model yang menerima gambar yang muncul. Jika belum ada model yang cocok, minta pengguna memilihnya sebelum mencoba lagi.",
      closestModelIds: "ID yang mirip: {{ids}}.",
      promptTooLong:
        "{{model}} menerima prompt hingga {{limit}} karakter. Prompt kamu berisi {{length}} karakter. Persingkat atau pilih model dengan batas lebih tinggi.",
      venicePromptTooLong:
        "Pangkas prompt gambar Venice hingga maksimal {{limit}} karakter. Saat ini ada {{length}} karakter.",
      referenceAspectRatio:
        "Gambar referensi berbentuk strip {{shape}} ({{width}}×{{height}} px). {{model}} hanya menerima rasio antara {{min}} dan {{max}}. Potong gambarnya atau pilih gambar yang tidak terlalu ekstrem.",
      referenceTooSmall:
        "Gambar referensi hanya {{width}}×{{height}} px. {{model}} butuh minimal {{minSide}} px per sisi. Gunakan gambar yang lebih besar.",
      referenceTooFewPixels:
        "Gambar referensi hanya {{width}}×{{height}} px. {{model}} butuh total minimal {{minPixels}} piksel. Gunakan gambar yang lebih besar.",
      referenceTooLarge:
        "Gambar referensi berukuran {{width}}×{{height}} px, melebihi batas {{maxMegapixels}} megapiksel dari {{model}}. Perkecil gambarnya atau gunakan gambar yang lebih kecil.",
      providerRejectedInput:
        "Penyedia gambar menolak salah satu input permintaan ini karena tidak valid (HTTP {{status}}). Tidak ada biaya yang ditagih. Coba gambar referensi lain atau pilih model lain.",
      referenceNotImage:
        "Tautan di {{host}} membuka halaman web. Gunakan tautan langsung ke berkas gambar (klik kanan gambar dan salin alamatnya) atau unggah gambar.",
      referenceUnreachable:
        "Gambar dari tautan di {{host}} gagal dimuat (HTTP {{status}}). Periksa tautan atau unggah gambar. Kredit Anda tidak dipotong.",
      referenceUnavailable:
        "Gambar acuan tidak tersedia. Gambar mungkin sudah dihapus atau berasal dari obrolan yang tidak dapat Anda buka. Gunakan gambar dari obrolan ini atau unggah kembali.",
      referenceFileTooLarge:
        "Gambar acuan berukuran {{sizeMb}} MB. {{model}}, penyedia model ini, menerima file acuan hingga {{maxMb}} MB. Tidak ada biaya yang ditagih. Simpan sebagai JPEG atau gunakan gambar yang lebih kecil.",
      referenceUnreadable:
        "{{model}} tidak bisa membaca gambar acuan ini. Tidak ada biaya yang ditagih. Simpan sebagai PNG atau JPEG lalu unggah lagi, atau pilih model lain.",
      validation_failed: {
        title: "Kesalahan validasi",
        description: "Periksa prompt dan pengaturan Anda",
      },
      network_error: {
        title: "Gangguan jaringan",
        description: "Gagal tersambung ke layanan pembuatan gambar",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk membuat gambar",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memakai fitur ini",
      },
      not_found: {
        title: "Tidak ditemukan",
        description: "Model yang diminta tidak ditemukan",
      },
      server_error: {
        title: "Gangguan server",
        description: "Terjadi kesalahan tak terduga saat membuat gambar",
      },
      unknown_error: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum membuat gambar",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat membuat gambar",
      },
      notAnImageModel:
        "Model terpilih tidak bisa membuat gambar. Pilih model pembuat gambar.",
      notConfigured:
        "{{label}} belum diatur. Tambahkan {{envKey}} ke berkas .env. Dapatkan kuncinya di {{url}}",
      providerUnavailable:
        "{{label}} sedang tidak tersedia. Pilih model lain di {{url}}",
      insufficientCredits:
        "Kredit tidak cukup. Saldo: {{balance}}, diperlukan: {{minimum}}",
      balanceCheckFailed: "Gagal memeriksa saldo kredit",
      unsupportedSize:
        "Model {{model}} tidak mendukung ukuran {{size}}. Ukuran yang didukung: {{supported}}",
      unsupportedQuality:
        "Model {{model}} tidak mendukung kualitas {{quality}}. Kualitas yang didukung: {{supported}}",
      unsupportedAspectRatio:
        "Model {{model}} tidak mendukung rasio aspek {{aspectRatio}}. Rasio yang didukung: {{supported}}",
      modelNoReferenceImage:
        "{{model}} tidak menerima gambar acuan. Pilih model yang ingin Anda gunakan dengan gambar Anda: {{models}}.",
      noImageReferenceModel:
        "{{model}} tidak menerima gambar acuan. Tidak ada model yang tersedia di sini yang dapat menggunakannya.",
      referenceEditPrice: "{{credits}} kredit dengan pengaturan bawaan",
      referenceEditEstimate:
        "sekitar {{credits}} kredit, tergantung token yang digunakan",
      generationFailed: "Gagal membuat gambar",
      generationFailedWithReason: "Gagal membuat gambar: {{error}}",
      contentRejected:
        "Filter konten penyedia gambar menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. File referensi yang ikut dikirim juga bisa menjadi penyebabnya, dan mengubah prompt saja tidak akan membantu. Model dengan aturan konten lebih longgar: {{models}}. Tawarkan salah satunya ke pengguna atau ubah prompt. Kredit Anda tidak dipotong.",
      contentRejectedNoAlternative:
        "Filter konten penyedia gambar menolak prompt ini: {{error}}. Model ini akan menolak prompt yang sama lagi, jadi jangan kirim ulang tanpa perubahan. File referensi yang ikut dikirim juga bisa menjadi penyebabnya, dan mengubah prompt saja tidak akan membantu. Ubah prompt-nya sekali. Jika ditolak lagi, ganti file referensi atau modelnya, jangan terus mencoba. Kredit Anda tidak dipotong.",
      providerPromptRejected:
        "Penyedia gambar menolak prompt ini. Ubah prompt atau pilih model lain. Kredit Anda tidak dipotong.",
      modelRefusedWithAlternatives:
        "{{model}} menolak permintaan ini berdasarkan kebijakan kontennya. Kredit Anda tidak dipotong. Model tanpa sensor yang bisa menanganinya: {{models}}.",
      modelRefused:
        "{{model}} menolak permintaan ini berdasarkan kebijakan kontennya. Ubah prompt atau pilih model lain. Kredit Anda tidak dipotong.",
      providerUsagePolicyRestricted:
        "Penyedia gambar membatasi akses ke model ini sesuai kebijakan penggunaannya. Tidak ada kredit yang dipotong.",
      providerRequestBlocked:
        "Penyedia gambar memblokir permintaan dari akun Anda sampai {{until}}. Pemblokiran ini dari penyedia, bukan dari kami. Sementara itu, pilih model gambar lain. Kredit Anda tidak dipotong.",
      providerAccountUnavailable:
        "Model ini sedang tidak tersedia karena ada masalah di pihak kami. Pilih model lain atau coba lagi nanti. Tidak ada kredit yang dipotong.",
      providerOutage:
        "Layanan penyedia gambar sedang terganggu atau kelebihan beban: {{error}}. Coba lagi satu menit lagi atau pilih model lain. Kredit Anda tidak dipotong.",
      providerError: "Kesalahan penyedia gambar: {{error}}",
      noImageUrl: "Penyedia tidak mengembalikan URL gambar",
      noImageGenerated:
        "Model tidak menghasilkan gambar. Ini biasanya terjadi jika model menolak prompt, misalnya tentang senjata, orang sungguhan, atau karakter berhak cipta, atau jika model tidak mendukung permintaan. Ubah prompt atau pilih model pembuat gambar lain. Model teks ke gambar seperti ini tidak menggunakan gambar acuan. Kredit untuk percobaan ini tidak dipotong.",
      blankImage:
        "Model menghasilkan gambar yang seluruhnya hitam, jadi gambar itu dibuang. Kredit tidak dipotong. Coba lagi atau pilih model pembuat gambar lain.",
      blankImageEdit:
        "{{model}} menghasilkan gambar yang seluruhnya hitam, jadi gambar itu dibuang. Kredit tidak dipotong. Mengulang edit yang sama bisa kembali menghasilkan gambar hitam. Model berikut mengedit gambar lewat penyedia lain: {{models}}. Pilih salah satunya atau ubah instruksinya.",
      creditsFailed: "Gagal memotong kredit untuk pembuatan gambar",
      apiKeyNotConfigured: "Kunci API belum diatur",
      externalServiceError: "Kesalahan layanan eksternal: {{message}}",
      requestAborted: "Permintaan dibatalkan",
      requestTimedOut: "Waktu tunggu pembuatan gambar habis",
      requestFailed: "Permintaan gagal: {{message}}",
      pollFailed:
        "Permintaan pemeriksaan status gagal dengan status {{status}}",
      nonJsonResponse:
        "Penyedia mengembalikan respons dalam format selain JSON (HTTP {{status}}): {{body}}",
    },
    success: {
      title: "Gambar selesai dibuat",
      description: "Gambar Anda berhasil dibuat",
    },
  },
  models: modelTranslations,
};

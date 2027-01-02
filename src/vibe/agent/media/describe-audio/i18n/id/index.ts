import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    audio: "Audio",
    analysis: "Analisis",
    ai: "AI",
  },
  post: {
    title: "Deskripsikan Audio",
    titleShort: "Deskripsikan Audio",
    dynamicTitle: "Dengarkan: {{filename}}",
    description:
      "Ketahui apa yang diucapkan atau dimainkan dalam rekaman, dan apakah suaranya bersih.",
    aiDescription:
      "Mendengarkan file audio dengan model AI yang bisa memproses suara dan memberi deskripsi tertulis: apa yang diucapkan, suara orang, musik, bunyi, plus cek kualitas (suara teredam atau kusam, clipping, noise, artefak, klik, kata terpotong) dengan penanda waktu dan kesimpulan satu baris. Pakai untuk mengecek klip text-to-speech sebelum menggabungkannya dengan concat_audio. Berikan fileUrl: audioUrl persis dari file yang dibuat atau diunggah di sini, atau tautan audio HTTP(S) langsung. Pakai context untuk memberi tahu apa yang perlu didengarkan. Ditagih sesuai harga token model. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file. Alat ini hanya menerima fileUrl dan context: tidak ada kolom model, dan pemanggilan tidak bisa memilih model lain.",
    fileUrl: {
      label: "URL audio",
      description:
        "File audionya: audioUrl atau path lampiran dari chat ini, atau tautan langsung ke file audio. Halaman dengan pemutar (Spotify, SoundCloud, YouTube) bukan file.",
    },
    context: {
      label: "Apa yang perlu didengarkan",
      description: "Opsional: arahkan pengecekan, misalnya ke masalah tertentu",
      placeholder: "Cek apakah suaranya terdengar teredam...",
    },
    submitButton: {
      label: "Deskripsikan audio",
      loadingText: "Mendengarkan...",
    },
    response: {
      text: "Deskripsi",
      model: "Model yang dipakai",
      creditCost: "Kredit terpakai",
    },
    errors: {
      authenticatedAudioLink:
        "Unggah audio di sini dan gunakan tautan unggahannya, atau berikan tautan audio langsung yang dapat dibuka tanpa masuk.",
      validation_failed: {
        title: "Periksa tautan",
        description: "Berikan tautan audio yang valid",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Model audio tidak bisa dihubungi",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memakai alat ini",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Kamu tidak punya izin memakai alat ini",
      },
      not_found: {
        title: "Audio tidak ditemukan",
        description: "File audio tidak ditemukan atau bukan milikmu",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Ada yang rusak saat mendengarkan audio",
      },
      unknown_error: {
        title: "Kesalahan tak dikenal",
        description: "Audio tidak bisa dideskripsikan",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan dulu perubahanmu",
      },
      conflict: {
        title: "Konflik",
        description: "Permintaan lain mengubah ini pada saat yang sama",
      },
      noVisionModel: "Belum ada model audio yang disiapkan untuk akun ini",
      audioPayloadTooLarge:
        "Ukuran file audio melebihi batas untuk {{model}}. Unggah file yang lebih kecil atau gunakan cuplikan yang lebih pendek.",
      descriptionFailed: "Audio tidak bisa dideskripsikan: {{error}}",
      contentRefused:
        "{{model}} menolak mendeskripsikan audio ini. Model berikut bisa mendeskripsikannya: {{models}}. Minta pengguna memilih salah satunya sebagai model audio, lalu coba lagi.",
      pickedModelUnavailable:
        "Model audio Anda, {{model}}, belum bisa dipakai di sini. Model ini bisa mendeskripsikan audio: {{models}}. Pilih salah satunya lalu coba lagi.",
      insufficientCredits:
        "Kredit tidak cukup. Saldo: {{balance}}, dibutuhkan: {{minimum}}",
      balanceCheckFailed: "Saldo kreditmu tidak bisa dicek",
      creditsFailed: "Kredit tidak bisa ditagih",
    },
    success: {
      title: "Audio terdeskripsi",
      description: "Ini yang didengar model",
    },
  },
};

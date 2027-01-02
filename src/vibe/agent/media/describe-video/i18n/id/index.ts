import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    video: "Video",
    vision: "Visi",
    ai: "AI",
  },
  post: {
    title: "Jelaskan isi video",
    titleShort: "Jelaskan video",
    dynamicTitle: "Jelaskan: {{filename}}",
    description:
      "Ketahui apa yang terjadi dalam video dalam kata-kata. Model visi dari pengaturan Anda yang menontonnya.",
    aiDescription:
      "Jelaskan isi video dengan model visi yang Anda pilih di pengaturan. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file. Alat ini hanya menerima fileUrl dan context: tidak ada kolom model, dan pemanggilan tidak bisa memilih model lain.",
    fileUrl: {
      label: "URL video",
      description:
        "File videonya: videoUrl atau path lampiran dari chat ini, atau tautan langsung ke file MP4 atau WebM. Halaman yang menampilkan video (TikTok, YouTube, postingan) bukan file.",
    },
    context: {
      label: "Konteks",
      description: "Tambahkan konteks untuk mengarahkan deskripsi (opsional)",
      placeholder: "Jelaskan video ini dengan fokus pada…",
    },
    submitButton: {
      label: "Jelaskan video",
      loadingText: "Menjelaskan…",
    },
    response: {
      text: "Deskripsi",
      model: "Model yang digunakan",
      creditCost: "Kredit terpakai",
    },
    errors: {
      validation_failed: {
        title: "Kesalahan validasi",
        description: "Masukkan URL video yang valid",
      },
      network_error: {
        title: "Kesalahan jaringan",
        description: "Gagal terhubung ke layanan visi",
      },
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Masuk untuk menggunakan fitur ini",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk menggunakan fitur ini",
      },
      not_found: {
        title: "Tidak ditemukan",
        description: "Video tidak ditemukan",
      },
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan tak terduga saat menjelaskan video",
      },
      unknown_error: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      unsaved_changes: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum meminta deskripsi",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      noVisionModel: "Belum ada model AI visi untuk video yang dikonfigurasi",
      inlineVideoSizeLimit:
        "Ukuran video ini terlalu besar untuk dikirim ke model visi.",
      descriptionFailed: "Gagal menjelaskan video: {{error}}",
      contentRefused:
        "{{model}} menolak mendeskripsikan video ini. Model berikut bisa mendeskripsikannya: {{models}}. Minta pengguna memilih salah satunya sebagai model video, lalu coba lagi.",
      pickedModelUnavailable:
        "Model video Anda, {{model}}, belum bisa dipakai di sini. Model ini bisa mendeskripsikan video: {{models}}. Pilih salah satunya lalu coba lagi.",
      insufficientCredits:
        "Kredit tidak cukup. Saldo: {{balance}}, diperlukan: {{minimum}}",
      balanceCheckFailed: "Gagal memeriksa saldo kredit",
      unplayableVideo:
        "File ini tidak punya gambar video yang bisa diputar (hanya audio, atau video tanpa frame), jadi tidak bisa dijelaskan. Kirim MP4 atau WebM berisi rekaman asli.",
      stillImageNotVideo:
        "File ini gambar diam, bukan video. Untuk gambar, pakai describe_image.",
      webPageNotVideo:
        "Tautan ini mengembalikan halaman web, bukan file video. Berikan URL langsung MP4 atau WebM, atau minta pengguna mengunggah videonya.",
      creditsFailed: "Gagal memotong kredit",
    },
    success: {
      title: "Deskripsi video siap",
      description: "Deskripsi video berhasil dibuat",
    },
  },
};

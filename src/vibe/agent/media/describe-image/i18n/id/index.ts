import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    image: "Gambar",
    vision: "Visi",
    ai: "AI",
  },
  post: {
    title: "Jelaskan isi gambar",
    titleShort: "Jelaskan gambar",
    dynamicTitle: "Jelaskan: {{filename}}",
    description:
      "Ketahui isi gambar dalam kata-kata. Model visi dari pengaturan Anda yang melihatnya.",
    aiDescription:
      "Jelaskan isi gambar dengan model visi yang Anda pilih di pengaturan. Salin path file huruf demi huruf dari imageUrl, videoUrl, audioUrl, atau fileUrl yang ditampilkan; jangan pernah mengetik atau menyusun ulang ID file. Alat ini hanya menerima fileUrl dan context: tidak ada kolom model, dan pemanggilan tidak bisa memilih model lain.",
    fileUrl: {
      label: "URL gambar",
      description:
        "URL atau path gambar yang wajib diisi. Salin persis path lampiran, path Cortex, imageUrl, atau URL HTTP(S) gambar langsung (bukan halaman web); jangan panggil describe_image tanpa URL atau path gambar.",
    },
    context: {
      label: "Konteks",
      description: "Tambahkan konteks untuk mengarahkan deskripsi (opsional)",
      placeholder: "Jelaskan gambar ini dengan fokus pada…",
    },
    submitButton: {
      label: "Jelaskan gambar",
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
        description:
          "Unggah gambar atau berikan tautan langsung ke gambar yang dapat diakses publik.",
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
        description: "Gambar tidak ditemukan",
      },
      remoteDownloadTimedOut:
        "Waktu untuk mengunduh gambar habis. Unggah gambarnya atau kirim tautan langsung lain ke berkas aslinya.",
      server_error: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan tak terduga saat menjelaskan gambar",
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
      noVisionModel: "Belum ada model AI visi untuk gambar yang dikonfigurasi",
      descriptionFailed: "Gagal menjelaskan gambar: {{error}}",
      contentRefused:
        "{{model}} menolak mendeskripsikan gambar ini. Model berikut bisa mendeskripsikannya: {{models}}. Minta pengguna memilih salah satunya sebagai model gambar, lalu coba lagi.",
      pickedModelUnavailable:
        "Model gambar Anda, {{model}}, belum bisa dipakai di sini. Model ini bisa mendeskripsikan gambar: {{models}}. Pilih salah satunya lalu coba lagi.",
      insufficientCredits:
        "Kredit tidak cukup. Saldo: {{balance}}, diperlukan: {{minimum}}",
      balanceCheckFailed: "Gagal memeriksa saldo kredit",
      creditsFailed: "Gagal memotong kredit",
    },
    success: {
      title: "Deskripsi gambar siap",
      description: "Deskripsi gambar berhasil dibuat",
    },
  },
};

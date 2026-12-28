import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    threads: "Utas",
    import: "Impor",
  },
  enums: {
    source: {
      chatgpt: "ChatGPT",
      claude: "Claude",
    },
  },
  post: {
    title: "Impor riwayat chat",
    titleShort: "Impor chat",
    description:
      "Pindahkan riwayat ChatGPT atau Claude dari berkas ZIP atau conversations.json. Obrolan masuk ke folder pribadi dengan tanggal aslinya. Mengimpor ulang berkas yang sama tidak menggandakan obrolan.",
    intro: "Bawa riwayat ChatGPT dan Claude. Lanjutkan obrolan tanpa sensor.",
    supported: "Pilih berkas ZIP atau conversations.json.",
    howTo: {
      title: "Ekspor riwayat chat",
      chatgpt:
        "ChatGPT: minta ekspor lewat pengaturan kontrol data. Unduh berkas dari tautan di email.",
      claude:
        "Claude: minta ekspor lewat pengaturan privasi. Unduh berkas dari tautan di email.",
      privacy:
        "Obrolan masuk ke folder pribadi. Gambar dan lampiran diganti dengan catatan. Berkas yang kamu unggah kami hapus setelah selesai diproses.",
    },
    conversations: {
      label: "Berkas ekspor obrolan",
      description:
        "Ukuran berkas dan data obrolan setelah ZIP dibuka masing-masing maksimal {{limit}} MiB.",
      validation: {
        required: "Pilih berkas ZIP atau conversations.json.",
        tooLarge:
          "Ukuran berkas atau hasil ekstrak obrolan melebihi {{limit}} MiB.",
      },
    },
    picker: {
      prompt: "Tarik berkas ekspor ke sini atau pilih berkas",
      choose: "Pilih berkas",
      change: "Ganti berkas",
      clear: "Hapus berkas",
    },
    response: {
      source: { content: "Sumber" },
      folderId: { content: "ID folder" },
      folderUrl: { content: "Buka folder" },
      imported: { content: "Percakapan yang diimpor" },
      duplicates: { content: "Sudah pernah diimpor" },
      messages: { content: "Pesan yang diimpor" },
      failed: { content: "Dilewati (kosong atau gagal)" },
      remaining: { content: "Tersisa untuk impor berikutnya" },
    },
    folderName: "Impor dari {{source}}",
    untitled: "Chat hasil impor",
    placeholders: {
      image: "[Gambar tidak diimpor]",
      attachment: "[Lampiran tidak diimpor: {{name}}]",
      attachmentUnnamed: "[Lampiran tidak diimpor]",
      truncated: "[Pesan dipersingkat saat impor]",
    },
    uploading: "Mengunggah berkas… {{percent}}%",
    result: {
      skippedNames: "Obrolan yang dilewati",
      unnamed: "Obrolan {{position}} tanpa judul",
      imported: "{{count}} percakapan dari {{source}} sudah bisa Anda buka.",
      nothingNew: "Semua percakapan dari berkas {{source}} ini sudah ada.",
      stats:
        "Pesan diimpor: {{messages}}. Percakapan yang sudah ada: {{duplicates}}. Percakapan yang dilewati: {{failed}}.",
      remaining:
        "Masih ada {{remaining}} percakapan. Unggah berkas yang sama lagi untuk mengimpor sisanya.",
      openFolder: "Buka chat hasil impor",
      importAnother: "Impor berkas lain",
    },
    backButton: { label: "Kembali" },
    submitButton: {
      label: "Impor",
      loadingText: "Mengimpor…",
    },
    success: {
      title: "Impor selesai",
      description: "Riwayat chat sudah ada di folder privat",
    },
    errors: {
      invalidZip:
        "Berkas ZIP ini tidak bisa dibuka. Unduh kembali hasil ekspor atau pilih conversations.json.",
      missingConversations:
        "Berkas ZIP ini tidak memuat conversations.json. Pilih hasil ekspor dari ChatGPT atau Claude.",
      validation: {
        title: "Berkas tidak valid",
        description: "Periksa berkas, lalu coba lagi",
      },
      tooLarge:
        "Ukuran berkas atau hasil ekstrak obrolan melebihi {{limit}} MiB.",
      zip: "Berkas ini masih berupa arsip ZIP. Ekstrak lalu unggah conversations.json.",
      invalidJson:
        "JSON dalam berkas ini tidak valid. Unggah conversations.json.",
      unknownFormat:
        "Percakapan ChatGPT atau Claude tidak ditemukan. Unggah conversations.json dari hasil ekspor.",
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau. Coba lagi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengimpor riwayat chat",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Chat tidak bisa diimpor di sini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tujuan impor tidak ditemukan",
      },
      server: {
        title: "Impor gagal",
        description: "Chat gagal diimpor. Coba lagi nanti.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Sedang mengimpor",
        description:
          "Akun Anda sudah menjalankan impor. Tunggu hingga selesai.",
      },
    },
  },
};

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
      "Impor riwayat ChatGPT atau Claude dari berkas ekspor (conversations.json). Semua percakapan masuk ke satu folder sebagai utas privat dengan waktu aslinya. Jika berkas yang sama diimpor lagi, percakapan yang sudah ada akan dilewati. Gratis dan tanpa memanggil AI.",
    intro: "Bawa riwayat ChatGPT dan Claude. Lanjutkan obrolan tanpa sensor.",
    supported:
      "Unggah conversations.json dari hasil ekspor. Jika masih berupa ZIP, ekstrak dulu.",
    howTo: {
      title: "Ekspor riwayat chat",
      chatgpt:
        "ChatGPT: buka Settings, pilih Data controls, lalu Export data. Buka tautan di email, ekstrak berkas ZIP, lalu pilih conversations.json.",
      claude:
        "Claude: buka Settings, pilih Privacy, lalu Export data. Buka tautan di email, ekstrak berkas ZIP, lalu pilih conversations.json.",
      privacy:
        "Semua percakapan masuk ke folder privat. Gambar dan berkas hanya muncul sebagai catatan singkat dan tidak diambil dari sumbernya.",
    },
    conversations: {
      label: "Berkas ekspor (conversations.json)",
      description:
        "Berkas conversations.json dari ChatGPT atau Claude. Format terdeteksi otomatis. Maksimal 50 MB.",
      validation: {
        required: "Pilih berkas conversations.json",
        tooLarge: "Berkas terlalu besar. Batasnya 50 MB.",
      },
    },
    picker: {
      prompt: "Tarik conversations.json ke sini atau pilih berkas",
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
    result: {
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
      validation: {
        title: "Berkas tidak valid",
        description: "Periksa berkas, lalu coba lagi",
      },
      tooLarge: "Berkas terlalu besar. Batasnya 50 MB.",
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

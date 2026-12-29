import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    voices: "Suara",
    voiceClone: "Kloning suara",
  },

  list: {
    title: "Suara Saya",
    titleShort: "Suara saya",
    description:
      "Suara kloning Anda. Setiap suara bisa membacakan teks apa pun dengan suara dari klip referensinya. Pakai ID suara sebagai customVoiceId di teks ke suara.",
    response: {
      consent: "Persetujuan",
      voices: "Suara",
      readAloudVoiceId: "Suara untuk membacakan balasan chat",
      creditsPer1000Characters: "Kredit per 1.000 karakter",
    },
    success: {
      title: "Suara dimuat",
      description: "Suara yang Anda simpan",
    },
  },

  upload: {
    title: "Kloning Suara",
    titleShort: "Kloning suara",
    description:
      "Simpan suara dari klip audio 5 sampai 90 detik (unggahan atau lampiran chat/jalur Cortex). Persetujuannya harus dikonfirmasi sekali oleh manusia. AI tidak bisa mewakilinya.",
    fields: {
      name: {
        label: "Nama suara",
        description: "Nama yang muncul di daftar suara Anda.",
        placeholder: "Suara narator saya",
      },
      fileUrl: {
        label: "Jalur atau URL file audio",
        description:
          "URL lampiran chat atau jalur Cortex (/uploads/..., /gens/..., /documents/...). 5 sampai 90 detik, MP3, WAV, M4A, OGG, WebM atau FLAC, maksimal 10 MB.",
        placeholder: "/uploads/audio/clip.mp3",
      },
      fileUpload: {
        title: "Klip referensi",
        description: "MP3, WAV, M4A, OGG, WebM atau FLAC, maksimal 10 MB.",
      },
      files: {
        label: "Klip audio",
        description:
          "Satu orang bicara dengan jelas, tanpa musik. Paling bagus 10 sampai 30 detik.",
      },
      sampleSeconds: {
        label: "Durasi klip (detik)",
        description: "Diukur di browser Anda sebelum diunggah.",
      },
      consent: {
        label: "Saya mengonfirmasi persetujuan suara",
        description:
          "Wajib sebelum unggahan pertama: suara ini milik Anda atau pemiliknya sudah memberi izin tegas.",
      },
    },
    response: {
      id: "ID suara",
      customVoiceId: "ID suara kustom",
      name: "Nama suara",
      sampleSeconds: "Durasi klip (detik)",
      consentRequired: "Persetujuan diperlukan",
      consentUrl: "URL Studio Suara",
      message: "Pesan",
      pendingName: "Nama suara tertunda",
      pendingFileUrl: "File audio tertunda",
      pendingTranscript: "Transkrip tertunda",
    },
    success: {
      title: "Suara tersimpan",
      description: "Pilih di studio suara atau untuk membacakan balasan chat.",
    },
  },

  update: {
    title: "Edit Suara",
    titleShort: "Edit suara",
    description:
      "Ganti nama salah satu suara Anda atau pilih suara untuk membacakan balasan chat.",
    fields: {
      id: {
        label: "ID suara",
        description: "Suara yang ingin diubah.",
      },
      name: {
        label: "Nama suara",
        description: "Nama baru untuk suara ini.",
      },
      readAloud: {
        label: "Bacakan balasan chat dengan suara ini",
        description: "Hanya satu suara yang bisa membacakan balasan chat Anda.",
      },
    },
    response: {
      message: "Hasil",
    },
    success: {
      title: "Suara diperbarui",
      description: "Perubahan Anda tersimpan.",
    },
    saved: "Suara diperbarui.",
  },

  remove: {
    title: "Hapus Suara",
    titleShort: "Hapus suara",
    description:
      "Menghapus suara beserta klip referensinya untuk selamanya. Audio yang sudah Anda buat tetap ada.",
    fields: {
      id: {
        label: "ID suara",
        description: "Suara yang ingin dihapus.",
      },
    },
    response: {
      message: "Hasil",
    },
    success: {
      title: "Suara dihapus",
      description: "Suara dan klipnya sudah dihapus.",
    },
    deleted: "Suara dihapus.",
  },

  block: {
    title: "Blokir Suara",
    titleShort: "Blokir suara",
    description:
      "Khusus admin. Suara yang diblokir tidak bisa dipakai lagi, dan pemiliknya bisa melihat alasannya.",
    fields: {
      id: {
        label: "ID suara",
        description: "Suara yang ingin diblokir atau dibuka blokirnya.",
      },
      blocked: {
        label: "Diblokir",
        description: "Aktif memblokir suara, nonaktif membuka blokirnya.",
      },
      reason: {
        label: "Alasan",
        description: "Ditampilkan ke pemilik suara.",
        placeholder: "Dilaporkan meniru orang lain",
      },
    },
    response: {
      message: "Hasil",
    },
    success: {
      title: "Status blokir tersimpan",
      description: "Status blokir sudah diperbarui.",
    },
    blockedDone: "Suara diblokir.",
    unblockedDone: "Blokir dibuka.",
  },

  consent: {
    title: "Sebelum suara pertama Anda",
    text: "Suara ini milik saya, atau pemilik suara ini sudah memberi saya izin tegas untuk mengkloningnya. Saya tidak akan memakainya untuk menyamar sebagai orang lain, menipu, atau melecehkan siapa pun. unbottled.ai menyimpan konfirmasi ini beserta waktu, akun, dan alamat IP saya, serta dapat memblokir suara yang disalahgunakan.",
    accept: "Saya setuju",
    confirmAndClone: "Konfirmasi dan kloning suara",
    cloneNow: "Kloning suara",
    readyTitle: "Siap mengkloning suara",
    aiMessage:
      "Persetujuan kloning suara diperlukan sekali dan harus dikonfirmasi oleh pengguna. Kartu persetujuan kini ditampilkan di chat agar pengguna bisa mengonfirmasi dengan satu klik dan kloning langsung selesai. Jangan pernah menerima persetujuan atas nama pengguna, dan jangan menyuruh pengguna mengunduh lalu mengunggah ulang file. Pengguna juga bisa mengelola suara di {{url}}.",
  },

  errors: {
    validation: {
      title: "Periksa isian Anda",
      description: "Ada kolom yang kosong atau tidak valid.",
    },
    unauthorized: {
      title: "Masuk untuk memakai suara Anda",
      description: "Kloning suara butuh akun.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Anda tidak bisa mengubah suara ini.",
    },
    notFound: {
      title: "Suara tidak ditemukan",
      description: "Suara ini sudah dihapus atau milik orang lain.",
    },
    server: {
      title: "Ada masalah di sistem kami",
      description: "Coba lagi sebentar lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Coba lagi sebentar lagi.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    conflict: {
      title: "Sudah ada",
      description: "Perubahan ini bentrok dengan suara yang sudah Anda simpan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    consentRequired:
      "Konfirmasi persetujuan suara dulu: suara ini milik Anda atau pemiliknya sudah memberi izin.",
    consentRequiredWithLink:
      "Konfirmasi persetujuan kloning suara sekali di {{url}} sebelum mengkloning suara dari CLI atau MCP.",
    fileMissing: "Pilih klip audio.",
    fileNotFound:
      "File audio tidak ditemukan atau Anda tidak punya akses. Gunakan file dari chat Anda atau path Cortex milik Anda (/uploads/..., /gens/..., /documents/...). Tautan ke situs lain tidak bisa dipakai di sini.",
    fileTooLarge: "Klip lebih dari 10 MB.",
    fileTooSmall: "Klip terlalu kecil untuk memuat suara.",
    unsupportedType:
      "Jenis file ini tidak didukung. Pakai MP3, WAV, M4A, OGG, WebM atau FLAC.",
    clipTooShort:
      "Klip berdurasi {{length}} detik. Untuk membuat suara dibutuhkan setidaknya {{seconds}} detik ucapan. Gunakan rekaman yang lebih panjang dari orang yang sama.",
    tooShort: "Klip kurang dari {{seconds}} detik.",
    tooLong: "Klip lebih dari {{seconds}} detik.",
    limitReached:
      "Anda sudah punya {{max}} suara, batas maksimal. Hapus satu dulu.",
    uploadFailed: "Klip gagal disimpan. Coba lagi.",
    blocked: "Suara ini diblokir: {{reason}}",
    blockedNoReason: "Suara ini diblokir karena disalahgunakan.",
    sampleMissing: "Klip referensi suara ini hilang. Unggah ulang.",
  },

  recording: {
    start: "Rekam",
    again: "Rekam ulang",
    active: "Sedang merekam",
    elapsed: "{{seconds}} / {{max}} dtk",
    stop: "Hentikan",
    discard: "Buang",
    preparing: "Menyiapkan rekaman…",
    failed: "Rekaman tidak dapat disiapkan. Coba lagi.",
  },
  widget: {
    transcript: "Transkrip",
    loading: "Memuat suara Anda",
    loadFailed: "Suara Anda gagal dimuat.",
    retry: "Coba lagi",
    back: "Kembali",
    signIn: "Masuk untuk mengkloning suara",
    signInHint:
      "Kloning suara butuh akun, jadi setiap suara punya pemilik yang jelas.",
    emptyTitle: "Belum ada suara",
    emptyHint:
      "Unggah 10 sampai 30 detik rekaman satu orang yang sedang bicara. Setelah itu, teks apa pun bisa dibacakan dengan suara tersebut.",
    addVoice: "Tambah suara",
    cloneThisVoice: "Kloning suara ini",
    measuring: "Mengukur klip",
    duration: "{{seconds}} dtk",
    durationUnknown: "Durasi tidak terbaca. Pakai MP3 atau WAV.",
    save: "Simpan suara",
    saving: "Menyimpan",
    cancel: "Batal",
    price: "{{credits}} kredit per 1.000 karakter",
    seconds: "Klip {{seconds}} dtk",
    created: "Ditambahkan {{date}}",
    blockedBadge: "Diblokir",
    readAloudBadge: "Membacakan balasan chat",
    useForReadAloud: "Bacakan balasan chat",
    stopReadAloud: "Berhenti membacakan",
    delete: "Hapus",
    deleteTitle: "Hapus {{name}}?",
    deleteDescription:
      "Suara dan klip referensinya akan dihapus selamanya. Audio yang sudah Anda buat tetap ada.",
    deleteConfirm: "Hapus suara",
    voiceId: "ID suara: {{id}}",
    count: "{{count}} dari {{max}} suara",
    consentAccepted: "Persetujuan dikonfirmasi pada {{date}}",
  },

  picker: {
    label: "Suara Anda",
    none: "Tanpa suara kloning",
    manage: "Kelola suara saya",
    hide: "Sembunyikan suara saya",
    hint: "Kloning suara dari klip pendek, lalu pilih di sini.",
  },
};

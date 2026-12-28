import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    messages: "Pesan",
  },
  config: {
    folders: {
      private: "Obrolan pribadi",
      shared: "Obrolan bersama",
      public: "Obrolan publik",
      incognito: "Obrolan penyamaran",
      background: "Utas latar belakang",
      remote: "Obrolan jarak jauh",
    },
  },
  chat: {
    enums: {
      role: {
        user: "Pengguna",
        assistant: "Asisten",
        system: "Sistem",
        tool: "Alat",
        error: "Kesalahan",
      },
    },
  },
  get: {
    title: "Ambil pesan",
    titleShort: "Pesan",
    description: "Ambil pesan tertentu berdasarkan ID",
    container: {
      title: "Rincian pesan",
      description: "Lihat informasi pesan",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas yang memuat pesan",
    },
    messageId: {
      label: "ID pesan",
      description: "ID pesan yang akan diambil",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (untuk perutean di klien)",
    },
    admissionCheck: {
      label: "Cek pengiriman",
      description:
        "Chat mengisinya saat memeriksa apakah pesan yang dikirim sampai ke server. Pesan yang tidak ada adalah jawaban biasa.",
    },
    response: {
      title: "Respons pesan",
      description: "Rincian pesan",
      message: {
        title: "Pesan",
        id: {
          content: "ID pesan",
        },
        threadId: {
          content: "ID utas",
        },
        role: {
          content: "Peran",
        },
        content: {
          content: "Isi",
        },
        parentId: {
          content: "ID pesan induk",
        },
        authorId: {
          content: "ID penulis",
        },
        isAI: {
          content: "Pesan dari AI",
        },
        model: {
          content: "Model",
        },
        tokens: {
          content: "Token",
        },
        createdAt: {
          content: "Waktu dibuat",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak bisa terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk melihat pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat pesan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pesan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      threadNotFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang diminta tidak ada",
      },
      messageNotFound: {
        title: "Pesan tidak ditemukan",
        description: "Pesan yang diminta tidak ada",
      },
    },
    backButton: {
      label: "Kembali",
    },
    success: {
      title: "Berhasil",
      description: "Pesan berhasil dimuat",
    },
  },
  patch: {
    title: "Perbarui pesan",
    titleShort: "Perbarui pesan",
    description: "Perbarui isi pesan",
    container: {
      title: "Edit pesan",
      description: "Perbarui isi pesan",
    },
    form: {
      title: "Edit pesan",
      description: "Perbarui isi pesan",
    },
    sections: {
      message: {
        title: "Isi pesan",
        description: "Edit pesan",
      },
    },
    threadId: {
      label: "ID utas",
      description: "ID utas yang memuat pesan",
    },
    messageId: {
      label: "ID pesan",
      description: "ID pesan yang akan diperbarui",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (untuk perutean di klien)",
    },
    content: {
      label: "Isi",
      description: "Isi pesan yang telah diperbarui",
      placeholder: "Masukkan isi pesan...",
    },
    role: {
      label: "Peran",
      description: "Peran pesan (user, assistant, system)",
    },
    response: {
      title: "Pesan yang diperbarui",
      description: "Rincian pesan yang diperbarui",
      message: {
        title: "Pesan",
        id: {
          content: "ID pesan",
        },
        threadId: {
          content: "ID utas",
        },
        role: {
          content: "Peran",
        },
        content: {
          content: "Isi",
        },
        parentId: {
          content: "ID pesan induk",
        },
        createdAt: {
          content: "Waktu dibuat",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data pesan tidak valid",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak bisa terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk memperbarui pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui pesan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pesan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      threadNotFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang diminta tidak ada",
      },
      messageNotFound: {
        title: "Pesan tidak ditemukan",
        description: "Pesan yang diminta tidak ada",
      },
    },
    backButton: {
      label: "Kembali",
    },
    submitButton: {
      label: "Simpan perubahan",
      loadingText: "Menyimpan…",
    },
    success: {
      title: "Berhasil",
      description: "Pesan berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus pesan",
    titleShort: "Hapus pesan",
    description: "Hapus pesan dari utas",
    container: {
      title: "Hapus pesan",
      description: "Hapus pesan dari utas",
    },
    confirmTitle: "Hapus pesan",
    confirmText: "Hapus pesan ini? Tindakan ini tidak dapat dibatalkan.",
    backButton: {
      label: "Batal",
    },
    submitButton: {
      label: "Hapus",
      loadingText: "Menghapus…",
    },
    deleteButton: {
      label: "Hapus",
      loadingText: "Menghapus…",
    },
    threadId: {
      label: "ID utas",
      description: "ID utas yang memuat pesan",
    },
    messageId: {
      label: "ID pesan",
      description: "ID pesan yang akan dihapus",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (untuk perutean di klien)",
    },
    response: {
      success: { content: "Berhasil" },
      role: { content: "Peran" },
      content: { content: "Isi" },
      parentId: { content: "ID pesan induk" },
      authorId: { content: "ID penulis" },
      isAI: { content: "Pesan dari AI" },
      model: { content: "Model" },
      createdAt: { content: "Waktu dibuat" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Pesan belum terhapus",
        description: "Tidak bisa terhubung ke server",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk menghapus pesan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus pesan ini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Pesan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Pesan yang punya balasan tidak bisa dihapus",
      },
      threadNotFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang diminta tidak ada",
      },
      messageNotFound: {
        title: "Pesan tidak ditemukan",
        description: "Pesan yang diminta tidak ada",
      },
      messageStillStreaming:
        "Pesan ini masih ditulis. Hentikan balasannya atau tunggu sampai selesai, lalu hapus.",
    },
    success: {
      title: "Berhasil",
      description: "Pesan berhasil dihapus",
    },
  },
  vote: {
    category: "Obrolan",
    tags: {
      messages: "Pesan",
    },
    post: {
      title: "Beri suara pada pesan",
      description: "Beri suara positif atau negatif pada pesan",
      container: {
        title: "Beri suara",
        description: "Beri suara pada pesan ini",
      },
      form: {
        title: "Beri suara pada pesan",
        description: "Beri suara positif atau negatif, atau tarik suara Anda",
      },
      threadId: {
        label: "ID utas",
        description: "ID utas yang memuat pesan",
      },
      messageId: {
        label: "ID pesan",
        description: "ID pesan yang akan diberi suara",
      },
      rootFolderId: {
        label: "Folder utama",
        description: "Folder utama utas (untuk perutean di klien)",
      },
      vote: {
        label: "Beri suara",
        description: "Pilihan suara: positif, negatif, atau tarik suara",
        placeholder: "Pilih jenis suara...",
        options: {
          upvote: "Suara positif",
          downvote: "Suara negatif",
          remove: "Tarik suara",
        },
      },
      response: {
        title: "Hasil pemberian suara",
        description: "Jumlah suara terbaru",
        upvotes: {
          content: "Suara positif",
        },
        downvotes: {
          content: "Suara negatif",
        },
        userVote: {
          content: "Suara Anda",
        },
      },
      errors: {
        validation: {
          title: "Kesalahan validasi",
          description: "Data suara tidak valid",
        },
        network: {
          title: "Kesalahan jaringan",
          description: "Tidak bisa terhubung ke server",
        },
        unauthorized: {
          title: "Perlu masuk",
          description: "Masuk untuk memberi suara pada pesan",
        },
        forbidden: {
          title: "Akses ditolak",
          description:
            "Anda tidak memiliki izin untuk memberi suara pada pesan ini",
          incognitoNotAllowed:
            "Utas penyamaran tidak dapat diakses dari server",
        },
        notFound: {
          title: "Tidak ditemukan",
          description: "Pesan tidak ditemukan",
        },
        server: {
          title: "Kesalahan server",
          description: "Suara gagal dicatat",
        },
        unknown: {
          title: "Kesalahan tak dikenal",
          description: "Terjadi kesalahan tak terduga",
        },
        unsavedChanges: {
          title: "Perubahan belum disimpan",
          description: "Ada perubahan yang belum disimpan",
        },
        conflict: {
          title: "Konflik",
          description: "Terjadi konflik saat mencatat suara",
        },
      },
      success: {
        title: "Suara tercatat",
        description: "Suara Anda berhasil dicatat",
      },
    },
  },
};

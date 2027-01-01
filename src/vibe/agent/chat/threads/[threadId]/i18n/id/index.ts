import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  enums: {
    threadStatus: {
      active: "Aktif",
      archived: "Diarsipkan",
      deleted: "Dihapus",
    },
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
  tags: {
    threads: "Utas",
  },
  errors: {
    not_implemented_on_native:
      "{{method}} belum tersedia di platform native. Gunakan versi web untuk operasi ini.",
  },
  get: {
    title: "Ambil utas obrolan",
    titleShort: "Utas",
    description: "Ambil satu utas obrolan berdasarkan ID",
    container: {
      title: "Detail utas",
      description: "Lihat informasi lengkap utas",
    },
    id: {
      label: "ID utas",
      description: "Pengenal unik utas",
      placeholder: "Masukkan ID utas...",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (dipakai untuk routing klien)",
    },
    response: {
      thread: {
        title: "Detail utas",
        description: "Informasi lengkap utas",
        id: {
          content: "ID utas",
        },
        userId: {
          content: "ID pengguna",
        },
        leadId: {
          content: "ID prospek",
        },
        threadTitle: {
          content: "Judul",
        },
        rootFolderId: {
          content: "ID folder utama",
        },
        folderId: {
          content: "ID folder",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Model bawaan",
        },
        defaultTone: {
          content: "Skill bawaan",
        },
        defaultFavorite: {
          content: "Skill tersimpan",
        },
        systemPrompt: {
          content: "Prompt sistem",
        },
        pinned: {
          content: "Disematkan",
        },
        archived: {
          content: "Diarsipkan",
        },
        tags: {
          content: "Tag",
        },
        published: {
          content: "Dipublikasikan",
        },
        streamingState: {
          content: "Status streaming",
        },
        searchVector: {
          content: "Vektor pencarian",
        },
        preview: {
          content: "Pratinjau",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Dibuat pada",
        },
        updatedAt: {
          content: "Diperbarui pada",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID utas yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk melihat utas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk melihat utas ini",
        accessRecovery:
          "Akun Anda tidak punya akses ke chat ini, jadi tidak ada alat yang bisa membukanya. Beralihlah ke akun yang punya akses atau minta teksnya kepada pemiliknya.",
      },
      notFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang diminta tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Utas berhasil dimuat",
    },
  },
  patch: {
    title: "Perbarui utas obrolan",
    titleShort: "Perbarui utas",
    description: "Perbarui utas obrolan yang sudah ada",
    container: {
      title: "Perbarui utas",
      description: "Ubah pengaturan utas",
    },
    id: {
      label: "ID utas",
      description:
        "ID utas yang tepat, disalin dari daftar utas atau tautan utas. Jangan pernah menulisnya dari ingatan. Untuk menamai chat ini, pakai rename-thread",
      placeholder: "Masukkan ID utas...",
    },
    sections: {
      updates: {
        title: "Pembaruan utas",
        description: "Kolom yang akan diperbarui",
      },
    },
    threadTitle: {
      label: "Judul",
      description: "Judul utas",
      placeholder: "Masukkan judul utas...",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (dipakai untuk routing klien)",
    },
    folderId: {
      label: "Folder",
      description: "Folder tempat menyimpan utas",
    },
    status: {
      label: "Status",
      description: "Status utas",
    },
    defaultModel: {
      label: "Model bawaan",
      description: "Model AI bawaan untuk utas ini",
    },
    defaultTone: {
      label: "Skill bawaan",
      description: "Skill bawaan untuk utas ini",
    },
    defaultFavorite: {
      label: "Skill tersimpan",
      description: "Skill tersimpan yang pengaturannya dipakai chat ini",
    },
    systemPrompt: {
      label: "Prompt sistem",
      description: "Prompt sistem khusus untuk utas ini",
    },
    pinned: {
      label: "Disematkan",
      description: "Sematkan utas ini di bagian atas",
    },
    titleSetByUser: {
      label: "Judul pilihan pengguna",
      description:
        "Aktif: AI mempertahankan judul ini dan tidak mengganti nama percakapan. Judul baru mengaktifkannya. Matikan agar AI kembali memberi nama percakapan.",
    },
    archived: {
      label: "Diarsipkan",
      description: "Arsipkan utas ini",
    },
    tags: {
      label: "Tag",
      description: "Tag untuk pengelompokan",
    },
    published: {
      label: "Dipublikasikan",
      description:
        "Buat utas ini dapat diakses publik lewat tautan (khusus folder Bersama)",
    },
    response: {
      thread: {
        title: "Utas diperbarui",
        description: "Detail utas setelah pembaruan",
        id: {
          content: "ID utas",
        },
        userId: {
          content: "ID pengguna",
        },
        leadId: {
          content: "ID prospek",
        },
        threadTitle: {
          content: "Judul",
        },
        rootFolderId: {
          content: "ID folder utama",
        },
        folderId: {
          content: "ID folder",
        },
        status: {
          content: "Status",
        },
        defaultModel: {
          content: "Model bawaan",
        },
        defaultTone: {
          content: "Skill bawaan",
        },
        systemPrompt: {
          content: "Prompt sistem",
        },
        pinned: {
          content: "Disematkan",
        },
        archived: {
          content: "Diarsipkan",
        },
        tags: {
          content: "Tag",
        },
        published: {
          content: "Dipublikasikan",
        },
        searchVector: {
          content: "Vektor pencarian",
        },
        preview: {
          content: "Pratinjau",
        },
        metadata: {
          content: "Metadata",
        },
        createdAt: {
          content: "Dibuat pada",
        },
        updatedAt: {
          content: "Diperbarui pada",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data utas yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk memperbarui utas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk memperbarui utas ini",
      },
      notFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang akan diperbarui tidak ditemukan",
        detail: "Utas tidak ditemukan: {{threadId}}",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik saat memperbarui",
        titleSetByUser:
          "Judul ini dipilih pengguna. Biarkan. Ubah hanya jika pengguna meminta judul baru.",
      },
    },
    success: {
      title: "Berhasil",
      description: "Utas berhasil diperbarui",
    },
  },
  delete: {
    title: "Hapus utas obrolan",
    titleShort: "Hapus utas",
    description: "Hapus sebuah utas obrolan",
    container: {
      title: "Hapus utas",
      description: "Hapus utas secara permanen",
    },
    id: {
      label: "ID utas",
      description: "Pengenal unik utas yang akan dihapus",
      placeholder: "Masukkan ID utas...",
      helpText: "PERINGATAN: Tindakan ini tidak dapat dibatalkan",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama utas (dipakai untuk routing klien)",
    },
    response: {
      userId: {
        content: "Pemilik",
      },
      title: {
        content: "Judul",
      },
      folderId: {
        content: "Folder",
      },
      status: {
        content: "Status",
      },
      preview: {
        content: "Pratinjau",
      },
      createdAt: {
        content: "Dibuat",
      },
      updatedAt: {
        content: "Diperbarui",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "ID utas yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Anda harus masuk untuk menghapus utas",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki izin untuk menghapus utas ini",
      },
      notFound: {
        title: "Utas tidak ditemukan",
        description: "Utas yang akan dihapus tidak ditemukan",
        detail: "Utas tidak ditemukan: {{threadId}}",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan server internal",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Anda memiliki perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description:
          "Utas tidak dapat dihapus karena masih memiliki ketergantungan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Utas berhasil dihapus",
    },
  },
  widget: {
    screenshot: {
      capture: "Ambil tangkapan layar",
      capturing: "Mengambil...",
    },
  },
};

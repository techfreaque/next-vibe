import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    threads: "Percakapan",
  },
  enums: {
    threadStatus: {
      active: "Aktif",
      archived: "Diarsipkan",
      deleted: "Dihapus",
    },
  },
  errors: {
    count_failed: "Gagal menghitung percakapan: {{error}}",
  },
  get: {
    title: "Percakapan",
    titleShort: "Percakapan",
    description: "Ambil daftar percakapan per halaman dengan opsi filter",
    container: {
      title: "Daftar percakapan",
      description: "Telusuri dan filter percakapan",
    },
    sections: {
      pagination: {
        title: "Halaman",
        description: "Pengaturan navigasi halaman",
      },
      filters: {
        title: "Filter",
        description: "Saring percakapan menurut kriteria",
      },
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman yang akan diambil",
    },
    limit: {
      label: "Batas",
      description: "Jumlah percakapan per halaman",
    },
    rootFolderId: {
      label: "Folder utama",
      description:
        "Filter menurut folder utama (pribadi, dibagikan, publik, incognito)",
    },
    subFolderId: {
      label: "Subfolder",
      description: "Filter menurut ID subfolder (opsional)",
    },
    status: {
      label: "Status",
      description: "Filter menurut status percakapan",
    },
    search: {
      label: "Cari",
      description: "Cari percakapan berdasarkan judul atau isi",
      placeholder: "Cari percakapan…",
    },
    isPinned: {
      label: "Hanya yang disematkan",
      description: "Tampilkan hanya percakapan yang disematkan",
    },
    dateFrom: {
      label: "Dari tanggal",
      description: "Tampilkan percakapan yang dibuat setelah tanggal ini",
    },
    dateTo: {
      label: "Sampai tanggal",
      description: "Tampilkan percakapan yang dibuat sebelum tanggal ini",
    },
    response: {
      title: "Respons daftar percakapan",
      description: "Daftar percakapan per halaman",
      threads: {
        thread: {
          title: "Percakapan",
          id: {
            content: "ID percakapan",
          },
          threadTitle: {
            content: "Judul",
          },
          rootFolderId: {
            content: "Folder utama",
          },
          folderId: {
            content: "ID subfolder",
          },
          status: {
            content: "Status",
          },
          preview: {
            content: "Pratinjau",
          },
          pinned: {
            content: "Disematkan",
          },
          archived: {
            content: "Diarsipkan",
          },
          streamingState: {
            content: "Status streaming",
          },
          createdAt: {
            content: "Waktu dibuat",
          },
          updatedAt: {
            content: "Terakhir diperbarui",
          },
          canEdit: {
            content: "Bisa mengedit",
          },
          canPost: {
            content: "Bisa mengirim pesan",
          },
          canModerate: {
            content: "Bisa memoderasi",
          },
          canDelete: {
            content: "Bisa menghapus",
          },
          canManagePermissions: {
            content: "Bisa mengelola izin",
          },
        },
      },
      totalCount: {
        content: "Jumlah total",
      },
      pageCount: {
        content: "Jumlah halaman",
      },
      page: {
        content: "Halaman saat ini",
      },
      limit: {
        content: "Item per halaman",
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Masuk untuk melihat percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat percakapan",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Percakapan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Daftar percakapan berhasil diambil",
    },
  },
  post: {
    title: "Percakapan baru",
    titleShort: "Percakapan baru",
    description: "Buat percakapan baru",
    form: {
      title: "Buat percakapan",
      description: "Atur percakapan baru",
    },
    sections: {
      thread: {
        title: "Detail percakapan",
        description: "Informasi dasar percakapan",
      },
    },
    id: {
      label: "ID percakapan",
      description: "ID percakapan yang dibuat oleh klien",
    },
    threadTitle: {
      label: "Judul",
      description: "Judul percakapan",
      placeholder: "Masukkan judul percakapan…",
      default: "Chat baru",
    },
    rootFolderId: {
      label: "Folder utama",
      description: "Folder utama (pribadi, dibagikan, publik, incognito)",
    },
    subFolderId: {
      label: "Subfolder",
      description: "Subfolder tujuan percakapan (opsional)",
    },
    defaultModel: {
      label: "Model bawaan",
      description: "Model AI bawaan untuk percakapan ini",
    },
    defaultTone: {
      label: "Keahlian bawaan",
      description: "Keahlian bawaan untuk percakapan ini",
    },
    systemPrompt: {
      label: "Prompt sistem",
      description: "Prompt sistem khusus untuk percakapan ini",
      placeholder: "Masukkan prompt sistem…",
    },
    response: {
      title: "Percakapan yang dibuat",
      description: "Detail percakapan yang baru dibuat",
      thread: {
        title: "Percakapan",
        id: {
          content: "ID percakapan",
        },
        threadTitle: {
          content: "Judul",
        },
        rootFolderId: {
          content: "Folder utama",
        },
        subFolderId: {
          content: "ID subfolder",
        },
        status: {
          content: "Status",
        },
        createdAt: {
          content: "Waktu dibuat",
        },
        updatedAt: {
          content: "Terakhir diperbarui",
        },
        canEdit: {
          content: "Bisa mengedit",
        },
        canPost: {
          content: "Bisa mengirim pesan",
        },
        canModerate: {
          content: "Bisa memoderasi",
        },
        canDelete: {
          content: "Bisa menghapus",
        },
        canManagePermissions: {
          content: "Bisa mengelola izin",
        },
      },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Data percakapan yang diberikan tidak valid",
      },
      unauthorized: {
        title: "Tidak memiliki izin",
        description: "Masuk untuk membuat percakapan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk membuat percakapan",
        incognitoNotAllowed:
          "Percakapan incognito tidak dapat dibuat di server",
        cannotCreateHere: "Anda tidak bisa membuat percakapan di sini",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
        folderNotFound: "Folder tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal pada server",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Perubahan Anda belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Sudah ada percakapan dengan nama ini",
      },
    },
    success: {
      title: "Berhasil",
      description: "Percakapan berhasil dibuat",
    },
  },
  widget: {
    common: {
      noChatsFound: "Chat tidak ditemukan",
      delete: "Hapus",
      cancel: "Batal",
    },
    actions: {
      menu: "Tindakan untuk percakapan",
      rename: "Ganti nama",
      unpin: "Lepas sematan",
      pin: "Sematkan di atas",
      unarchive: "Keluarkan dari arsip",
      archive: "Arsipkan",
      manageSharing: "Kelola berbagi",
      moveToFolder: "Pindahkan ke folder",
      unfiled: "Tanpa folder",
    },
    folderList: {
      managePermissions: "Kelola izin",
      today: "Hari ini",
      lastWeek: "7 hari terakhir",
      lastMonth: "30 hari terakhir",
      older: "Lebih lama",
    },
    threadList: {
      deleteDialog: {
        title: "Hapus percakapan",
        description:
          'Hapus "{{title}}"? Semua pesan dalam percakapan ini akan terhapus permanen. Tindakan ini tidak bisa dibatalkan.',
      },
    },
    suggestedPrompts: {
      starters: {
        explain: {
          label: "Jelaskan dengan sederhana",
          prompt:
            "Jelaskan cara kerja inflasi seolah saya berusia 12 tahun. Singkat dan pakai contoh nyata.",
        },
        search: {
          label: "Cari di web",
          prompt:
            "Apa berita teknologi terbesar minggu ini? Cari dan cantumkan sumbernya.",
        },
        image: {
          label: "Buat gambar",
          prompt:
            "Buat gambar pondok yang nyaman di tengah badai salju pada malam hari, dengan cahaya hangat dari jendela.",
        },
        honest: {
          label: "Minta jawaban blak-blakan",
          prompt:
            "Beri saya argumen terkuat yang mendukung dan menentang kripto. Jawab tegas, tanpa basa-basi atau penafian.",
        },
      },
      backgroundTitle: "Agen AI Anda sedang bekerja",
      backgroundDescription:
        "Subagen dan agen latar belakang mandiri menjalankan tugas di sini sementara Anda mengerjakan hal lain. Hasilnya akan muncul sendiri.",
    },
    emptyState: {
      changeCompanion: "Ganti pendamping atau model. Saat ini: {{name}}",
      folder: {
        private: { label: "Pribadi", note: "Disinkronkan ke akun Anda." },
        incognito: {
          label: "Incognito",
          note: "Tersimpan hanya di browser ini dan tidak pernah disinkronkan.",
        },
        shared: {
          label: "Dibagikan",
          note: "Siapa pun yang punya tautannya bisa membaca.",
        },
        public: { label: "Publik", note: "Bisa dilihat semua orang." },
        cron: {
          label: "Latar belakang",
          note: "Agen bekerja sendiri di sini.",
        },
        remote: {
          label: "Jarak jauh",
          note: "Berjalan di instans yang Anda hubungkan.",
        },
      },
      remoteSidebar: {
        title: "Belum ada instans terhubung",
        description:
          "Hubungkan instans next-vibe yang Anda kelola sendiri untuk menyinkronkan dan menjalankan percakapannya di sini.",
        cta: "Hubungkan instans",
      },
      use: {
        everyday: {
          good: "Riset, menulis, dan tugas sehari-hari",
          weak: "Cenderung main aman saat membahas politik",
        },
        politics: {
          good: "Jawaban lugas soal politik dan topik tabu",
          weak: "Hanya teks, kurang jeli untuk tugas rumit",
        },
        security: {
          good: "Pekerjaan keamanan ofensif dan defensif",
          weak: "Cenderung main aman saat membahas politik",
        },
        writing: {
          good: "Tulisan rapi, kode, dan analisis",
          weak: "Cenderung mengelak atau menolak topik sensitif",
        },
        images: {
          good: "Membaca tangkapan layar, foto, dan video",
          weak: "Berhati-hati saat membahas topik sensitif",
        },
        classic: {
          good: "Serbaguna untuk menulis kode dan menyusun rencana",
          weak: "Berhati-hati saat membahas topik sensitif",
        },
        bold: {
          good: "Jawaban blak-blakan dengan pendirian yang jelas",
          weak: "Kurang cocok untuk membahas politik",
        },
        general: {
          good: "Pertanyaan umum",
          weak: "Kurang cocok untuk membahas politik",
        },
      },
      mode: {
        autoModel: "Dipilih otomatis",
        goodAt: "Cocok untuk:",
        weakAt: "Kurang cocok untuk:",
      },
      spotlight: {
        adultsOnly: "18+",
        title: "Tentukan cara {{name}} bekerja.",
        subtitle:
          "Tiap mode memakai model yang berbeda. Langsung ketik untuk mulai.",
        now: "Mode saat ini: {{mode}}",
        runsOn: "Model yang digunakan",
        allModes: "Semua mode",
        addMode: {
          title: "Tambahkan mode",
          subtitle: "Pilih model apa saja untuk mode buatan Anda.",
          dialogTitle: "Mode baru untuk {{name}}",
          dialogDescription:
            "Tetap gunakan {{name}} dengan model pilihan Anda. Simpan sekali, lalu beralih kapan saja.",
          personalSummary: "Mode buatan Anda yang berbasis {{mode}}.",
        },
        fix: {
          politics: "Membahas politik? Beralih ke {{mode}}",
          complex: "Tugas rumit? Beralih ke {{mode}}",
        },
      },
      single: {
        title: "Chat dengan {{name}}.",
        action: "Beralih ke {{companion}} untuk pilihan mode lain",
      },
      companion: {
        title: "Siapa yang akan menjawab?",
        subtitle:
          "Tiap pendamping punya gaya sendiri dan pilihan model untuk berbagai tugas.",
        skip: "Atau langsung ketik untuk mulai tanpa pendamping.",
        skipModel: "Langsung ketik. {{model}} akan menjawab tanpa persona.",
        about: {
          thea: "Hangat dan penuh perhatian. Enak diajak membahas sesuatu sampai tuntas.",
          hermes: "Lugas dan cepat. Langsung bereskan tugas.",
        },
      },
      custom: {
        title: "Keahlian khusus Anda siap dipakai.",
        subtitle: "Ganti keahlian atau model lewat menu di bawah kotak pesan.",
      },
    },
  },
  publicFeed: {
    timestamp: {
      justNow: "Baru saja",
      hoursAgo: "{{hours}} jam lalu",
      daysAgo: "{{days}} hari lalu",
    },
  },
  config: {
    folders: {
      private: "Chat pribadi",
      shared: "Chat yang dibagikan",
      public: "Chat publik",
      incognito: "Chat incognito",
      background: "Percakapan latar belakang",
      remote: "Chat jarak jauh",
    },
  },
};

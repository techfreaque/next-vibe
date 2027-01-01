import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Notifikasi",
  tags: {
    notifications: "Notifikasi",
    list: "Daftar",
    unread: "Belum dibaca",
    read: "Dibaca",
  },
  enums: {
    type: {
      paymentRunApproval: "Batch menunggu persetujuan",
      taskComplete: "Tugas selesai",
      taskFailed: "Tugas gagal",
      earning: "Pendapatan",
      dreamerResult: "Hasil Dreamer",
      creditLow: "Kredit menipis",
      system: "Sistem",
      contractNotice: "Batas pemberitahuan",
      contractEnding: "Kontrak segera berakhir",
      waitsForApproval: "Menunggu persetujuan",
      paymentRunReturned: "Batch dikembalikan",
    },
  },
  // Copy per type. Rendered in the recipient's own locale when the
  // notification is created. {{params}} come from the event source.
  templates: {
    paymentRunApproval: {
      body: "Periksa jumlah dan rekening, lalu setujui atau kembalikan.",
      title: "Batch {{name}} menunggu Anda",
    },
    taskComplete: {
      title: "{{name}} selesai",
      body: "Tugas latar belakang selesai. Buka hasilnya.",
    },
    taskFailed: {
      title: "{{name}} gagal",
      body: "Ada kesalahan pada tugas latar belakang. Buka tugas untuk melihat penyebabnya.",
    },
    earning: {
      title: "Anda mendapat {{amount}} kredit",
      body: "Komisi dari pembayaran referral Anda pada {{date}}. Kini bisa digunakan.",
    },
    dreamerResult: {
      title: "Hasil {{name}} siap",
      body: "Dreamer selesai dijalankan.",
    },
    creditLow: {
      title: "Kredit hampir habis",
      body: "Tersisa {{amount}} kredit. Isi ulang agar tugas berikutnya lancar.",
    },
    system: {
      title: "{{name}}",
      body: "",
    },
    contractNotice: {
      title: "{{name}}: batas pemberitahuan mendekat",
      body: "Tersisa {{amount}} hari untuk memutus, menegosiasi ulang, atau membiarkannya diperpanjang.",
    },
    contractEnding: {
      title: "{{name}} segera berakhir",
      body: "Batas pemberitahuan sudah lewat. Kontrak berakhir dalam {{amount}} hari.",
    },
    waitsForApproval: {
      title: "{{name}} menunggu persetujuan Anda",
      body: "Tugas di latar belakang ingin memakai sebuah alat. Buka obrolannya, lalu izinkan atau tolak.",
    },
    fallbackTaskName: "Tugas latar belakang",
    paymentRunReturned: {
      title: "Batch {{name}} dikembalikan",
      body: "Ubah yang perlu dan kirim lagi. {{note}}",
    },
  },
  list: {
    get: {
      title: "Notifikasi",
      titleShort: "Notifikasi",
      description:
        "Pemberitahuan tentang pekerjaan dan akunmu. Yang terbaru dan belum dibaca ada di atas.",
      emptyTitle: "Tidak ada notifikasi",
      emptyHint: "Pemberitahuan baru akan muncul di sini.",
      markAllRead: "Tandai semua sudah dibaca",
      unread: "Belum dibaca",
      search: "Cari notifikasi",
      status: "Status baca",
      inboxUnread: "Belum dibaca di seluruh kotak masuk",
      group: "Jenis notifikasi",
      teamUnread: "Pekerjaan tim belum dibaca",
      team: "Pekerjaan tim",
      technical: "Pembaruan teknis",
      markAllConfirm:
        "Tandai semua notifikasi di kotak masuk sebagai sudah dibaca, termasuk yang tidak tampil di sini?",
      cancel: "Batal",
      markedAll: "Semua notifikasi ditandai sudah dibaca",
      response: {
        notifications: {
          id: "ID",
          type: "Jenis",
          title: "Judul",
          body: "Pesan",
          link: "Tautan",
          read: "Status baca",
          readState: "Dibaca",
          createdAt: "Diterima",
        },
        unreadCount: "Belum dibaca",
      },
    },
  },
  record: {
    title: "Notifikasi",
    description: "Baca pemberitahuan dan buka item terkait.",
    openResult: "Buka item terkait",
    openContract: "Buka kontrak",
  },
  unreadCount: {
    get: {
      title: "Jumlah notifikasi belum dibaca",
      titleShort: "Jumlah belum dibaca",
      description: "Jumlah notifikasi yang belum Anda buka.",
      response: {
        unreadCount: "Notifikasi belum dibaca",
      },
    },
  },
  read: {
    post: {
      title: "Tandai notifikasi sudah dibaca",
      titleShort: "Tandai sudah dibaca",
      description:
        "Tandai satu atau semua notifikasi sudah dibaca. Kirim id atau all=true.",
      id: {
        label: "ID notifikasi",
        description: "Notifikasi yang ingin ditandai sudah dibaca",
      },
      all: {
        label: "Tandai semua sudah dibaca",
        description: "Tandai seluruh daftar yang belum dibaca",
      },
      response: {
        updatedCount: "Ditandai sudah dibaca",
      },
      submit: {
        label: "Tandai sudah dibaca",
        loading: "Memperbarui…",
      },
    },
  },
  bell: {
    label: "Notifikasi",
    empty: "Semua notifikasi sudah dibaca.",
    markAllRead: "Tandai semua sudah dibaca",
    viewAll: "Lihat semua",
    loading: "Memuat…",
    unreadBadge: "{{count}} notifikasi belum dibaca",
  },
  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Kirim id notifikasi atau all=true",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Gangguan koneksi jaringan",
    },
    unauthorized: {
      title: "Akses tidak sah",
      description: "Masuk untuk melihat notifikasi",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Notifikasi tidak ditemukan",
    },
    serverError: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server",
      detail: "Terjadi kesalahan di server kami: {{error}}",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan yang tidak dikenal",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
    conflict: {
      title: "Konflik",
      description: "Status notifikasi bentrok",
    },
    idOrAllRequired: "Kirim id notifikasi atau all=true.",
  },
  success: {
    title: "Berhasil",
    description: "Operasi selesai",
  },
};

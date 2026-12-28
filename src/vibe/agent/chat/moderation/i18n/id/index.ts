import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Obrolan",
  tags: {
    moderation: "Moderasi",
  },
  get: {
    loading: "Memuat obrolan yang dilaporkan",
    retry: "Coba lagi",
    untitled: "Obrolan tanpa judul",
    publicFeed: "Feed publik",
    sharedChat: "Obrolan yang dibagikan",
    cancel: "Batal",
    confirm: {
      remove:
        "“{{title}}” hilang untuk semua orang. Anda bisa memulihkannya nanti dengan “Abaikan”.",
      banAuthor:
        "“{{title}}” hilang untuk semua orang. Akun penulisnya diblokir dan dikeluarkan dari semua perangkat.",
    },
    reportedMessage: "Buka pesan yang dilaporkan",
    title: "Konten yang dilaporkan",
    titleShort: "Antrean moderasi",
    description:
      "Postingan publik dan utas bersama yang dilaporkan atau disembunyikan, diurutkan dari yang paling mendesak",
    fields: {
      minReports: {
        label: "Laporan minimum",
        description:
          "Jumlah minimum laporan terbuka agar utas ditampilkan (bawaan: 1)",
      },
      limit: {
        label: "Batas",
        description: "Jumlah maksimum utas yang ditampilkan",
      },
      offset: {
        label: "Offset",
        description: "Jumlah utas yang dilewati saat mengambil halaman",
      },
    },
    response: {
      threads: {
        id: { content: "ID utas" },
        title: { content: "Judul" },
        rootFolderId: { content: "Folder" },
        authorId: { content: "ID penulis" },
        authorName: { content: "Penulis" },
        authorBanned: { content: "Penulis diblokir" },
        moderationStatus: { content: "Status" },
        reportCount: { content: "Laporan" },
        reasons: { content: "Alasan" },
        latestNote: { content: "Catatan terbaru" },
        updatedAt: { content: "Waktu diperbarui" },
      },
      totalCount: { content: "Total" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: { title: "Gangguan jaringan", description: "Koneksi gagal" },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Antrean moderasi gagal dimuat",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
    success: {
      title: "Antrean dimuat",
      description: "Konten yang dilaporkan berhasil dimuat",
    },
    note: "“{{note}}”",
    empty: "Belum ada laporan. Sejauh ini komunitas baik-baik saja.",
    status: {
      visible: "Terlihat",
      underReview: "Sedang ditinjau",
      removed: "Dihapus",
      authorBanned: "Penulis diblokir",
    },
    reasons: {
      spam: "Spam",
      illegal: "Ilegal",
      abuse: "Penyalahgunaan",
      harassment: "Pelecehan",
      csamFlag: "Keselamatan anak",
      other: "Lainnya",
    },
    action: {
      dismiss: "Abaikan",
      remove: "Hapus",
      banAuthor: "Hapus dan blokir penulis",
    },
    backButton: {
      label: "Kembali",
    },
  },
  patch: {
    title: "Moderasi konten",
    titleShort: "Moderasi",
    description:
      "Abaikan laporan dan pulihkan utas, hapus utas, atau hapus utas sekaligus blokir penulisnya",
    fields: {
      id: {
        label: "ID utas",
        description: "ID utas yang ingin dimoderasi",
      },
      action: {
        label: "Tindakan",
        description:
          "dismiss = pulihkan utas dan hapus laporan, remove = sembunyikan permanen, ban = hapus utas dan blokir penulis",
      },
    },
    actions: {
      dismiss: "Abaikan laporan (pulihkan utas)",
      remove: "Hapus konten",
      banAuthor: "Hapus dan blokir penulis",
    },
    response: {
      patchId: { content: "ID utas" },
      patchStatus: { content: "Status baru" },
      patchReportCount: { content: "Jumlah laporan" },
      authorBanned: { content: "Penulis diblokir" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: { title: "Gangguan jaringan", description: "Koneksi gagal" },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Utas tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Utas gagal dimoderasi",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
      noAuthor: {
        title: "Penulis tidak terdaftar",
        description:
          "Utas ini dibuat oleh tamu, jadi tidak ada akun yang bisa diblokir",
      },
    },
    success: {
      title: "Konten dimoderasi",
      description: "Tindakan berhasil diterapkan",
    },
  },
};

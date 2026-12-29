import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Skill AI",
  tags: {
    moderation: "Moderasi",
  },
  get: {
    loading: "Memuat keahlian yang dilaporkan",
    retry: "Coba lagi",
    previous: "Sebelumnya",
    next: "Berikutnya",
    emptyPage: "Tidak ada laporan di halaman ini.",
    firstPage: "Buka halaman pertama",
    title: "Skill yang dilaporkan",
    titleShort: "Skill yang dilaporkan",
    description:
      "Tampilkan skill yang dilaporkan, diurutkan berdasarkan jumlah laporan",
    fields: {
      minReports: {
        label: "Laporan minimum",
        description:
          "Jumlah laporan minimum agar skill ditampilkan (bawaan: 1)",
      },
      limit: {
        label: "Batas",
        description: "Jumlah maksimum skill yang ditampilkan",
      },
      offset: {
        label: "Jumlah yang dilewati",
        description: "Jumlah skill yang dilewati saat berpindah halaman",
      },
    },
    response: {
      skills: {
        id: { content: "ID skill" },
        name: { content: "Nama" },
        ownerAuthorId: { content: "ID pemilik" },
        status: { content: "Status" },
        reportCount: { content: "Laporan" },
        voteCount: { content: "Suara" },
        trustLevel: { content: "Tingkat kepercayaan" },
        publishedAt: { content: "Waktu terbit" },
        updatedAt: { content: "Diperbarui pada" },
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
        title: "Perlu masuk",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada skill yang ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat skill yang dilaporkan",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
    success: {
      title: "Skill dimuat",
      description: "Skill yang dilaporkan berhasil dimuat",
    },
    empty: "Belum ada laporan untuk ditinjau.",
    action: {
      moderate: "Moderasi",
    },
    backButton: {
      label: "Kembali",
    },
  },
  patch: {
    actions: {
      hide: "Hapus dari katalog publik",
      clear: "Hapus laporan",
    },
    title: "Moderasi skill",
    titleShort: "Moderasi skill",
    description: "Sembunyikan skill yang dilaporkan atau kosongkan laporannya",
    fields: {
      id: {
        label: "ID skill",
        description: "ID skill yang akan dimoderasi",
      },
      action: {
        label: "Tindakan",
        description: "Pilih cara menangani laporan untuk keahlian ini.",
      },
    },
    response: {
      id: { content: "ID skill" },
      status: { content: "Status baru" },
      reportCount: { content: "Jumlah laporan" },
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Permintaan tidak valid",
      },
      network: { title: "Gangguan jaringan", description: "Koneksi gagal" },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu akses admin",
      },
      forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Skill tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memoderasi skill",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
      conflict: { title: "Konflik", description: "Terjadi konflik data" },
    },
    success: {
      title: "Skill selesai dimoderasi",
      description: "Tindakan berhasil diterapkan",
    },
  },
};

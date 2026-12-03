import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Vibe Sense",
  tags: {
    vibeSense: "vibe-sense",
  },

  list: {
    title: "Graf alur data",
    titleShort: "Graf",
    description: "Lihat semua graf yang bisa diakses pengguna saat ini",
    fields: {
      search: {
        label: "Cari",
        description: "Saring graf berdasarkan nama atau slug",
        placeholder: "Cari graf…",
      },
    },
    container: {
      title: "Graf",
      description: "Semua graf alur data",
    },
    response: {
      graphs: "Graf",
      graph: {
        id: "ID",
        slug: "Slug",
        name: "Nama",
        description: "Deskripsi",
        ownerType: "Jenis pemilik",
        ownerId: "ID pemilik",
        isActive: "Aktif",
        createdAt: "Waktu dibuat",
      },
    },
    success: {
      title: "Graf berhasil dimuat",
      description: "Daftar graf alur data berhasil dimuat",
    },
    errors: {
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melihat daftar graf",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat graf",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga saat memuat graf",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Graf tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik sumber daya",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal saat memuat graf",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum melanjutkan",
      },
    },
  },

  widget: {
    refresh: "Muat ulang",
    createGraph: "Graf baru",
    active: "Aktif",
    inactive: "Nonaktif",
    empty: "Belum ada graf. Buat graf alur data pertama Anda.",
    error: "Graf gagal dimuat. Coba lagi.",
    archive: "Arsipkan",
    delete: "Hapus",
    searchPlaceholder: "Cari berdasarkan nama, slug, atau deskripsi…",
    noMatchTitle: "Tidak ada graf yang cocok",
    noMatchHint: "Coba kata kunci lain",
    clearSearch: "Hapus pencarian",
    searchResults: "hasil untuk",
    stats: {
      total: "Jumlah graf",
      active: "Aktif",
      system: "Sistem",
      admin: "Admin",
    },
  },

  create: {
    title: "Buat graf",
    description: "Buat graf alur data baru",
    fields: {
      name: {
        label: "Nama",
        description: "Nama graf yang ditampilkan",
        placeholder: "Graf saya",
      },
      slug: {
        label: "Slug",
        description: "Pengenal unik (gunakan huruf kecil dan tanda hubung)",
        placeholder: "my-graph",
      },
      description: {
        label: "Deskripsi",
        description: "Deskripsi (opsional)",
        placeholder: "",
      },
      config: {
        label: "Pengaturan",
        description: "Konfigurasi DAG untuk graf",
      },
    },
    response: {
      id: "ID graf",
    },
    success: {
      title: "Graf berhasil dibuat",
      description: "Graf alur data berhasil dibuat",
    },
    errors: {
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk membuat graf",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal membuat graf",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga saat membuat graf",
      },
      validation: {
        title: "Validasi gagal",
        description: "Konfigurasi graf tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Data tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Slug graf sudah dipakai",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Permintaan jaringan gagal saat membuat graf",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan sebelum melanjutkan",
      },
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    products: "Produk",
    category: "Kategori",
    list: "Daftar",
  },
  get: {
    title: "Kategori",
    titleShort: "Kategori",
    description:
      "Lihat kategori produk milik perusahaan atau pemilik tertentu.",
    companyId: {
      label: "ID perusahaan",
      description: "Tampilkan hanya kategori milik perusahaan ini",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman (mulai dari 1)",
    },
    pageSize: {
      label: "Per halaman",
      description: "Jumlah hasil per halaman (maksimum 100)",
    },
    errors: {
      validation: {
        title: "Periksa formulir",
        description: "Periksa parameter penyaringan lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk melihat kategori",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat kategori ini",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan di server. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Kategori tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Kategori berhasil dimuat",
      description: "Kategori produk ditampilkan di bawah ini.",
    },
    response: {
      id: "ID kategori",
      name: "Nama kategori",
      parentId: "Kategori induk",
      sortOrder: "Urutan tampil",
      isActive: "Aktif",
      createdAt: "Dibuat",
      total: "Total",
    },
    widget: {
      addCategory: "Tambah kategori",
      active: "Aktif",
      inactive: "Nonaktif",
      emptyTitle: "Belum ada kategori",
      empty: "Kelompokkan produk agar katalog lebih mudah disaring.",
      back: "Kembali",
      count: "{{count}} kategori",
      columnName: "Kategori",
      columnOrder: "Urutan tampil",
      columnStatus: "Status",
      inParent: "Di {{parent}}",
    },
  },
};

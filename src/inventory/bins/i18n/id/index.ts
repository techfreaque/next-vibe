import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    warehouse: "gudang",
    bins: "lokasi-rak",
  },
  list: {
    title: "Tempat penyimpanan",
    titleShort: "Tempat penyimpanan",
    description:
      "Rak dan tempat di gudang Anda, supaya semua orang menemukan barangnya.",
    success: "Tempat penyimpanan dimuat",
    empty: "Belum ada tempat penyimpanan",
    back: "Kembali",
    createAction: "Tempat baru",
    statusInactive: "Nonaktif",
    emptyHint:
      "Beri setiap rak kode singkat seperti A-01. Lalu simpan batch di sana dan temukan lagi dengan mudah.",
  },
  create: {
    title: "Tempat penyimpanan baru",
    titleShort: "Tempat baru",
    description:
      "Beri rak kode singkat. Zona, lorong, dan rak membantu orang menemukannya.",
    success: "Tempat dibuat",
    createdNotice: "Lokasi rak {{code}} kini siap di gudang {{warehouseName}}.",
    submitAction: "Buat tempat",
    sectionTitle: "Di mana letaknya?",
    backToList: "Semua tempat",
    createAnother: "Buat lagi",
  },
  fields: {
    id: "ID lokasi rak",
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    warehouseName: "Gudang",
    warehouseCode: "Kode gudang",
    code: "Kode",
    zone: "Zona",
    aisle: "Lorong",
    shelf: "Rak",
    isActive: "Aktif",
    createdAt: "Dibuat pada",
    updatedAt: "Diperbarui pada",
    bins: "Tempat penyimpanan",
    total: "Total",
    location: "Lokasi",
    status: "Status",
    search: "Cari",
  },
  placeholders: {
    code: "mis. A-01-S2",
    zone: "mis. Ruang dingin",
    aisle: "mis. Lorong 01",
    shelf: "mis. Rak 2B",
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk mengakses lokasi rak gudang.",
    },
    validation: {
      title: "Detail lokasi rak tidak valid",
      description: "Periksa pilihan gudang dan kode lokasi rak.",
    },
    forbidden: {
      title: "Akses ditolak",
      description:
        "Anda tidak memiliki izin untuk mengelola lokasi rak perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Gudang atau lokasi rak yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Kode lokasi rak duplikat",
      description: "Lokasi rak dengan kode ini sudah ada di gudang terpilih.",
    },
    server: {
      title: "Kesalahan server",
      description: "Tidak dapat memproses lokasi rak gudang saat ini.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan tak terduga saat memproses lokasi rak.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Koneksi terputus saat memuat lokasi rak gudang.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description:
        "Anda memiliki perubahan yang belum disimpan di formulir ini.",
    },
  },
};

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    inventory: "inventaris",
    warehouse: "gudang",
    bins: "lokasi-rak",
  },
  list: {
    title: "Lokasi rak gudang",
    titleShort: "Lokasi rak",
    description:
      "Jelajahi lokasi penyimpanan fisik, zona, lorong, dan rak per gudang.",
    success: "Lokasi rak gudang dimuat",
    empty: "Belum ada lokasi penyimpanan yang dibuat untuk cakupan ini.",
    createAction: "Lokasi rak baru",
    back: "Kembali",
    allStatuses: "Semua status",
    activeOnly: "Hanya aktif",
    inactiveOnly: "Hanya nonaktif",
    pickCompany: "Pilih perusahaan untuk melihat lokasi rak gudang.",
    totalLabel: "Total lokasi rak",
    activeLabel: "Lokasi rak aktif",
    zonesLabel: "Zona berbeda",
    statusActive: "Aktif",
    statusInactive: "Nonaktif",
  },
  create: {
    title: "Buat lokasi rak gudang",
    titleShort: "Lokasi rak baru",
    description:
      "Tentukan kode lokasi rak dengan koordinat zona, lorong, dan rak opsional.",
    success: "Lokasi rak dibuat",
    createdNotice: "Lokasi rak {{code}} kini siap di gudang {{warehouseName}}.",
    submitAction: "Buat lokasi rak",
    sectionTitle: "Koordinat lokasi rak",
    backToList: "Semua lokasi rak",
    createAnother: "Buat lagi",
  },
  fields: {
    id: "ID lokasi rak",
    companyId: "Perusahaan",
    warehouseId: "Gudang",
    warehouseName: "Gudang",
    warehouseCode: "Kode gudang",
    code: "Kode lokasi rak",
    zone: "Zona",
    aisle: "Lorong",
    shelf: "Rak",
    isActive: "Aktif",
    createdAt: "Dibuat pada",
    updatedAt: "Diperbarui pada",
    bins: "Lokasi rak",
    total: "Total",
    location: "Lokasi",
    status: "Status",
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

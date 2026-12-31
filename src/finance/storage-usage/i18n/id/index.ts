import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    storageProjectedBytes: "Perkiraan penyimpanan dalam 12 bulan",
    storageProjectedCost: "Biaya penyimpanan per bulan dalam 12 bulan",
    storageCostNow: "Biaya penyimpanan per bulan saat ini",
    storageQuota: "Batas penyimpanan",
  },
  title: "Pemakaian penyimpanan dan biaya",
  titleShort: "Penyimpanan",
  description:
    "Lihat file yang disimpan perusahaan Anda dan perkirakan biaya penyimpanannya.",
  submit: "Perbarui laporan",
  success: "Penyimpanan dihitung",
  noPrice: "Biaya belum tersedia tanpa tarif",
  noFiles: "Belum ada file yang disimpan.",
  duplicateNote:
    "Salinan tambahan dalam lampiran aktif: {{count}} ({{size}}). Lampiran yang dihapus tetap memakai ruang hingga dihapus permanen.",
  unknown: "Tidak diketahui",
  loading: "Memuat laporan penyimpanan…",
  estimates: "Perkiraan biaya dan kapasitas",
  scope:
    "Ketiga kategori masuk dalam total. Laporan menghitung ukuran file tanpa cadangan dan ruang tambahan untuk basis data.",
  growthScope:
    "Bulan terakhir belum selesai. Laporan hanya menghitung file yang masih tersimpan saat pengukuran.",
  usage: "{{size}} · File: {{count}}",
  growthRow: "Ditambahkan: {{added}} ({{count}} file) · Tersimpan: {{total}}",
  fileRow: "{{store}} · {{date}} · {{size}}",
  utc: "{{time}} UTC",
  tags: {
    storage: "Penyimpanan",
    costs: "Biaya",
  },
  enums: {
    store: {
      originals: "Dokumen akuntansi asli",
      attachments: "Lampiran",
      deletedAttachments: "Lampiran yang dihapus (disimpan untuk jejak audit)",
    },
    quota: {
      noQuota: "Tanpa batas",
      ok: "Masih dalam batas",
      near: "Mendekati batas",
      over: "Melewati batas",
    },
  },
  fields: {
    snapshotAt: "Waktu pengukuran",
    currencyPlaceholder: "Mata uang perusahaan",
    moreOptions: "Tarif dan batas penyimpanan",
    companyId: "Perusahaan",
    pricePerGbMonth: "Harga per GiB per bulan",
    pricePerGbMonthHelp:
      "Masukkan tarif untuk memperkirakan biaya bulanan file dalam laporan.",
    priceCurrency: "Mata uang harga",
    priceCurrencyHelp: "Kosong: mata uang perusahaan.",
    quotaMb: "Batas penyimpanan (MiB)",
    quotaMbHelp:
      "Opsional. Memberi peringatan mulai 80 % dan menunjukkan kapan batas tercapai.",
    reportCompanyName: "Perusahaan",
    totalBytes: "Total tersimpan",
    totalFiles: "File",
    stores: "Ringkasan penyimpanan",
    store: "Jenis",
    files: "File",
    size: "Ukuran",
    duplicateBytes: "Salinan ganda",
    duplicateFiles: "File ganda",
    growth: "Penambahan bulanan pada file yang masih tersimpan",
    month: "Bulan",
    addedFiles: "File baru",
    addedBytes: "Bertambah",
    cumulativeBytes: "Tersimpan hingga bulan tersebut",
    averageMonthlyGrowthBytes:
      "Rata-rata pertambahan per bulan (6 bulan terakhir)",
    projectedBytes12Months: "Perkiraan 12 bulan lagi",
    monthlyCost: "Biaya per bulan saat ini",
    projectedMonthlyCost12Months: "Biaya per bulan 12 bulan lagi",
    usedPercent: "Batas terpakai",
    quotaStatus: "Batas",
    monthsUntilFull: "Bulan sampai batas tercapai",
    largestFiles: "File terbesar",
    filename: "File",
    storedAt: "Disimpan pada",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Ada nilai yang kosong atau tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat pemakaian penyimpanan.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Peran Anda di perusahaan ini tidak mengizinkannya.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan tersebut tidak ada di sini.",
    },
    server: {
      title: "Kesalahan server",
      description: "Perhitungan gagal. Coba lagi nanti.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Terjadi kesalahan. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Konflik",
      description: "Data berubah saat sedang dibaca. Coba lagi.",
    },
  },
};

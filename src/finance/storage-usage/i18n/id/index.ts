import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Pemakaian penyimpanan dan biaya",
  titleShort: "Penyimpanan",
  description:
    "Berapa ruang yang dipakai kuitansi, dokumen asli dan lampiran Anda, seberapa cepat bertambah dan berapa biayanya per bulan.",
  submit: "Tampilkan penyimpanan",
  success: "Penyimpanan dihitung",
  noPrice: "Isi harga",
  noFiles: "Belum ada file yang disimpan.",
  duplicateNote:
    "{{count}} lampiran adalah salinan identik dari file lain ({{size}}). Hapus dari datanya masing-masing untuk menghemat ruang.",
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
    currencyPlaceholder: "Mata uang perusahaan",
    moreOptions: "Opsi lainnya",
    companyId: "Perusahaan",
    pricePerGbMonth: "Harga per GB per bulan",
    pricePerGbMonthHelp:
      "Tarif penyedia penyimpanan Anda, termasuk backup. Kosong: hanya ukuran, tanpa biaya.",
    priceCurrency: "Mata uang harga",
    priceCurrencyHelp: "Kosong: mata uang perusahaan.",
    quotaMb: "Batas penyimpanan (MB)",
    quotaMbHelp:
      "Opsional. Memberi peringatan mulai 80 % dan menunjukkan kapan batas tercapai.",
    reportCompanyName: "Perusahaan",
    totalBytes: "Total tersimpan",
    totalFiles: "File",
    stores: "Per jenis",
    store: "Jenis",
    files: "File",
    size: "Ukuran",
    duplicateBytes: "Salinan ganda",
    duplicateFiles: "File ganda",
    growth: "Pertambahan per bulan",
    month: "Bulan",
    addedFiles: "File baru",
    addedBytes: "Bertambah",
    cumulativeBytes: "Total di akhir bulan",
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

import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tinjauan posting",
  description:
    "Tinjau jurnal aktif yang sudah diposting dan periksa tautan posting untuk faktur terbit serta tagihan yang disetujui atau lunas.",
  tag: "Tinjauan akuntansi",
  company: {
    label: "Perusahaan",
    description: "Pilih perusahaan yang postingannya ingin ditinjau.",
    choose: "Pilih perusahaan",
    empty:
      "Pilih perusahaan untuk meninjau entri jurnal dan tautan dokumennya.",
  },
  filters: {
    issue: "Masalah",
    all: "Semua masalah",
    matches: "Masalah yang cocok",
  },
  issues: {
    missingLines: "Baris jurnal kurang",
    invalidLegs: "Baris jurnal tidak valid",
    invoiceLink: "Tautan posting faktur",
    billLink: "Tautan posting tagihan",
  },
  reasons: {
    fewLines:
      "Jumlah baris jurnal kurang dari dua. Buka jurnal dan periksa sumber aslinya.",
    invalidLegs:
      "Minimal satu mata uang tidak seimbang, atau ada baris dengan nominal, akun, atau posisi yang tidak valid. Buka jurnal untuk memeriksa barisnya.",
    noBacklink:
      "Dokumen belum tertaut ke entri jurnal. Periksa sumbernya sebelum memposting atau mencatat pembayaran.",
    wrongPosting:
      "Jurnal yang tertaut tidak ada, berasal dari sumber lain, atau sudah tidak aktif. Tinjau riwayat posting dokumen ini.",
    controlLeg:
      "Jurnal yang tertaut memiliki saldo, mata uang, atau nominal kontrol yang tidak valid. Tinjau sumbernya sebelum mencatat pembayaran.",
  },
  columns: {
    record: "Catatan",
    date: "Tanggal catatan",
    reason: "Temuan tinjauan",
    counterparty: "Pihak lawan",
    open: "Buka catatan",
  },
  records: {
    journal: "Entri jurnal",
    invoice: "Faktur pelanggan",
    bill: "Tagihan pemasok",
    journalDate: "Tanggal jurnal",
    invoiceDate: "Faktur dibuat",
    billDate: "Tanggal tagihan",
    dateInfo: "{{label}} {{date}}",
    openJournal: "Buka jurnal",
    openInvoice: "Buka faktur",
    openBill: "Buka tagihan",
  },
  pagination: {
    pageLabel: "Halaman",
    pageSize: "Jumlah per halaman",
    totalPages: "Total halaman",
    previous: "Sebelumnya",
    next: "Berikutnya",
    pageInfo: "Halaman {{page}} dari {{total}}",
    firstPage: "Halaman pertama",
    emptyPage: "Halaman ini tidak memiliki baris",
  },
  widget: {
    loading: "Memuat tinjauan posting",
    empty: "Tidak ada masalah posting yang cocok",
    coverage:
      "Tinjauan mencakup jurnal asli yang aktif serta faktur terbit bernilai positif atau tagihan yang disetujui dan lunas.",
    back: "Kembali",
  },
  success: {
    title: "Tinjauan siap",
    description: "Pemeriksaan jurnal dan dokumen selesai.",
  },
  errors: {
    validation: {
      title: "Periksa filter laporan",
      description:
        "Gunakan filter masalah, halaman, dan jumlah per halaman yang valid.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk meninjau posting akuntansi.",
    },
    forbidden: {
      title: "Perusahaan tidak tersedia",
      description:
        "Anda tidak memiliki akses ke catatan akuntansi perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya yang diminta tidak ditemukan.",
    },
    server: {
      title: "Gagal memuat tinjauan posting",
      description: "Coba muat ulang laporannya.",
    },
    network: {
      title: "Koneksi tidak tersedia",
      description: "Periksa koneksi Anda lalu coba lagi.",
    },
    conflict: {
      title: "Konflik laporan",
      description: "Muat ulang lalu jalankan laporan kembali.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi atau hubungi dukungan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau batalkan perubahan sebelum keluar.",
    },
  },
};

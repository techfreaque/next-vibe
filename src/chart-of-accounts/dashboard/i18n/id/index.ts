import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    accounting: "Akuntansi",
  },
  title: "Dasbor akuntansi",
  get: {
    title: "Dasbor akuntansi",
    titleShort: "Dasbor",
    description:
      "Lihat tagihan yang belum lunas, saldo kas, laba, dan periode akuntansi berjalan.",
    companyId: {
      label: "Perusahaan",
      description: "Perusahaan yang datanya ingin ditampilkan di dasbor",
    },
    period: "Periode",
    selectCompany: {
      title: "Pilih perusahaan untuk memuat catatan akuntansinya.",
      message:
        "Pilih perusahaan di atas untuk melihat saldo, periode berjalan, dan pintasan akuntansi.",
      action: "Kelola perusahaan",
    },
    setup: {
      title: "Siapkan pembukuan",
      message:
        "Siapkan akun dan pengaturan pajak usaha Anda sebelum mencatat transaksi.",
      askAdmin: "Minta administrator perusahaan menyiapkan pembukuan.",
      action: "Mulai penyiapan",
    },
    actions: {
      newExpense: "Catat pengeluaran",
      newEntry: "Buat jurnal",
      createPeriod: "Buat periode",
    },
    groups: {
      daily: "Pekerjaan harian dan peninjauan",
      reports: "Laporan keuangan",
      setup: "Pengaturan dan ekspor",
    },
    links: {
      bills: "Tagihan",
      invoices: "Faktur",
      bank: "Rekonsiliasi bank",
      journalEntries: "Entri jurnal",
      postingReview: "Tinjau pembukuan",
      periods: "Periode",
      supplierEvidence: "Bukti dari pemasok",
      profitLoss: "Laba rugi",
      trialBalance: "Neraca saldo",
      balanceSheet: "Neraca",
      receivablesAging: "Umur piutang",
      payablesAging: "Umur utang",
      vatReturn: "Draf pelaporan PPN",
      taxReport: "Laporan pajak",
      statutoryStatements: "Laporan wajib menurut negara (draf)",
      journalExport: "Ekspor jurnal",
      chartOfAccounts: "Bagan akun",
      exchangeRates: "Kurs",
      companies: "Perusahaan",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk terlebih dahulu",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa isian Anda",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak memiliki akses ke perusahaan ini",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal memuat dasbor",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik data",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Dasbor dimuat",
      description: "Ringkasan akuntansi berhasil dimuat",
    },
  },
};

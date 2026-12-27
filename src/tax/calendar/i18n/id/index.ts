import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kalender Kewajiban Pajak",
  titleShort: "Kalender Pajak",
  description:
    "Jadwal tenggat pajak berdasarkan profil negara, pencocokan status pelaporan, dan tautan langsung ke layar draf.",
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan untuk menyusun kalender kewajiban pajak",
    placeholder: "Pilih perusahaan",
  },
  asOfDate: {
    label: "Tanggal Referensi",
    description: "Tanggal acuan perhitungan status tenggat (UTC)",
    placeholder: "TTTT-BB-HH",
  },
  horizonDays: {
    label: "Horizon (Hari)",
    description: "Jumlah hari ke depan untuk memproyeksikan kewajiban (30–400)",
    placeholder: "120",
  },
  tags: {
    tax: "Pajak",
    calendar: "Kalender Pajak",
    compliance: "Kepatuhan",
  },
  response: {
    company: "Perusahaan",
    country: "Profil Negara",
    genericProfile: "Profil pajak umum (perkiraan tenggat)",
    taxRegime: "Rezim Pajak",
    asOfDate: "Tanggal Referensi",
    horizonDays: "Horizon (Hari)",
    windowFrom: "Awal Jendela",
    windowTo: "Akhir Jendela",
    disclaimer: "Pernyataan Hukum",
    total: "Total Kewajiban",
    overdueCount: "Terlambat",
    dueSoonCount: "Segera jatuh tempo",
    upcomingCount: "Mendatang",
    preparedCount: "Disiapkan",
    filedCount: "Dilaporkan",
    id: "ID Kewajiban",
    kind: "Kewajiban",
    periodLabel: "Periode",
    periodFrom: "Awal Periode",
    periodTo: "Akhir Periode",
    statutoryDate: "Tanggal Hukum",
    dueDate: "Jatuh Tempo",
    shiftedFromWeekend: "Geser Akhir Pekan",
    daysUntilDue: "Hari Tersisa",
    status: "Status",
    filingId: "ID Pelaporan",
    submittedAt: "Dilaporkan Pada",
    receiptReference: "Referensi Tanda Terima",
    toolAlias: "Alat Aksi",
    formCode: "Formulir",
    ruleNote: "Aturan Hukum",
  },
  disclaimer:
    "Kalender perencanaan berdasarkan aturan hukum standar. Konfirmasikan perpanjangan, pilihan kuartalan, dan hari libur nasional dengan akuntan Anda.",
  kinds: {
    VAT_RETURN: "SPT PPN",
    VAT_CONTROL_STATEMENT: "Laporan Kontrol PPN",
    EC_SALES_LIST: "Daftar Penjualan UE",
    ANNUAL_INCOME_TAX: "SPT Tahunan PPh",
    FINANCIAL_STATEMENTS: "Laporan Keuangan Tahunan",
    QUARTERLY_TAX_ADVANCE: "Angsuran Pajak Kuartalan",
  },
  statuses: {
    OVERDUE: "Terlambat",
    DUE_SOON: "Segera Jatuh Tempo",
    PREPARED: "Disiapkan",
    UPCOMING: "Mendatang",
    FILED: "Dilaporkan",
  },
  widget: {
    back: "Kembali",
    selectCompany:
      "Pilih perusahaan untuk melihat kalender kewajiban pajaknya.",
    selectCompanyHint:
      "Tenggat menyesuaikan dengan profil negara dan rezim pajak aktif.",
    windowRange: "Rentang: {{from}} – {{to}}",
    disclaimerTitle: "Catatan Perencanaan",
    filterAll: "Semua ({{count}})",
    filterAction: "Perlu Tindakan ({{count}})",
    filterFiled: "Dilaporkan ({{count}})",
    colObligation: "Kewajiban",
    colPeriod: "Periode",
    colDueDate: "Jatuh Tempo",
    colStatus: "Status",
    colAction: "Tindakan",
    weekendShifted:
      "Tanggal {{statutory}} diundur karena jatuh pada akhir pekan.",
    daysOverdue: "Terlambat {{days}}",
    dueToday: "Jatuh tempo hari ini",
    filedOn: "Dilaporkan {{date}}",
    emptyFiltered: "Tidak ada kewajiban pajak yang sesuai dengan filter.",
    openDraft: "Buka Draf",
    openFilings: "Lihat Pelaporan",
    downloadCsv: "Unduh CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "Tersalin",
    copyFailed: "Gagal menyalin",
    horizonPreset: "{{days}} hari",
  },
  errors: {
    unauthorized: {
      title: "Tidak Diizinkan",
      description: "Masuk untuk melihat kalender kewajiban pajak.",
    },
    forbidden: {
      title: "Akses Ditolak",
      description:
        "Anda tidak memiliki izin untuk melihat kalender pajak perusahaan ini.",
    },
    validation: {
      title: "Parameter Tidak Valid",
      description:
        "Berikan perusahaan, tanggal, dan horizon valid antara 30 hingga 400 hari.",
    },
    notFound: {
      title: "Perusahaan Tidak Ditemukan",
      description: "Perusahaan yang diminta tidak ditemukan.",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan kalender pajak tidak dapat diselesaikan.",
    },
    server: {
      title: "Kesalahan Server",
      description: "Gagal menghitung kalender kewajiban pajak.",
    },
    network: {
      title: "Kesalahan Jaringan",
      description: "Tidak dapat menghubungi server.",
    },
    unknown: {
      title: "Kesalahan Tak Terduga",
      description: "Terjadi kesalahan tak terduga saat membuat kalender pajak.",
    },
    unsavedChanges: {
      title: "Perubahan Belum Disimpan",
      description: "Terdapat perubahan yang belum disimpan.",
    },
  },
  success: {
    title: "Kalender Pajak Dimuat",
    description: "Kewajiban pajak berhasil dihitung.",
  },
};

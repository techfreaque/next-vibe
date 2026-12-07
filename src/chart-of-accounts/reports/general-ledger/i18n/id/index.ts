import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Buku besar",
  titleShort: "Buku besar",
  description:
    "Setiap akun dengan saldo awal, setiap jurnal beserta dokumen sumbernya, dan saldo akhir.",
  tag: "Buku besar",
  company: {
    label: "Perusahaan",
    description: "Perusahaan yang pembukuannya ingin Anda lihat.",
    placeholder: "Pilih perusahaan",
  },
  currency: {
    label: "Mata uang",
    description:
      "Kosongkan untuk mata uang perusahaan. Dengan kode, hanya jurnal dalam mata uang itu yang tampil.",
  },
  dateFrom: {
    label: "Dari",
    description: "Hari pertama periode.",
  },
  dateTo: {
    label: "Sampai",
    description: "Hari terakhir periode.",
  },
  accountCodeFrom: {
    label: "Dari akun",
    description: "Nomor akun terkecil yang disertakan.",
  },
  accountCodeTo: {
    label: "Sampai akun",
    description: "Nomor akun terbesar yang disertakan.",
  },
  accountType: {
    label: "Jenis akun",
    description:
      "Tampilkan hanya aset, liabilitas, ekuitas, pendapatan, atau beban.",
  },
  accountTypes: {
    ASSET: "Aset",
    LIABILITY: "Liabilitas",
    EQUITY: "Ekuitas",
    REVENUE: "Pendapatan",
    EXPENSE: "Beban",
  },
  page: {
    label: "Halaman",
  },
  pageSize: {
    label: "Akun per halaman",
    description:
      "Jumlah akun per halaman, masing-masing dengan semua jurnalnya.",
  },
  columns: {
    code: "No. akun",
    account: "Akun",
    opening: "Saldo awal",
    debit: "Debit",
    credit: "Kredit",
    closing: "Saldo akhir",
    date: "Tanggal",
    entry: "Jurnal",
    source: "Dokumen sumber",
    partner: "Mitra",
    description: "Keterangan",
    balance: "Saldo",
  },
  totals: {
    accounts: "Akun",
    debits: "Total debit",
    credits: "Total kredit",
    balanced: "Debit sama dengan kredit",
  },
  widget: {
    back: "Kembali",
    selectCompany: "Pilih perusahaan untuk membuka buku besarnya.",
    loading: "Memuat buku besar",
    empty: "Tidak ada jurnal dan saldo pada periode ini.",
    noLines: "Tidak ada jurnal pada periode ini",
    openingRow: "Saldo awal",
    closingRow: "Saldo akhir",
    periodTotal: "Mutasi periode",
    balanced: "Debit dan kredit periode ini seimbang.",
    unbalanced: "Debit dan kredit selisih {{amount}}.",
    pageInfo: "Akun {{from}} sampai {{to}} dari {{total}}",
    previous: "Akun sebelumnya",
    next: "Akun berikutnya",
    openEntry: "Buka jurnal {{entry}}",
    openSource: "Buka dokumen sumber",
    downloadCsv: "Unduh CSV",
    copyCsv: "Salin CSV",
    copiedCsv: "CSV disalin",
    copyFailed: "Gagal menyalin",
    mixedCurrency:
      "Ada jurnal dalam beberapa mata uang tanpa nilai dalam mata uang perusahaan. Pilih satu mata uang.",
  },
  success: {
    title: "Buku besar siap",
    description: "Jurnal dan saldo periode ini sudah dimuat.",
  },
  errors: {
    validation: {
      title: "Periksa filter",
      description: "Pilih perusahaan dan periode yang valid.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat buku besar.",
    },
    forbidden: {
      title: "Tidak ada akses",
      description: "Anda tidak punya akses ke pembukuan perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Perusahaan atau akun tidak ditemukan.",
    },
    server: {
      title: "Buku besar gagal dimuat",
      description: "Muat ulang laporan.",
    },
    network: {
      title: "Tidak ada koneksi",
      description: "Periksa koneksi dan coba lagi.",
    },
    conflict: {
      title: "Beberapa mata uang",
      description:
        "Beberapa jurnal tidak punya nilai dalam mata uang perusahaan. Pilih satu mata uang.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi atau hubungi dukungan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum keluar.",
    },
  },
};

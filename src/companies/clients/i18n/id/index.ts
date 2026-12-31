import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    clients: "Klien",
  },
  get: {
    title: "Ringkasan klien",
    titleShort: "Klien",
    description:
      "Semua perusahaan yang pembukuannya Anda pegang: pos terbuka, pelaporan pajak yang jatuh tempo, dan status tutup buku. Buka satu baris untuk melihat tugas perusahaan itu.",
    success: "Klien dimuat",
    show: "Muat ulang",
    empty: "Tidak ada perusahaan",
    emptyHint:
      "Anda melihat perusahaan tempat Anda menjadi anggota. Minta klien mengundang Anda sebagai akuntan.",
  },
  fields: {
    search: "Cari",
    searchPlaceholder: "Nama perusahaan",
    onlyOpen: "Hanya yang punya pos terbuka",
    onlyOpenHint: "Sembunyikan perusahaan tanpa tugas.",
    clients: "Pekerjaan terbuka per klien",
    totals: "Total",
  },
  totals: {
    companies: "Perusahaan klien",
    withOpenItems: "{{count}} dengan pos terbuka",
    taxFilingsDue: "Pelaporan pajak jatuh tempo",
    documentsToBook: "Dokumen dan mutasi bank untuk dibukukan",
    periodsToClose: "Bulan untuk ditutup",
  },
  columns: {
    company: "Perusahaan",
    role: "Peran Anda",
    openItems: "Pos terbuka",
    overdueInvoices: "Faktur lewat tempo",
    billsToPay: "Tagihan untuk dibayar",
    toBook: "Untuk dibukukan",
    tax: "Pelaporan pajak",
    close: "Tutup buku",
  },
  tax: {
    none: "Tidak ada yang jatuh tempo",
    due: "{{count}} jatuh tempo, berikutnya {{date}}",
    count: "{{count}} jatuh tempo",
  },
  close: {
    open: "{{count}} bulan lalu masih terbuka",
    closedThrough: "Ditutup sampai {{period}}",
    none: "Belum ada bulan yang ditutup",
  },
  roles: {
    owner: "Pemilik",
    admin: "Admin",
    accountant: "Akuntan",
    member: "Anggota",
    viewer: "Hanya lihat",
  },
  errors: {
    validation: {
      title: "Periksa isian",
      description: "Beberapa kolom tidak valid.",
    },
    network: {
      title: "Masalah koneksi",
      description: "Permintaan tidak sampai ke server. Coba lagi.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat klien Anda.",
    },
    forbidden: {
      title: "Tidak diizinkan",
      description: "Anda tidak bisa membuka ringkasan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada hasil.",
    },
    server: {
      title: "Ringkasan gagal",
      description: "Ringkasan klien tidak bisa dimuat. Coba lagi.",
    },
    unknown: {
      title: "Terjadi kesalahan",
      description: "Ada kesalahan tak terduga. Coba lagi.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan Anda dulu.",
    },
    conflict: {
      title: "Sudah berubah",
      description: "Data berubah. Muat ulang lalu coba lagi.",
    },
  },
};

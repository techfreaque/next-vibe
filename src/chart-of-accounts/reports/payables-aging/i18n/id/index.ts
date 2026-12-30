import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Utang pemasok",
  titleShort: "Umur utang usaha",
  description:
    "Lihat utang kepada pemasok berdasarkan jumlah hari lewat jatuh tempo.",
  tag: "Umur utang usaha",
  company: {
    label: "Perusahaan",
    description: "Pilih perusahaan yang tagihan pemasoknya ingin ditinjau.",
    choose: "Pilih perusahaan",
    empty: "Pilih perusahaan untuk melihat utang kepada pemasok.",
  },
  currency: {
    label: "Mata uang",
    description:
      "Tampilkan tagihan dalam satu mata uang. Nilai tagihan tidak dikonversi.",
    default: "Mata uang perusahaan",
    codes: {
      EUR: "EUR",
      USD: "USD",
      PLN: "PLN",
      GBP: "GBP",
    },
  },
  asOf: {
    label: "Saldo per tanggal",
    description:
      "Kosongkan untuk utang hari ini. Dengan tanggal, Anda melihat utang di akhir hari itu, umurnya dihitung dari hari itu.",
  },
  agingDate: {
    label: "Tanggal acuan",
    description:
      "Tanggal acuan untuk menghitung sudah berapa hari tagihan lewat jatuh tempo.",
  },
  columns: {
    supplier: "Pemasok",
    vat: "Nomor registrasi PPN",
    current: "Belum jatuh tempo",
    days1to30: "1–30 hari",
    days31to60: "31–60 hari",
    days61to90: "61–90 hari",
    over90: "91+ hari",
    undated: "Tanpa tanggal jatuh tempo",
    total: "Total",
    billNumber: "Nomor tagihan",
    billDate: "Tanggal tagihan",
    dueDate: "Jatuh tempo",
    billAmount: "Jumlah dalam sen",
  },
  approved: {
    title: "Disetujui dan belum dibayar",
    empty: "Tidak ada tagihan yang disetujui dan belum lunas",
    emptyDescription:
      "Tagihan yang disetujui dan masih memiliki sisa pembayaran akan muncul di sini.",
  },
  received: {
    title: "Menunggu persetujuan",
    empty: "Tidak ada tagihan yang menunggu persetujuan",
    emptyDescription:
      "Tagihan yang baru diterima akan muncul di sini sampai disetujui.",
  },
  disputed: {
    title: "Dalam sengketa",
    empty: "Tidak ada tagihan dalam sengketa",
    emptyDescription:
      "Tagihan dalam sengketa tidak masuk ke total tagihan yang disetujui maupun yang menunggu persetujuan.",
  },
  widget: {
    nextDue: "Pembayaran pemasok berikutnya",
    nextDueTotal: "Sisa yang harus dibayar pada tanggal ini: {{amount}}",
    showBills: "Lihat tagihan",
    asOf: "Per {{date}}",
    back: "Kembali",
    loading: "Memuat utang pemasok",
    details: "Tagihan dari {{supplier}}",
    unknownSupplier: "Pemasok tidak diketahui",
    datedBill: "Tagihan tertanggal {{date}}",
    due: "Jatuh tempo {{date}}",
  },
  success: {
    title: "Utang pemasok berhasil dimuat",
    description: "Tagihan pemasok untuk perusahaan pilihan siap ditinjau.",
  },
  errors: {
    validation: {
      title: "Periksa filter laporan",
      description: "Pilih tanggal dan mata uang yang valid untuk laporan ini.",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Masuk untuk melihat utang pemasok.",
    },
    forbidden: {
      title: "Perusahaan tidak dapat diakses",
      description:
        "Anda tidak memiliki akses ke tagihan pemasok perusahaan ini.",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Sumber daya yang diminta tidak ditemukan.",
    },
    server: {
      title: "Gagal memuat utang pemasok",
      description: "Coba muat ulang laporan.",
    },
    network: {
      title: "Koneksi tidak tersedia",
      description: "Periksa koneksi, lalu coba lagi.",
    },
    conflict: {
      title: "Konflik laporan",
      description: "Segarkan halaman, lalu jalankan ulang laporan.",
    },
    unknown: {
      title: "Kesalahan tak terduga",
      description: "Coba lagi atau hubungi tim dukungan.",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan sebelum meninggalkan halaman.",
    },
  },
};

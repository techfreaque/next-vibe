import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posisi",
    positionNumberHelp: "Nomor posisi, misalnya 01.020.",
    section: "Bagian",
    sectionHelp: "Bagian tempat baris ini berada.",
    unit: "Satuan",
    unitHelp:
      "Satuan jumlah sebagai kode UN/ECE: H87 buah, HUR jam, DAY hari, MTR meter, MTK meter persegi, MTQ meter kubik, KGM kg, TNE ton, LTR liter, KMT km, SET set, LS borongan, C62 unit.",
  },
  category: "Penagihan",
  tags: {
    payment: "pembayaran",
    invoice: "faktur",
    lines: "baris",
  },
  post: {
    title: "Tambah baris faktur",
    titleShort: "Tambah baris",
    description: "Tambahkan satu baris ke draf faktur",
    form: {
      title: "Item",
      description: "Tentukan item yang akan ditagihkan",
    },
    response: {
      success: "Baris ditambahkan",
      message: "Pesan status",
      line: {
        currency: "Mata uang",
        title: "Detail baris",
        subtitle: "Baris faktur yang ditambahkan",
        id: "ID baris",
        invoiceId: "ID faktur",
        lineDescription: "Deskripsi",
        productId: "ID produk",
        quantity: "Kuantitas",
        unitPrice: "Harga satuan",
        taxRate: "Tarif pajak",
        taxAmount: "Jumlah pajak",
        lineTotal: "Total baris",
        sortOrder: "Urutan tampilan",
        createdAt: "Waktu dibuat",
        updatedAt: "Waktu diperbarui",
      },
    },
    errors: {
      unauthorized: {
        title: "Akses ditolak",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter item tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Faktur tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Faktur tidak berstatus draf",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Item sudah ditambahkan ke faktur",
    },
  },
  invoiceId: {
    label: "ID faktur",
    description: "Draf faktur tujuan untuk baris ini",
    placeholder: "Masukkan ID faktur",
  },
  description: {
    label: "Deskripsi",
    description: "Jelaskan isi baris ini",
    placeholder: "Misalnya pengembangan web selama 10 jam",
  },
  productId: {
    label: "ID produk",
    description: "Referensi produk opsional",
    placeholder: "Masukkan ID produk",
  },
  quantity: {
    label: "Kuantitas",
    description: "Jumlah unit",
    placeholder: "1",
  },
  unitPrice: {
    label: "Harga satuan",
    description:
      "Harga bersih per unit. Setelah memilih produk, kosongkan untuk memakai daftar harga pelanggan.",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Tarif pajak",
    description: "Tarif pajak dalam desimal (misalnya 0.23 untuk 23%)",
    placeholder: "0.00",
  },
  revenueAccountId: {
    label: "Akun pendapatan",
    description:
      "Membukukan nilai bersih baris ini ke akun ini. Kosong: akun pendapatan default perusahaan.",
    placeholder: "Akun pendapatan default",
  },
  dimensionId: {
    label: "Pusat biaya / proyek",
    description:
      "Pusat biaya, proyek, atau departemen tempat baris ini dihitung di laba rugi per dimensi.",
    placeholder: "Tanpa dimensi",
  },
  widget: {
    accounting: "Pembukuan",
    accountingHint:
      "Opsional. Isi hanya jika baris ini dibukukan ke akun lain atau milik pusat biaya atau proyek.",
    searchProduct: "Cari di katalog produk",
    searchPlaceholder: "Nama atau SKU…",
    searchButton: "Cari",
    clearProduct: "Kosongkan",
    noProductResults:
      "Tidak ada hasil yang cocok. Masukkan detail item di bawah.",
    orManual: "Atau isi secara manual",
    multiplier: "×",
    taxLabel: "pajak",
    manualTaxRate: "Tarif lain",
    linePreview: "Total baris",
    lineAdded: "Baris ditambahkan",
    addAnotherLine: "Tambah baris lagi",
    viewInvoice: "Lihat faktur",
    submit: "Tambah baris",
  },
};

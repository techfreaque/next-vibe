import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "pembayaran", bill: "tagihan", ap: "utang-usaha" },
  post: {
    title: "Tambah baris tagihan",
    titleShort: "Tambah baris",
    description: "Tambahkan item beban ke draf tagihan pemasok",
    form: {
      title: "Baris tagihan baru",
      description: "Masukkan rincian beban",
    },
    errors: {
      evidenceReview:
        "Tinjau dokumen pemasok asli sebelum mengubah alokasinya.",
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa semua kolom",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk menambahkan baris tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu peran Akuntan atau Admin",
      },
      conflict: {
        title: "Tagihan tidak dapat diubah",
        description: "Baris hanya dapat ditambahkan ke tagihan berstatus DRAF",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal menambahkan baris",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tagihan tidak ditemukan",
        description: "Tagihan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Masih ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Baris ditambahkan",
      description: "Baris beban sudah ditambahkan ke tagihan",
    },
    response: {
      success: "Berhasil",
      message: "Pesan",
      line: {
        currency: "Mata uang",
        title: "Detail baris",
        subtitle: "Item baris yang ditambahkan",
        id: "ID baris",
        billId: "ID tagihan",
        lineDescription: "Deskripsi",
        productId: "ID produk",
        quantity: "Jumlah",
        unitPrice: "Harga satuan",
        taxRate: "Tarif pajak",
        taxAmount: "Nominal pajak",
        lineTotal: "Total baris",
        expenseAccountId: "Akun beban",
        sortOrder: "Urutan",
        createdAt: "Dibuat",
        updatedAt: "Diperbarui",
      },
    },
  },
  billId: {
    label: "ID tagihan",
    description: "Tagihan tujuan untuk baris ini",
    placeholder: "UUID tagihan",
  },
  description: {
    label: "Deskripsi",
    description: "Barang atau jasa yang dibeli",
    placeholder: "Perlengkapan kantor",
  },
  productId: {
    label: "ID produk",
    description: "Referensi produk opsional",
    placeholder: "UUID produk",
  },
  quantity: {
    label: "Jumlah",
    description: "Jumlah unit",
    placeholder: "1",
  },
  unitPrice: {
    label: "Harga satuan",
    description: "Harga per unit",
    placeholder: "100.00",
  },
  taxRate: {
    label: "Tarif pajak",
    description: "Tarif PPN/pajak (0–1, mis. 0.19 untuk 19%)",
    placeholder: "0.19",
  },
  expenseAccountId: {
    label: "Untuk apa pengeluaran ini?",
    description: "Akun beban tujuan posting",
    placeholder: "Pilih akun beban",
  },
  dimensionId: {
    label: "Pusat biaya / proyek",
    description:
      "Pusat biaya, proyek, atau departemen yang menanggung biaya ini di laba rugi per dimensi.",
    placeholder: "Tanpa dimensi",
  },
  widget: {
    accounting: "Pembukuan",
    accountingHint:
      "Opsional. Isi hanya jika baris ini dibukukan ke akun lain atau milik pusat biaya atau proyek.",
    submit: "Tambah baris",
    searchProduct: "Cari produk",
    searchPlaceholder: "Nama produk atau SKU…",
    searchButton: "Cari",
    clearProduct: "Bersihkan",
    noProductResults: "Produk tidak ditemukan.",
    orManual: "atau isi manual",
    multiplier: "×",
    taxLabel: "pajak",
    linePreview: "Total baris (pratinjau)",
    addAnotherLine: "Tambah baris lain",
    viewBill: "Lihat tagihan",
  },
};

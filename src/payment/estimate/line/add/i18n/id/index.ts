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
  category: "Penawaran harga",
  tags: { payment: "pembayaran", estimate: "penawaran-harga", lines: "baris" },
  post: {
    title: "Tambah baris penawaran",
    titleShort: "Tambah baris",
    description: "Tambahkan satu baris ke penawaran harga",
    form: {
      title: "Tambah baris penawaran",
      description: "Tambahkan produk atau layanan ke penawaran ini",
    },
    response: {
      success: "Berhasil",
      message: "Pesan status",
      line: {
        currency: "Mata uang",
        title: "Item",
        subtitle: "Detail baris yang ditambahkan",
        id: "ID baris",
        estimateId: "ID penawaran",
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
        description: "Periksa detail item",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak diketahui",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Terjadi kesalahan jaringan",
      },
      forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
      notFound: {
        title: "Tidak ditemukan",
        description: "Penawaran tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Baris hanya dapat ditambahkan ke draf penawaran.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Baris ditambahkan",
      description: "Item sudah ditambahkan ke penawaran",
    },
  },
  estimateId: {
    label: "ID penawaran",
    description: "Penawaran tujuan untuk baris ini",
    placeholder: "UUID penawaran",
  },
  description: {
    label: "Deskripsi",
    description: "Deskripsi produk atau layanan",
    placeholder: "Misalnya pengembangan web selama 10 jam",
  },
  productId: {
    label: "ID produk",
    description: "Referensi produk opsional",
    placeholder: "UUID produk",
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
    placeholder: "0.23",
  },
  widget: {
    searchProduct: "Cari produk",
    searchPlaceholder: "Nama produk atau SKU...",
    searchButton: "Cari",
    clearProduct: "Kosongkan",
    noProductResults: "Tidak ada produk yang ditemukan.",
    orManual: "atau isi secara manual",
    multiplier: "×",
    taxLabel: "pajak",
    linePreview: "Total baris",
    addAnotherLine: "Tambah baris lagi",
    viewEstimate: "Kembali ke penawaran",
    submit: "Tambah baris",
  },
};

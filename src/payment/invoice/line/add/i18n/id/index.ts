import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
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
    description: "Harga per unit",
    placeholder: "0.00",
  },
  taxRate: {
    label: "Tarif pajak",
    description: "Tarif pajak dalam desimal (misalnya 0.23 untuk 23%)",
    placeholder: "0.00",
  },
  widget: {
    searchProduct: "Cari di katalog produk",
    searchPlaceholder: "Nama atau SKU…",
    searchButton: "Cari",
    clearProduct: "Kosongkan",
    noProductResults:
      "Tidak ada hasil yang cocok. Masukkan detail item di bawah.",
    orManual: "Atau isi secara manual",
    multiplier: "×",
    taxLabel: "pajak",
    linePreview: "Total baris",
    lineAdded: "Baris ditambahkan",
    addAnotherLine: "Tambah baris lagi",
    viewInvoice: "Lihat faktur",
    submit: "Tambah baris",
  },
};

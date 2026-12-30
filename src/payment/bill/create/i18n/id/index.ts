import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    payment: "Pembayaran",
    bill: "Tagihan",
    ap: "Utang usaha",
  },
  post: {
    title: "Tagihan pemasok baru",
    titleShort: "Tagihan pemasok baru",
    description: "Tambahkan berkas, pilih pemasok, lalu periksa total tagihan.",
    form: {
      title: "Tagihan pemasok baru",
      description: "Masukkan rincian tagihan yang diterima",
    },
    errors: {
      purchaseOrder:
        "Pesanan milik perusahaan, pemasok, atau mata uang lain, atau belum dikonfirmasi.",
      purchaseOrderLine: "Satu baris tagihan merujuk ke baris pesanan lain.",
      vendor: "Pilih pemasok aktif dari perusahaan ini.",
      supplier: "Masukkan nama pemasok atau pilih pemasok.",
      dates: "Masukkan tanggal tagihan dan jatuh tempo yang valid.",
      amounts:
        "Periksa nilai tiap baris dan pastikan total tagihan masih dalam batas yang didukung.",
      expenseAccount: "Pilih akun beban aktif dari perusahaan ini.",

      validation: {
        title: "Kesalahan validasi",
        description: "Periksa semua isian, lalu coba lagi",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membuat tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Tindakan ini memerlukan peran akuntan atau admin",
      },
      conflict: {
        title: "Konflik",
        description:
          "Sudah ada tagihan dengan pemasok dan nomor faktur ini. Periksa tagihan tersebut sebelum membuat yang baru.",
      },
      server: {
        title: "Kesalahan server",
        description: "Tagihan gagal dibuat. Coba lagi.",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Periksa koneksi, lalu coba lagi",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan dibuat",
      description: "Tagihan pemasok berhasil dicatat",
    },
    widget: {
      more: "Lainnya",
      original: "Berkas tagihan (opsional)",
      chooseOriginal: "Pilih berkas atau foto",
      replaceOriginal: "Pilih berkas lain",
      viewOriginal: "Lihat berkas tagihan",
      originalHint:
        "Letakkan PDF, XML, JPG, atau PNG hingga {{size}} MB di sini, atau isi tagihan di bawah.",
      originalError:
        "Pilih PDF, XML, JPG, atau PNG hingga {{size}} MB dengan nama berkas yang valid.",
      removeOriginal: "Hapus berkas",
      originalNumber:
        "Isi nomor tagihan agar berkas tersimpan bersama tagihan.",
      linePlaceholder: "Apa yang dibeli?",
      supplierMissing: "Pilih siapa yang mengirim tagihan ini.",
      supplier: "Pemasok",
      dates: "Tanggal dan mata uang",
      items: "Rincian tagihan",
      itemsDescription:
        "Rincian ini opsional. Masukkan tarif PPN dalam bentuk desimal dari 0 sampai 1.",
      itemsHint: "Tambahkan barang atau jasa yang tercantum pada tagihan ini.",
      item: "Deskripsi",
      quantity: "Jumlah",
      unitPrice: "Harga per unit sebelum pajak",
      category: "Pengeluaran ini untuk apa?",
      categoryPlaceholder: "Pilih kategori (opsional)",
      manualTaxRate: "Tarif lain",
      taxRate: "PPN %",
      lineTotal: "Total per baris",
      addItem: "Tambah baris",
      removeItem: "Hapus baris",
      supplierTotalReview:
        "Bandingkan total ini dengan faktur pemasok. Jika berbeda, periksa dokumen aslinya sebelum menyimpan.",
      summary: "Ringkasan tagihan",
      net: "Neto",
      tax: "PPN",
      total: "Total",
      chooseVendor: "Pilih pemasok",
      vendorSource: "Dari direktori pemasok",
      terms: "Gunakan ketentuan pemasok",
      manualVendor: "Masukkan pemasok secara manual",
      selectCompanyFirst:
        "Pilih perusahaan sebelum memilih pemasok dari direktori.",

      back: "Kembali",
      submit: "Simpan draf",
      viewButton: "Lihat tagihan",
      addAnotherButton: "Tambah lagi",
    },
    response: {
      id: "ID tagihan",
      companyId: "ID perusahaan",
      supplierName: "Pemasok",
      billNumber: "Nomor tagihan",
      billDate: "Tanggal tagihan",
      dueDate: "Jatuh tempo",
      currency: "Mata uang",
      subtotal: "Subtotal",
      taxAmount: "Pajak",
      total: "Total",
      status: "Status",
      createdAt: "Dibuat",
      updatedAt: "Diperbarui",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Dibayar",
      DISPUTED: "Disengketakan",
      VOIDED: "Dibatalkan",
    },
  },
  companyId: {
    label: "Perusahaan",
    description: "Perusahaan yang menerima tagihan ini",
    placeholder: "UUID perusahaan",
  },
  purchaseOrderId: {
    label: "Pesanan pembelian",
    description:
      "Hubungkan tagihan ke pesanan agar dicocokkan dengan barang yang diterima.",
  },
  vendorId: {
    label: "Pilih pemasok",
    description: "Dari direktori pemasok",
  },
  supplierName: {
    label: "Nama pemasok",
    description: "Nama pemasok yang mengirim tagihan ini",
    placeholder: "Acme GmbH",
  },
  supplierVatNumber: {
    label: "Nomor PPN pemasok",
    description: "Nomor identifikasi PPN atau pajak pemasok",
    placeholder: "DE123456789",
  },
  billNumber: {
    label: "Nomor tagihan",
    description: "Nomor referensi faktur atau tagihan dari pemasok",
    placeholder: "INV-2024-001",
  },
  billDate: {
    label: "Tanggal tagihan",
    description: "Tanggal penerbitan tagihan",
    placeholder: "Pilih tanggal tagihan",
  },
  dueDate: {
    label: "Jatuh tempo",
    description: "Tanggal jatuh tempo pembayaran",
    placeholder: "Pilih tanggal",
  },
  currency: {
    code: "{{code}}",
    label: "Mata uang",
    description: "Mata uang tagihan",
    placeholder: "EUR",
  },
  notes: {
    label: "Catatan",
    description: "Catatan internal untuk tagihan ini",
    placeholder: "Catatan opsional",
  },
};

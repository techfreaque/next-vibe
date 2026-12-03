import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineRounding: "Pembulatan per baris",
  category: "Penawaran",
  tags: { payment: "payment", estimate: "estimate" },
  post: {
    title: "Lihat penawaran",
    titleShort: "Lihat penawaran",
    description: "Lihat satu penawaran beserta seluruh rinciannya",
    form: {
      title: "Lihat penawaran",
      description: "Lihat satu penawaran beserta seluruh rinciannya",
    },
    response: { success: "Berhasil", message: "Pesan status" },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan server internal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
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
        description: "Tindakan ini tidak tersedia pada status saat ini",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Penawaran beserta seluruh rinciannya tersedia",
    },
  },
  estimateId: {
    label: "ID penawaran",
    description: "Penawaran yang ingin diproses",
  },
  widget: {
    itemColumn: "Item",
    lineActions: "Tindakan",
    removeLine: "Hapus",
    removeLineNamed: "Hapus baris {{description}}",
    send: "Tandai sudah dikirim",
    terms: "Ketentuan",
    noItems: "Penawaran ini belum berisi item.",
    addLine: "Tambah baris",
    accept: "Catat penerimaan",
    decline: "Catat penolakan",
    openInvoice: "Buka faktur",
    back: "Kembali",
    submit: "Cari penawaran",
    estimateNumber: "Penawaran",
    valid: "Berlaku hingga",
    customer: "Pelanggan",
    lineItems: "Rincian item",
    description: "Deskripsi",
    qty: "Jumlah",
    unitPrice: "Harga satuan",
    tax: "Pajak",
    total: "Total",
    subtotal: "Subtotal",
    sendEstimate: "Kirim",
    acceptEstimate: "Terima",
    declineEstimate: "Tolak",
    convertToInvoice: "Ubah menjadi faktur",
    duplicate: "Duplikat",
    status: {
      draft: "Draf",
      sent: "Terkirim",
      accepted: "Diterima",
      declined: "Ditolak",
      expired: "Kedaluwarsa",
      converted: "Sudah dikonversi",
    },
  },
};

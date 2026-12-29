import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Penawaran harga",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran harga",
    invoice: "faktur",
  },
  post: {
    title: "Buat faktur dari penawaran",
    titleShort: "Buat faktur",
    description: "Buat draf faktur dari penawaran yang sudah diterima",
    form: {
      title: "Buat faktur",
      description: "Ubah penawaran ini menjadi faktur",
    },
    response: {
      success: "Faktur dibuat dari penawaran",
      message: "Pesan status",
      invoiceId: "ID faktur yang dibuat",
    },
    errors: {
      orderExists:
        "Belum ada yang bisa ditagih dari pesanan {{orderNumber}}: barang ditagih setelah dikirim. Buka pesanan untuk melihat sisanya.",
      reconcile:
        "Jumlah item tersimpan tidak cocok dengan total penawaran. Duplikat penawaran untuk memeriksa dan memperbaiki drafnya.",
      unauthorized: {
        title: "Perlu autentikasi",
        description: "Autentikasi diperlukan",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Kesalahan internal pada server",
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
        description:
          "Faktur hanya dapat dibuat dari penawaran yang sudah dikirim atau diterima.",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Faktur sudah dibuat dari penawaran",
    },
  },
  estimateId: {
    label: "ID penawaran",
    description: "Penawaran yang akan dijadikan faktur",
  },
  widget: {
    back: "Kembali",
    submit: "Buat faktur",
    converted: "Faktur dibuat dari penawaran ini.",
    savedDraftNumber: "Draf faktur #{{number}} dibuat",
    savedDraft: "Draf faktur dibuat",
    convertedNumber: "Dibuat dari penawaran {{number}}.",
    viewInvoice: "Buka draf faktur",
    convertNote:
      "Sistem akan membuat draf faktur dengan item yang sama dan menandai bahwa penawaran sudah dijadikan faktur.",
  },
};

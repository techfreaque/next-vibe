import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  lineShape: {
    positionNumber: "Posisi",
    section: "Bagian",
    unit: "Satuan",
  },
  category: "Penawaran",
  tags: {
    payment: "pembayaran",
    estimate: "penawaran",
  },
  get: {
    title: "Penawaran Anda",
    titleShort: "Penawaran",
    description: "Baca penawaran lalu terima atau tolak secara online",
    response: {
      id: "ID penawaran",
      estimateNumber: "Nomor penawaran",
      status: "Status",
      canRespond: "Menunggu jawaban Anda",
      companyName: "Dari",
      companyEmail: "Email kontak",
      customerName: "Untuk",
      title: "Perihal",
      currency: "Mata uang",
      validUntil: "Berlaku sampai",
      sentAt: "Dikirim pada",
      notes: "Catatan",
      terms: "Syarat",
      subtotal: "DPP",
      taxAmount: "PPN",
      total: "Total",
      acceptedName: "Diterima oleh",
      acceptedAt: "Diterima pada",
      declineReason: "Alasan penolakan",
      declinedAt: "Ditolak pada",
      lineId: "ID baris",
      lineDescription: "Uraian",
      quantity: "Jml",
      unitPrice: "Harga satuan",
      taxRate: "Tarif pajak",
      lineTotal: "Jumlah",
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Tindakan ini perlu login",
      },
      validation: {
        title: "Periksa isian",
        description: "Beberapa kolom kosong atau tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Ada masalah di sistem kami. Coba lagi dalam satu menit",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi sesuatu yang tidak terduga",
      },
      network: {
        title: "Masalah koneksi",
        description: "Periksa koneksi internet lalu coba lagi",
      },
      forbidden: {
        title: "Tautan tidak valid",
        description:
          "Tautan penawaran ini salah atau tidak lengkap. Gunakan tautan dari email",
      },
      notFound: {
        title: "Penawaran tidak ditemukan",
        description: "Penawaran ini tidak ada atau belum dikirim",
      },
      conflict: {
        title: "Penawaran sudah dijawab",
        description: "Penawaran ini tidak bisa diubah lagi",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Penawaran",
      description: "Penawaran Anda",
    },
  },
  estimateId: {
    label: "Penawaran",
    description: "Penawaran yang dibuka tautan ini",
  },
  token: {
    label: "Kode akses",
    description: "Kode dari tautan di email penawaran",
  },
  widget: {
    submit: "Buka penawaran",
    quote: "Penawaran",
    preparedFor: "Untuk",
    respondHint:
      "Terima penawaran untuk memesan, atau tolak dan beri tahu kami alasannya.",
    accept: "Terima penawaran",
    decline: "Tolak",
    accepted: "Anda telah menerima penawaran ini.",
    acceptedBy: "Diterima oleh {{name}} pada {{date}}.",
    declined: "Anda telah menolak penawaran ini.",
    declinedOn: "Ditolak pada {{date}}.",
    expired: "Penawaran ini sudah kedaluwarsa.",
    expiredContact: "Perlu penawaran baru? Kirim email ke {{email}}.",
  },
};

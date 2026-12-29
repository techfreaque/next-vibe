import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  opsMail: {
    refunded: "Pengembalian dana sebesar {{amount}} telah dikonfirmasi.",
    disputed: "Sengketa pembayaran kartu sebesar {{amount}} telah dicatat.",
    action: "Yang perlu dilakukan",
    disputeNext: "Periksa sengketa dan batas waktu untuk menanggapi.",
    noticeNext: "Periksa apakah pelanggan sudah menerima pemberitahuan.",
    done: "Pengembalian dana sudah dicatat. Tidak ada tindakan lanjutan.",
    trigger: "Pemicu",
    provider: "Penyedia",
    amount: "Jumlah",
    fees: "Biaya pemrosesan awal yang tetap dipotong",
    disputeFees: "Biaya peringatan penerbit kartu dan sengketa",
    providerReason: "Alasan dari penyedia",
    risk: "Risiko",
    signals: "Sinyal",
    hold: "Alasan keputusan penangguhan",
    customerMail: "Email untuk pelanggan",
    reference: "Referensi",
    payment: "Pembayaran",
    case: "Kasus",
    dossier: "Berkas kasus",
    unavailable: "tidak tersedia",
    none: "tidak ada catatan",
    issuerDispute: "sengketa dari penerbit kartu",
    manual: "pengembalian dana untuk perlindungan oleh admin",
    blockedCard:
      "pengembalian dana otomatis setelah cocok dengan akun yang kartunya diblokir",
    riskRule: "pengembalian dana otomatis menurut aturan risiko",
    issuerAlert:
      "pengembalian dana otomatis setelah peringatan dari penerbit kartu",
    automatic: "pengembalian dana otomatis oleh penyedia",
    admin: "pengembalian dana oleh admin",
    duplicate:
      "pengembalian dana otomatis atas pembayaran ganda setelah pergantian kartu",
    standard: "pengembalian dana oleh penyedia",
    flagged:
      "Pengembalian dana otomatis: penerbit kartu atau pelanggan melaporkan {{payment}} di pusat penyelesaian sengketa",
    thisPayment: "pembayaran ini",
    otherPayment: "pembayaran {{id}} dari pelanggan yang sama",
    sent: "terkirim",
    pending: "tertunda",
    unconfirmed: "belum terkonfirmasi",
    providerUnknown: "status pengiriman penyedia tidak diketahui",
    notSent: "tidak dikirim",
  },
  title: "Tinjau pengembalian dana Stripe",
  titleShort: "Pengembalian dana",
  description:
    "Cari pembayaran, lalu tinjau pengembalian sebagian atau seluruh sisa dana sebelum memprosesnya.",
  category: "Pengembalian dana",

  tags: {
    refund: "Pengembalian dana",
    transaction: "Transaksi",
  },

  success: {
    created: "Pengembalian dana berhasil diproses",
  },

  reason: {
    requestedByCustomer: "Atas permintaan pelanggan",
  },

  form: {
    title: "Formulir pengembalian dana",
    description: "Isi detail pengembalian dana",
    fields: {
      transactionId: {
        label: "ID transaksi",
        description: "ID transaksi yang dananya akan dikembalikan",
        placeholder: "Masukkan ID transaksi",
      },
      amount: {
        label: "Jumlah pengembalian dana",
        description:
          "Opsional, nominal pengembalian sebagian dalam mata uang transaksi",
        placeholder: "Masukkan jumlah",
      },
      reason: {
        label: "Alasan pengembalian dana",
        description: "Alasan dana dikembalikan",
        placeholder: "Masukkan alasan",
      },
      confirmationId: {
        label: "ID konfirmasi",
        description:
          "Jika tidak ada jawaban, ulangi permintaan dengan ID yang sama: dana hanya dikembalikan sekali.",
      },
      metadata: {
        label: "Metadata",
        description: "Metadata tambahan pengembalian dana",
        placeholder: "Masukkan metadata dalam format JSON",
      },
    },
  },

  widget: {
    transactionDetails: "Transaksi tersimpan",
    customerEmail: "Email pelanggan",
    customerId: "ID pelanggan",
    originalAmount: "Tagihan awal",
    chooseTransaction: "Cari pembayaran",
    enterTransaction:
      "Buka pembayaran di menu Transaksi untuk memeriksa tagihan dan jumlah yang akan dikembalikan.",
    transactionDate: "Tanggal penagihan",
    lookupLoading: "Memuat transaksi tersimpan",
    transactionMissing: "Transaksi tidak ditemukan",
    lookupFailed: "Transaksi gagal dimuat",
    retryLookup: "Cari lagi",
    amountExceedsCharge: "Masukkan jumlah yang tidak melebihi tagihan awal.",
    confirmRemaining: "Stripe akan mengembalikan sisa dana dalam {{currency}}.",
    confirmAmount: "Pengembalian sebagian: {{amount}} ({{currency}}).",
    title: "Tinjau pengembalian dana Stripe",
    amountHelp:
      "Masukkan nominal untuk mengembalikan sebagian dana. Untuk mengembalikan seluruh sisanya, pilih Tinjau sisa dana.",
    review: "Tinjau pengembalian sebagian",
    reviewRemaining: "Tinjau sisa dana",
    reasonRequired: "Masukkan alasan pengembalian dana.",
    validPartialAmount:
      "Masukkan jumlah lebih dari nol dengan maksimal dua angka desimal.",
    confirmTitle: "Konfirmasi pengembalian dana Stripe",
    confirmDescription:
      "Stripe akan mengembalikan dana untuk pembayaran {{email}}. Konfirmasi ini memindahkan dana.",
    confirm: "Kembalikan dana",
    cancel: "Batal",
  },

  post: {
    title: "Proses pengembalian dana",
    description: "Proses pengembalian dana untuk pembayaran",
    response: {
      success: "Pengembalian dana berhasil diproses",
      message: "Pesan status",
      refund: {
        title: "Detail pengembalian dana",
        description: "Informasi pengembalian dana yang sudah diproses",
        id: "ID pengembalian dana",
        userId: "ID pengguna",
        transactionId: "ID transaksi",
        stripeRefundId: "ID pengembalian dana Stripe",
        amount: "Jumlah pengembalian dana",
        currency: "Mata uang",
        status: "Status pengembalian dana",
        reason: "Alasan pengembalian dana",
        createdAt: "Waktu dibuat",
        updatedAt: "Waktu diperbarui",
      },
    },
    errors: {
      validation: {
        title: "Data tidak valid",
        description: "Parameter pengembalian dana tidak valid",
        ineligible:
          "Transaksi ini tidak memenuhi syarat pengembalian dana melalui Stripe.",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Izin ditolak",
      },
      notFound: {
        detail: "Transaksi dengan ID {{transactionId}} tidak ditemukan",
        title: "Tidak ditemukan",
        description: "Transaksi tidak ditemukan",
      },
      server: {
        detail: "Pengembalian dana gagal diproses: {{error}}",
        noPaymentIntent:
          "Dana tidak bisa dikembalikan karena transaksi ini tidak tertaut ke pembayaran Stripe",
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gangguan koneksi jaringan",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      conflict: {
        title: "Konflik",
        description: "Terdeteksi konflik pengembalian dana",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Berhasil",
      description: "Pengembalian dana berhasil diproses",
    },
  },
};

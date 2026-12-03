import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: { payment: "payment", bill: "bill", ap: "accounts-payable" },
  post: {
    title: "Bayar tagihan",
    titleShort: "Bayar tagihan",
    description:
      "Tandai tagihan yang disetujui sebagai lunas dan bukukan jurnal pembayarannya",
    billId: {
      label: "Tagihan",
      description: "Tagihan yang akan ditandai lunas",
    },
    errors: {
      approvalPosting:
        "Bukukan jurnal persetujuan tagihan ini sebelum mencatat pembayaran.",
      paymentAccount: "Pilih akun bank atau kas yang aktif di perusahaan ini.",
      paymentPosting:
        "Periksa tanggal pembayaran, mata uang perusahaan, dan akun pembukuan.",
      validation: {
        title: "Kesalahan validasi",
        description: "Masukan tidak valid",
      },
      unauthorized: {
        title: "Belum masuk",
        description: "Masuk untuk membayar tagihan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu peran akuntan atau admin",
      },
      conflict: {
        title: "Tagihan tidak bisa dibayar",
        description:
          "Hanya tagihan yang sudah disetujui yang bisa ditandai lunas.",
      },
      server: {
        title: "Kesalahan server",
        description: "Gagal mencatat pembayaran",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Periksa koneksi Anda",
      },
      notFound: {
        title: "Tagihan tidak ditemukan",
        description: "Tagihan ini tidak ada",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
    },
    success: {
      title: "Tagihan lunas",
      description: "Tagihan sudah ditandai lunas",
    },
    response: {
      status: "Status",
      paidAt: "Dibayar pada",
    },
    widget: {
      back: "Kembali",
      details: "Rincian pembayaran",
      loadingBill: "Memuat tagihan…",
      retry: "Coba lagi",
      submit: "Tandai lunas",
      paymentRecorded: "Pembayaran tercatat",
    },
  },
  enums: {
    billStatus: {
      DRAFT: "Draf",
      RECEIVED: "Diterima",
      APPROVED: "Disetujui",
      PAID: "Lunas",
      DISPUTED: "Disengketakan",
    },
  },
  accountNodeId: {
    label: "Akun bank atau kas",
    description: "Kosongkan untuk memakai akun pembayaran bawaan.",
  },
  paidAt: {
    label: "Tanggal pembayaran",
    description: "Tanggal saat pembayaran dilakukan",
    placeholder: "2024-01-31",
  },
};

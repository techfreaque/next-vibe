import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    vibeSense: "vibe-sense",
  },
  enums: {
    kind: {
      all: "Semua",
      pack: "Paket kredit",
      subscription: "Langganan (baru dan perpanjangan)",
      newSubscription: "Langganan baru",
      renewal: "Perpanjangan",
    },
    provider: {
      all: "Semua pemroses",
      stripe: "Stripe",
      nowpayments: "NOWPayments",
    },
  },
  post: {
    title: "Pendapatan (USD)",
    titleShort: "Pendapatan",
    description:
      "Lihat uang yang diterima per interval dalam perkiraan USD (EUR dan PLN memakai kurs tetap). Mencakup pembayaran berhasil, termasuk yang kemudian dikembalikan, kecuali dari akun admin. Saring menurut pembelian dan pemroses pembayaran.",
    fields: {
      resolution: {
        label: "Resolusi",
        description: "Interval waktu perhitungan",
      },
      range: {
        label: "Rentang",
        description: "Rentang waktu yang ditelusuri",
      },
      lookback: {
        label: "Data sebelum rentang",
        description: "Jumlah interval tambahan sebelum awal rentang",
      },
      result: {
        label: "Pendapatan (USD)",
        description: "Deret waktu keluaran",
      },
      meta: {
        label: "Metadata",
        description: "Metadata eksekusi node",
      },
      kind: {
        label: "Jenis pembelian",
        description:
          "Paket kredit, langganan (baru dan perpanjangan), atau keduanya",
      },
      provider: {
        label: "Pemroses pembayaran",
        description: "Stripe, NOWPayments, atau keduanya",
      },
    },
    success: {
      title: "Pendapatan berhasil dihitung",
      description: "Deret pendapatan tersedia",
    },
    errors: {
      unauthorized: {
        title: "Autentikasi diperlukan",
        description: "Autentikasi diperlukan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Perlu akses admin",
      },
      server: {
        title: "Kesalahan server",
        description: "Kueri gagal",
      },
      unknown: {
        title: "Kesalahan tidak diketahui",
        description: "Terjadi kesalahan tak terduga",
      },
      validation: {
        title: "Validasi gagal",
        description: "Parameter permintaan tidak valid",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Konflik",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Permintaan melalui jaringan gagal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Simpan perubahan terlebih dahulu",
      },
    },
  },
};

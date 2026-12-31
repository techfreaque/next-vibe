import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    purchasing: "Pembelian",
  },
  get: {
    title: "Angka pembelian",
    titleShort: "Angka",
    description:
      "Pembayaran ke pemasok, pesanan terbuka dan pengiriman, sebagai angka untuk dasbor.",
    fields: {
      companyId: {
        label: "Perusahaan",
        description: "Perusahaan yang data pembayarannya ingin ditampilkan",
      },
      range: "Periode",
      figures: "Hanya angka ini",
    },
    figures: {
      paidToSuppliers: {
        label: "Dibayar ke pemasok",
        description: "Pembayaran bank yang cocok dengan pemasok",
      },
      paymentsWithoutBill: {
        label: "Pembayaran tanpa tagihan",
        description: "Pembayaran bank ke pemasok yang belum punya tagihan",
      },
      topSuppliers: {
        label: "Pemasok terbesar",
      },
      draftOrders: {
        label: "Draf pesanan pembelian",
      },
      confirmedOrders: {
        label: "Pesanan pembelian terkonfirmasi",
      },
      ordersToReceive: {
        label: "Menunggu pengiriman",
        description:
          "Pesanan terkirim atau dikonfirmasi yang barangnya belum lengkap",
      },
      lateDeliveries: {
        label: "Pengiriman pemasok yang terlambat",
      },
      activeSuppliers: {
        label: "Pemasok aktif",
      },
      openOrderValue: {
        label: "Belum diterima, termasuk pajak",
        description:
          "Yang masih harus dikirim dari pesanan terkirim dan dikonfirmasi",
      },
      upcomingDeliveries: {
        label: "Pengiriman mendatang",
      },
      supplierPerformanceRanking: "Peringkat pemasok",
      supplierPerformanceByMonth: "Kinerja pemasok per bulan",
      supplierReliability: {
        label: "Keandalan pemasok",
        description:
          "Pengiriman tepat waktu dan lengkap 12 bulan terakhir, yang terlemah dulu",
      },
    },
    payments: {
      one: "1 pembayaran",
      many: "{{count}} pembayaran",
    },
    dueSoon: {
      one: "1 dijadwalkan dalam 7 hari",
      many: "{{count}} dijadwalkan dalam 7 hari",
    },
    columns: {
      supplier: "Pemasok",
      bills: "Tagihan",
      withoutBill: "Tanpa tagihan",
      paid: "Dibayar",
      billed: "Ditagih",
      order: "Pesanan",
      expected: "Perkiraan tiba",
      total: "Belum diterima, termasuk pajak",
    },
    late: "Terlambat",
    links: {
      orders: "Semua pesanan pembelian",
      suppliers: "Pemasok",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Gangguan koneksi jaringan",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya anggota perusahaan ini yang dapat mengaksesnya",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Perusahaan tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Data dasbor dimuat",
    },
  },
};

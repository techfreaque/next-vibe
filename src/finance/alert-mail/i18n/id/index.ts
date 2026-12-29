import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  metric: {
    balance: "Saldo",
    threshold: "Ambang batas",
    elapsed: "Waktu berlalu (jam)",
    runway: "Perkiraan sisa waktu (jam)",
    spend: "Pengeluaran",
    cost: "Biaya penyedia",
    charged: "Ditagihkan kepada pelanggan",
    billed: "Kredit yang ditagihkan",
    count: "Pembayaran yang belum selesai",
    rate: "Persentase",
    average: "Rata-rata harian terkini",
    disputes: "Sengketa",
    refunds: "Pengembalian dana",
    cancellations: "Langganan berbayar berakhir",
    cap: "Batas pengeluaran",
    margin: "Margin bersih",
    ledger: "Biaya di buku besar",
    unexplained: "Selisih tak terjelaskan",
    unavailable: "Saldo penyedia tidak dapat dibaca.",
    emptyHosts:
      "Kredit {{provider}} di host miliknya sendiri sudah habis: {{hosts}}. Harga input dan output per 1 juta token sekarang: {{prices}}. Saldo kita aman, hubungi {{provider}}.",
    exhausted: "Penyedia menolak permintaan karena kuotanya habis.",
    topUp:
      "Periksa saldo dan batas kunci API. Isi ulang saldo atau naikkan batas jika diperlukan.",
  },
  action: "Yang perlu dilakukan",
  buyers: "Pembeli",
  paid: "Pembelian dibayar",
  declined: "Penolakan bank",
  sincePaid: "Jam sejak pembayaran terakhir",
  margins:
    "Periksa harga dan tagihan penyedia yang paling besar pengaruhnya terhadap biaya.",
  spend: "Bandingkan pengeluaran terbaru penyedia dengan catatan pemakaian.",
  refunds: "Cari penyebab yang sama di balik pengembalian dana.",
  disputes:
    "Buka pembayaran yang disengketakan dan periksa batas waktu tanggapan.",
  cancellations:
    "Periksa mengapa masa berbayar berakhir, termasuk kegagalan perpanjangan dan habisnya masa prabayar.",
  billing: "Bandingkan tagihan penyedia dengan catatan pemakaian.",
  checkout: "Periksa pembayaran kartu dan webhook pembayaran.",
  checkoutDeclined:
    "Cari kesamaan pada pembelian yang belum selesai. Beberapa percobaan mencapai bank.",
};

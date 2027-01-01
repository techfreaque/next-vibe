import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  event: {
    fraudRule: "Aturan antipenipuan aktif",
    flagged: "Sebuah pembayaran dilaporkan",
    manyMethods: "Beberapa metode pembayaran dicoba",
    refunded: "Pembayaran dikembalikan",
    disputed: "Sengketa kartu",
    held: "Pembayaran tertahan belum diputuskan",
  },
  flaggedBy: {
    issuer: "Bank penerbit kartu",
    resolutionCenter: "Pelanggan, di Resolution Center Whop,",
  },
  trigger: {
    manual: "Admin yang memulai pengembalian dana.",
    blockedCard:
      "Kartu ini milik akun yang pembayaran kartunya diblokir, jadi aplikasi mengembalikan dananya.",
    riskRule: "Aturan antipenipuan mengembalikan dananya.",
    flagged:
      "Bank atau pelanggan melaporkan pembayaran akun ini, jadi aplikasi mengembalikan dananya.",
    issuerAlert:
      "Bank memperingatkan penipuan dan penyedia pembayaran mengembalikan dananya.",
    provider: "Penyedia pembayaran mengembalikan dananya sendiri.",
    admin: "Admin mengembalikan dananya.",
    duplicate:
      "Pelanggan membayar dua kali saat mengganti kartu, jadi aplikasi mengembalikan satu pembayaran.",
    standard: "Penyedia pembayaran melaporkan pengembalian dana ini.",
  },
  deleted: "akun yang sudah dihapus",
  noAmount: "jumlah tidak diketahui",
  noDeadline: "tanpa batas waktu",
  steps: {
    dossier: {
      title: "Lihat semua percobaan kartu akun ini",
      effect:
        "Menampilkan kartu, nama, alamat, dan akun terkait. Tidak mengubah apa pun.",
      link: "Buka pembayaran akun",
    },
    refund: {
      title: "Kembalikan {{amount}}",
      effect:
        "Pilih ini kalau percobaan di bawah tidak terlihat seperti satu orang sungguhan. Uang kembali ke kartu, langganan berakhir, kredit yang belum terpakai ditarik, akun tidak bisa lagi membayar dengan kartu, dan pelanggan mendapat email. Tidak bisa dibatalkan.",
      link: "Buka pengembalian dana",
    },
    keep: {
      title: "Simpan uangnya",
      effect:
        "Pilih ini kalau terlihat seperti orang sungguhan. Kasus ditutup dan tidak ada lagi yang berubah.",
      link: "Tutup kasus",
      note: "Sudah dicek: orang sungguhan, pembayaran tetap.",
    },
    block: {
      undoReason: "Sudah diperiksa: satu orang sungguhan.",
      title: "Blokir pembayaran kartu untuk akun ini",
      effect:
        "Pilih ini kalau percobaan di bawah terlihat seperti kartu curian. Kredit akun tetap ada dan akun masih bisa membayar dengan kripto.",
      link: "Buka pemblokiran",
      reason:
        "Beberapa metode pembayaran dalam hitungan menit, terlihat seperti kartu curian.",
    },
    sweep: {
      title: "Putuskan pembayaran tertahan sekarang",
      effect:
        "Memeriksa ulang semua pembayaran yang tertahan, lalu menagih atau melepasnya. Pembayaran yang sudah ditagih bisa dikembalikan nanti.",
      link: "Buka pemeriksaan",
    },
    dispute: {
      title: "Jawab sengketa sebelum: {{deadline}}",
      effect:
        "Menampilkan sengketa, alasannya, dan bukti kita. Jawabannya diberikan di penyedia pembayaran.",
      link: "Buka sengketa",
    },
    told: {
      title: "Cek apakah pelanggan sudah menerima email",
      effect:
        "Menampilkan email yang kita kirim ke {{email}}. Kalau tidak ada yang membahas pengembalian dana, tulis kepadanya. Email kedua tidak masalah.",
      link: "Buka email terkirim",
      close: "Tutup kasus setelah pelanggan tahu",
      closeEffect: "Menutup kasus ini dan tidak mengubah hal lain.",
      closeNote: "Pelanggan sudah tahu soal pengembalian dana.",
    },
  },
  figures: {
    attempts: "Percobaan kartu",
    amount: "Jumlah",
    paid: "Total yang sudah dibayar akun ini",
    score: "Skor risiko",
    fee: "Biaya yang tetap di penyedia",
    told: "Pelanggan diberi tahu",
    yes: "ya",
    no: "tidak",
    deadline: "Jawab sebelum",
    account: "Akun",
    payments: "Pembayaran",
  },
  cases: {
    decided: {
      subject: "Selesai: akun {{account}}",
      summary: "Tidak ada lagi yang perlu diputuskan untuk akun {{account}}.",
    },
    fraudRule: {
      subject: "Putuskan {{amount}}: aturan antipenipuan pada akun {{account}}",
      summary:
        "Aturan antipenipuan aktif pada pembayaran kartu akun {{account}}. Uangnya masih ada di kita. Simpan atau kembalikan?",
      ifNothing:
        "Uangnya tetap di kita. Kalau pemilik kartu melaporkan pembayaran ini, bank menariknya kembali dan mengenakan biaya.",
    },
    flagged: {
      subject: "Putuskan {{amount}}: akun {{account}} dilaporkan",
      summary:
        "{{who}} melaporkan pembayaran akun {{account}}. Pembayaran yang dikembalikan aplikasi: {{returning}}. Pembayaran yang menunggu keputusanmu: {{count}}.",
      ifNothing:
        "Uangnya tetap di kita. Kalau pemilik kartu melaporkan pembayaran ini, bank menariknya kembali dan mengenakan biaya.",
    },
    flaggedReturned: {
      subject: "Akun {{account}} dilaporkan, tidak ada yang perlu diputuskan",
      summary:
        "{{who}} melaporkan pembayaran akun {{account}}. Tidak ada pembayaran lain yang menunggumu. Pembayaran yang dikembalikan aplikasi: {{returning}}.",
      ifNothing:
        "Tidak ada. Setiap pengembalian dana akan dikabari lewat email.",
    },
    methodsPaid: {
      subject:
        "Putuskan {{amount}}: akun {{account}} mencoba beberapa metode pembayaran",
      summary:
        "Akun {{account}} mencoba beberapa metode pembayaran dalam hitungan menit dan {{amount}} sudah ditagih. Simpan atau kembalikan?",
      ifNothing:
        "Uangnya tetap di kita. Kalau pemilik kartu melaporkan pembayaran ini, bank menariknya kembali dan mengenakan biaya.",
    },
    methodsUnpaid: {
      subject:
        "Akun {{account}} mencoba beberapa metode pembayaran, tidak ada yang ditagih",
      summary:
        "Akun {{account}} mencoba beberapa metode pembayaran dalam hitungan menit. Tidak ada yang berhasil, jadi tidak ada yang perlu dikembalikan.",
      ifNothing:
        "Akun ini bisa mencoba lagi. Setiap pembayaran kartu yang berhasil mendapat skor risiko. Kasus ditutup setelah sehari tanpa percobaan baru.",
    },
    refunded: {
      subject: "{{amount}} dikembalikan ke akun {{account}}",
      summary:
        "{{amount}} sudah kembali ke akun {{account}}. Tidak ada lagi yang perlu dilakukan.",
      ifNothing: "Tidak ada. Pengembalian dana sudah tercatat.",
    },
    refundedUntold: {
      subject:
        "{{amount}} dikembalikan ke akun {{account}}, pelanggan mungkin belum tahu",
      summary:
        "{{amount}} sudah kembali ke akun {{account}}, tetapi belum pasti pelanggan menerima email kita.",
      ifNothing:
        "Pelanggan bisa kaget melihat pengembalian dana dan menulis kepada kita.",
    },
    disputed: {
      subject: "Sengketa kartu atas {{amount}}, akun {{account}}",
      summary:
        "Bank akun {{account}} menyengketakan {{amount}}. Jawab sebelum: {{deadline}}.",
      ifNothing:
        "Tanpa jawaban, bank biasanya memenangkan pemilik kartu dan uangnya hilang.",
    },
    disputeClosed: {
      subject: "Sengketa atas {{amount}} ditutup, akun {{account}}",
      summary:
        "Sengketa atas {{amount}} dari akun {{account}} sudah ditutup. Tidak ada lagi yang perlu dijawab.",
      ifNothing: "Tidak ada.",
    },
    held: {
      subject: "{{amount}} tertahan selama {{minutes}} menit, belum diputuskan",
      summary:
        "Pembayaran kartu akun {{account}} tertahan, belum ditagih dan belum dilepas.",
      ifNothing:
        "Aplikasi mencoba lagi sendiri. Setelah {{hours}} jam Whop menagih kartunya, diputuskan atau tidak.",
    },
  },
};

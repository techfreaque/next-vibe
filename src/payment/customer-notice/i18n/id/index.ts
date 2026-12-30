import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  emailTemplate: {
    name: "Pemberitahuan tagihan",
    description:
      "Email pembayaran yang kami kirim sendiri: bukti bayar dengan faktur, pengembalian dana dengan nota kredit, perpanjangan gagal, pembatalan, paket berakhir",
    category: "Pembayaran",
    preview: {
      kind: {
        planChangeScheduled: "Perubahan paket sudah dijadwalkan",
        planChangeReminder: "Paket Anda akan segera berubah",
        partialCryptoCredit: "Pembayaran kripto sudah dikreditkan",
        label: "Jenis",
        description: "Peristiwa pembayaran yang dibahas email ini",
        receipt: "Bukti pembayaran",
        refund: "Pengembalian dana",
        delayedPaymentFailed: "Pembayaran tertunda tidak berhasil",
        paymentFailed: "Pembayaran perpanjangan gagal",
        cancelScheduled: "Paket dibatalkan, aktif sampai akhir periode",
        planEndsSoon: "Paket sekali bayar segera berakhir",
        renewalReminder: "Pengingat perpanjangan",
        planEnded: "Paket berakhir",
      },
      privateName: {
        label: "Nama",
        description: "Nama depan pelanggan",
      },
      itemName: {
        label: "Paket langganan atau paket kredit",
        description: "Yang dibayar pelanggan",
      },
      amount: {
        label: "Jumlah",
        description: "Jumlah terformat (bukti bayar dan pengembalian dana)",
      },
      date: {
        label: "Tanggal",
        description:
          "Hari pembayaran, hari pengembalian dana, akhir masa tenggang atau akhir akses",
      },
      processorName: {
        label: "Pemroses pembayaran",
        description: "Nama di tagihan kartu",
      },
      documentUrl: {
        label: "Tautan dokumen",
        description: "Tautan ke faktur atau nota kredit",
      },
      accountUrl: {
        label: "Tautan akun",
        description: "Tautan ke halaman langganan pelanggan",
      },
    },
  },

  email: {
    planChangeScheduled: {
      internalTitle: "Perubahan langganan terjadwal",
      subject: "Perubahan paket sudah dijadwalkan",
      headline: "Perubahan paket sudah dijadwalkan",
      previewText:
        "Paket Anda akan berganti ke {{itemName}} pada {{date}}. Anda akan ditagih {{amount}} pada hari itu.",
      body: "Paket Anda akan berganti ke {{itemName}} pada {{date}}. Anda akan ditagih {{amount}} pada hari itu.",
      next: "Tidak ada tagihan hari ini. Paket dan kredit Anda saat ini tetap berlaku hingga waktu perubahan. Anda bisa membatalkan perubahan di halaman langganan sebelum berlaku.",
      cta: "Kelola langganan",
    },
    planChangeReminder: {
      subject: "Paket Anda akan segera berubah",
      headline: "Paket Anda akan segera berubah",
      previewText:
        "Paket Anda akan berganti ke {{itemName}} pada {{date}}. Anda akan ditagih {{amount}} pada hari itu.",
      body: "Paket Anda akan berganti ke {{itemName}} pada {{date}}. Anda akan ditagih {{amount}} pada hari itu.",
      next: "Anda bisa membatalkan perubahan di halaman langganan sebelum berlaku.",
      cta: "Kelola langganan",
    },
    partialCryptoCredit: {
      reference: "Referensi NOWPayments {{itemName}}.",
      details:
        "Kami menerima {{received}} dari {{expected}} {{currency}}. Pembayaran kurang {{shortfall}} {{currency}}. Kami memberikan {{amount}} dari {{fullCredits}} kredit untuk pembelian ini.",
      active:
        "Paket Anda aktif selama periode tagihan normal. Perpanjangan berikutnya dikenakan harga penuh.",
      remainderHelp: "Hubungi tim dukungan untuk membayar sisanya",
      subject: "Pembayaran kripto Anda dikonversi menjadi kredit",
      previewText: "{{amount}} kredit ditambahkan ke saldo Anda.",
      headline: "Pembayaran kripto sudah dikreditkan",
      body: "Kami menerima kurang dari jumlah yang tertera saat pembayaran. Mohon maaf atas ketidaknyamanannya. Kami menambahkan {{amount}} kredit untuk jumlah yang diterima.",
      next: "Pembelian awal masih belum selesai. Kredit tersebut dapat digunakan dari saldo Anda. Referensi NOWPayments {{itemName}}.",
      cta: "Lihat kredit Anda",
    },
    greeting: "Hai {{privateName}},",
    greetingNoName: "Hai,",
    processor:
      "Pembayaran kartu kami diproses oleh {{processorName}}, jadi di tagihan kartumu tertulis {{processorName}}.",
    help: "Ada pertanyaan? Balas saja email ini.",
    signoff: "Tim {{appName}}",
    receipt: {
      subject: "Bukti pembayaran {{appName}}",
      previewText: "Kami sudah menerima {{amount}} untuk {{itemName}}.",
      headline: "Pembayaran diterima",
      body: "Pada {{date}} kami menerima {{amount}} untuk {{itemName}}. Terima kasih!",
      next: "Fakturmu sudah siap. Paket dan kreditmu ada di akunmu.",
      documentCta: "Lihat faktur",
      cta: "Buka akunmu",
    },
    refund: {
      subject: "Pengembalian dana dari {{appName}}",
      previewText: "Kami mengembalikan {{amount}} untuk {{itemName}}.",
      headline: "Dana sudah dikembalikan",
      body: "Pada {{date}} kami mengembalikan {{amount}} untuk {{itemName}}.",
      next: "Uangnya kembali ke kartu yang kamu pakai untuk membayar. Bank bisa butuh 5 sampai 10 hari kerja untuk menampilkannya.",
      documentCta: "Lihat nota kredit",
      cta: "Buka akunmu",
    },
    delayedPaymentFailed: {
      subject: "Pembayaran {{appName}} Anda tidak berhasil",
      previewText: "Pembayaran tidak berhasil. Anda bisa mencoba metode lain.",
      headline: "Pembayaran Anda tidak berhasil",
      body: "Pembayaran yang sedang diproses tidak berhasil diselesaikan.",
      next: "Buka akun untuk memeriksa paket atau kredit Anda dan memilih metode pembayaran lain.",
      cta: "Periksa akun",
    },
    paymentFailed: {
      subject: "Pembayaran perpanjangan {{appName}} gagal",
      previewText: "Perbarui kartumu agar {{itemName}} tetap aktif.",
      headline: "Pembayaran perpanjanganmu tidak berhasil",
      body: "Kami tidak bisa menagih {{itemName}} ke kartumu. Paketmu tetap aktif sampai {{date}}.",
      next: "Perbarui metode pembayaran di akunmu sebelum tanggal itu agar paket dan kredit bulananmu tetap jalan.",
      cta: "Perbarui metode pembayaran",
    },
    planCreditExpiry:
      "Kredit yang termasuk dalam paket berlaku sampai akhir periode pemberiannya. Untuk paket tahunan, kredit yang diberikan tiap bulan kedaluwarsa pada akhir bulan paket tersebut. Sisa kredit paket tidak dibawa ke periode berikutnya. Kredit permanen, termasuk kredit dari paket kredit yang dibeli terpisah, tetap ada di akunmu dan tidak pernah kedaluwarsa.",
    cancelScheduled: {
      subject: "Paket {{appName}} kamu tidak akan diperpanjang",
      previewText: "{{itemName}} tetap aktif sampai {{date}}.",
      headline: "Paketmu sudah dibatalkan",
      body: "{{itemName}} tidak akan diperpanjang dan tidak ada tagihan lagi. Paketmu tetap aktif sampai {{date}}.",
      next: "Kamu bisa memilih paket lagi kapan saja dengan akun yang sama.",
      cta: "Buka akunmu",
    },
    renewalReminder: {
      subject: "Paket {{appName}} kamu diperpanjang pada {{date}}",
      previewText:
        "{{itemName}} diperpanjang pada {{date}}. Kalau mau lanjut, kamu tidak perlu melakukan apa pun.",
      headline: "Paketmu segera diperpanjang",
      body: "{{itemName}} diperpanjang pada {{date}}. Hari itu kartumu ditagih lagi dan kredit bulananmu diisi ulang.",
      bodyWithAmount:
        "{{itemName}} diperpanjang pada {{date}}. Hari itu kartumu ditagih {{amount}} dan kredit bulananmu diisi ulang.",
      next: "Mau lanjut? Tidak perlu melakukan apa pun. Untuk menghentikan perpanjangan, buka halaman langgananmu sebelum {{date}}.",
      cta: "Buka langganan",
    },
    planEndsSoon: {
      subject: "Paket {{appName}} kamu berakhir pada {{date}}",
      previewText:
        "{{itemName}} aktif sampai {{date}}. Cukup sekali bayar untuk lanjut.",
      headline: "Paketmu segera berakhir",
      body: "{{itemName}} aktif sampai {{date}}. Kamu membayarnya sekali, jadi tidak ada tagihan otomatis.",
      next: "Mau lanjut? Bayar 30 hari berikutnya sekarang. Hari baru dimulai setelah masa aktifmu habis. Kalau tidak, biarkan saja berakhir.",
      cta: "Lanjutkan paket",
    },
    planEnded: {
      subject: "Paket {{appName}} kamu sudah berakhir",
      previewText: "{{itemName}} sudah berakhir.",
      headline: "Paketmu sudah berakhir",
      body: "{{itemName}} berakhir pada {{date}} dan tidak akan ditagih lagi.",
      next: "Kamu bisa memilih paket lagi kapan saja dengan akun yang sama.",
      cta: "Lihat paket",
    },
  },
};

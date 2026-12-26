import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Pembayaran",
  tag: "Pemberitahuan pindah paket",

  post: {
    title: "Pemberitahuan pindah paket",
    titleShort: "Pemberitahuan pindah paket",
    description:
      "Email sekali kirim ke setiap pelanggan kartu untuk memindahkan paket ke penyedia pembayaran baru. Simulasi menampilkan daftar penerima dan pratinjau. Pengiriman nyata mengirim satu kali per pengguna dan ditolak sampai penyedia baru aktif.",
    container: {
      title: "Pemberitahuan pindah paket",
      description:
        "Pelanggan kartu (aktif, uji coba, menunggak, berakhir di akhir periode) yang belum dikirimi email",
    },
    fields: {
      dryRun: {
        label: "Simulasi",
        description:
          "Tampilkan penerima dan pratinjau tanpa mengirim email apa pun.",
      },
      reminder: {
        label: "Pengingat perpanjangan",
        description:
          "Tindak lanjut dalam 72 jam sebelum perpanjangan atau selama masa tenggang pembayaran.",
      },
      batchSize: {
        label: "Ukuran batch",
        description:
          "Jumlah email maksimum yang dikirim pada proses ini (juga dibatasi kuota per jam)",
      },
      hourlyCap: {
        label: "Batas per jam",
        description:
          "Jumlah maksimum email platform per jam untuk semua pengiriman (batas kotak surat adalah 500)",
      },
      previewLocale: {
        label: "Bahasa pratinjau",
        description: "Tampilkan pratinjau email dalam bahasa ini",
      },
      testRecipient: {
        label: "Penerima uji",
        description:
          "Kirim email nyata hanya ke alamat ini. Mengabaikan pemeriksaan status aktif dan tidak menandai siapa pun sebagai sudah dikirimi.",
      },
    },
    response: {
      providerLive: "Penyedia baru aktif",
      targetProvider: "Penyedia baru",
      totalRecipients: "Pelanggan kartu",
      alreadyNotified: "Sudah dikirimi",
      pending: "Belum dikirimi",
      planNotSupported: "Paket tidak tersedia di penyedia baru (dilewati)",
      hourlyBudget: "Sisa kuota per jam",
      sent: "Terkirim",
      failed: "Gagal",
      byLocale: "Menurut bahasa",
      locale: "Bahasa",
      count: "Jumlah",
      recipients: "Penerima pada proses ini",
      userId: "Pengguna",
      email: "Email",
      status: "Status",
      deadline: "Batas waktu",
      testSentTo: "Uji dikirim ke",
      previewSubject: "Pratinjau subjek",
      previewHtml: "Pratinjau HTML",
    },
    widget: {
      dryRunBadge: "Simulasi",
      liveBadge: "Kirim nyata",
      notLive: "Penyedia baru belum aktif. Pengiriman nyata ditolak.",
      run: "Jalankan",
      noRecipients: "Tidak ada lagi penerima yang perlu dikirimi.",
    },
    errors: {
      reminderDisabled:
        "Aktifkan SUBSCRIPTION_SWITCH_REMINDER_EMAIL_ENABLED setelah memeriksa email uji.",
      notLive: {
        title: "Penyedia baru belum aktif",
        description:
          "Atur SUBSCRIPTION_SWITCH_PROVIDER dan SUBSCRIPTION_SWITCH_ENABLED=true serta pastikan penyedia sudah menerima pembayaran sebelum mengirim.",
      },
      validation: {
        title: "Permintaan tidak valid",
        description: "Periksa semua kolom lalu coba lagi.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Khusus admin.",
      },
      forbidden: {
        title: "Tidak diizinkan",
        description: "Khusus admin.",
      },
      server: {
        title: "Proses gagal",
        description: "Pengiriman pemberitahuan gagal. Periksa log.",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga.",
      },
    },
    success: {
      title: "Pengiriman selesai",
      description: "Lihat ringkasan jumlah di bawah.",
    },
  },

  emailTemplate: {
    name: "Pemberitahuan pindah paket",
    description:
      "Email sekali kirim yang meminta pelanggan kartu memindahkan paket mereka ke penyedia pembayaran baru",
    category: "Langganan",
    preview: {
      privateName: {
        label: "Nama",
        description: "Nama depan pelanggan",
      },
      planName: {
        label: "Paket",
        description: "Nama paket",
      },
      deadline: {
        label: "Batas waktu",
        description: "Hari terakhir periode berbayar",
      },
    },
  },

  email: {
    subject: "Penting untuk paket {{planName}} Anda: ganti penyedia pembayaran",
    subjectPastDue:
      "Penting untuk paket {{planName}} Anda: perpanjangan gagal, ganti penyedia pembayaran",
    subjectNoDate:
      "Penting untuk paket {{planName}} Anda: ganti penyedia pembayaran",
    previewText:
      "Paket {{planName}} Anda tetap berjalan jika Anda mengganti penyedia pembayaran. Kredit Anda tetap ada di akun.",
    previewTextPastDue:
      "Bayar lewat penyedia baru dan paket {{planName}} Anda langsung aktif lagi.",
    headline: "Ganti penyedia pembayaran dan pertahankan paket Anda",
    greeting: "Hai {{privateName}},",
    intro:
      "Penyedia pembayaran kartu kami tidak lagi memproses pembayaran untuk {{appName}}. Agar paket {{planName}} tetap berjalan, pindah ke penyedia pembayaran baru sebelum {{deadline}}. Sampai saat itu, periode yang sudah Anda bayar berjalan seperti biasa. Tanpa pergantian, paket berakhir pada {{deadline}}. Kredit Anda tetap ada di akun.",
    introPastDue:
      "Penyedia pembayaran kartu kami tidak lagi memproses pembayaran untuk {{appName}}, sehingga perpanjangan terakhir Anda gagal. Ganti penyedia pembayaran sekarang agar paket {{planName}} tetap berjalan. Jika tidak, paket berakhir.",
    introNoDate:
      "Penyedia pembayaran kartu kami tidak lagi memproses pembayaran untuk {{appName}}. Pindah ke penyedia pembayaran baru agar paket {{planName}} tetap berjalan. Tanpa pergantian, paket berakhir bersama periode yang sudah dibayar. Kredit Anda tetap ada di akun.",
    carry:
      "Saat berpindah, satu bulan tambahan paket Anda ditagih {{amount}} begitu Anda mengonfirmasi pembayaran. Bulan itu disambung setelah periode yang sudah dibayar, sehingga paket Anda berlaku hingga {{newEnd}}. Anda tidak pernah membayar dua kali untuk periode yang sama.",
    carryYear:
      "Saat berpindah, satu tahun tambahan paket Anda ditagih {{amount}} begitu Anda mengonfirmasi pembayaran. Tahun itu disambung setelah periode yang sudah dibayar, sehingga paket Anda berlaku hingga {{newEnd}}. Anda tidak pernah membayar dua kali untuk periode yang sama.",
    carryNoDate:
      "Saat berpindah, satu bulan tambahan paket Anda ditagih {{amount}} begitu Anda mengonfirmasi pembayaran. Bulan itu disambung setelah periode yang sudah dibayar. Anda tidak pernah membayar dua kali untuk periode yang sama.",
    carryNoDateYear:
      "Saat berpindah, satu tahun tambahan paket Anda ditagih {{amount}} begitu Anda mengonfirmasi pembayaran. Tahun itu disambung setelah periode yang sudah dibayar. Anda tidak pernah membayar dua kali untuk periode yang sama.",
    carryPastDue:
      "Saat berpindah, {{amount}} ditagih untuk satu bulan, dan paket Anda berlaku satu bulan penuh sejak hari itu.",
    carryPastDueYear:
      "Saat berpindah, {{amount}} ditagih untuk satu tahun, dan paket Anda berlaku satu tahun penuh sejak hari itu.",
    cta: "Ganti penyedia pembayaran dan pertahankan paket",
    methods: "Anda bisa memilih antara kartu dan kripto.",
    reassurance:
      "Paket sama, harga sama. Hari yang sudah Anda bayar dihitung penuh. Kredit Anda tetap ada di akun.",
    reassurancePastDue:
      "Paket sama, harga sama. Kredit untuk bulan baru masuk begitu pembayaran dikonfirmasi.",
    help: "Ada pertanyaan? Balas saja email ini. Tim dukungan kami membantu Anda secara pribadi.",
    signoff:
      "Kami mohon maaf atas tambahan usaha ini dan berterima kasih atas pengertian Anda.\nTim {{appName}}",
  },
};

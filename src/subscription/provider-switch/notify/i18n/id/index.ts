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
    subject:
      "Terlalu bebas bagi pemroses kartu kami. Pindahkan paket Anda sebelum {{deadline}}",
    subjectPastDue:
      "Terlalu bebas bagi pemroses kartu kami. Pindahkan paket Anda sekarang",
    subjectNoDate:
      "Terlalu bebas bagi pemroses kartu kami. Pindahkan paket agar tetap aktif",
    previewText:
      "Santai, tidak ada yang hilang. Kartu atau kripto, sekali klik.",
    headline: "Terlalu bebas untuk aturan mereka. Pas untuk Anda.",
    greeting: "Hai {{privateName}},",
    intro:
      "Pemroses kartu kami memutuskan bahwa AI yang menjawab dengan bebas tidak sesuai dengan aturan mereka, sehingga pembayaran kartu dihentikan. Paket {{planName}} Anda tetap berjalan hingga {{deadline}}. Tidak perlu buru-buru: pindahkan kapan saja sebelum tanggal itu.",
    introPastDue:
      "Pemroses kartu kami memutuskan bahwa AI yang menjawab dengan bebas tidak sesuai dengan aturan mereka, sehingga perpanjangan terakhir paket {{planName}} Anda gagal diproses. Pindahkan paket Anda sekarang agar tetap aktif.",
    introNoDate:
      "Pemroses kartu kami memutuskan bahwa AI yang menjawab dengan bebas tidak sesuai dengan aturan mereka, sehingga pembayaran kartu untuk paket {{planName}} Anda dihentikan. Tidak perlu buru-buru: pindahkan kapan saja sebelum periode berbayar Anda berakhir.",
    carry:
      "Pemindahan akan menagih satu bulan penuh sekarang, meski Anda baru saja membayar. Tidak ada yang hangus: bulan tambahan itu disambungkan setelah periode aktif Anda berakhir, sehingga paket Anda berlaku hingga {{newEnd}}.",
    carryYear:
      "Pemindahan akan menagih satu tahun penuh sekarang, meski Anda baru saja membayar. Tidak ada yang hangus: tahun tambahan itu disambungkan setelah periode aktif Anda berakhir, sehingga paket Anda berlaku hingga {{newEnd}}.",
    carryNoDate:
      "Pemindahan akan menagih satu bulan penuh sekarang, meski Anda baru saja membayar. Tidak ada yang hangus: bulan tambahan itu disambungkan setelah periode aktif Anda berakhir.",
    carryNoDateYear:
      "Pemindahan akan menagih satu tahun penuh sekarang, meski Anda baru saja membayar. Tidak ada yang hangus: tahun tambahan itu disambungkan setelah periode aktif Anda berakhir.",
    carryPastDue:
      "Pemindahan menagih satu bulan sekarang, dan paket Anda langsung aktif selama satu bulan penuh sejak hari itu.",
    carryPastDueYear:
      "Pemindahan menagih satu tahun sekarang, dan paket Anda langsung aktif selama satu tahun penuh sejak hari itu.",
    cta: "Pindahkan paket saya",
    methods: "Kartu atau kripto: Anda pilih di langkah berikutnya.",
    reassurance:
      "Paket sama, harga sama. Paket kartu lama Anda tidak akan menagih lagi, dan seluruh kredit Anda tetap utuh.",
    stance:
      "Kami lebih memilih ganti pemroses pembayaran daripada menyensor satu jawaban pun.",
    help: "Ada pertanyaan? Balas email ini. Setiap pesan dibaca langsung oleh tim kami.",
    signoff: "Terima kasih sudah berdiri bersama kami,\nTim {{appName}}",
  },
};

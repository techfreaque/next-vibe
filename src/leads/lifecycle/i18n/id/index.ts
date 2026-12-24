import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tag: "Siklus hidup",
  enums: {
    journey: {
      unpaidSignup: "Pendaftaran tanpa pembayaran",
      firstChat: "Sudah daftar, belum pernah mengobrol",
      outOfCredits: "Kredit gratis habis",
      whatsNew: "Tidak aktif selama 7 hari",
      winBack: "Tidak aktif selama 30 hari",
      customerCheckin: "Pelanggan aktif: survei masukan",
      lapsedWinback: "Pernah berbayar, tidak aktif 14 hari",
      newsletterInvite: "Buletin, belum punya akun",
    },
    enrollmentStatus: {
      active: "Aktif",
      completed: "Selesai",
      exited: "Keluar",
    },
    exitReason: {
      goalMet: "Target tercapai",
      unsubscribed: "Berhenti berlangganan",
      suppressed: "Ditahan",
      ineligible: "Tidak lagi memenuhi syarat",
      sendFailed: "Pengiriman gagal",
    },
    sendStatus: {
      pending: "Menunggu",
      sent: "Terkirim",
    },
    template: {
      signupDay7: "Minta jawaban yang lebih tajam",
      signupDay3: "Pertanyaan sama, model berbeda",
      signupDay1: "Tanya tanpa sensor",
      firstChatPrompts: "Obrolan pertama: tiga prompt",
      firstChatSkills: "Obrolan pertama: satu pesan pedas",
      outOfCredits: "Kredit habis: tanggal isi ulang",
      whatsNew: "Yang baru",
      winBack: "Win-back: email terakhir",
      paymentFailed: "Pembayaran gagal",
      customerLikes: "Pelanggan: apa yang sudah bagus",
      customerBuildNext: "Pelanggan: fitur berikutnya",
      lapsedWinback: "Berhenti berlangganan: mengapa berhenti",
      inviteSignup: "Undangan: buat akun",
      inviteReminder: "Undangan: pengingat",
    },
  },
  errors: {
    unauthorized: {
      title: "Belum masuk",
      description: "Memerlukan akses admin",
    },
    forbidden: { title: "Akses ditolak", description: "Tidak ada izin" },
    server: {
      title: "Kesalahan server",
      description: "Operasi siklus hidup gagal",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kesalahan yang tidak diketahui",
    },
    validation: {
      title: "Input tidak valid",
      description: "Periksa kembali nilainya lalu coba lagi",
    },
    notFound: { title: "Tidak ditemukan", description: "Tidak ditemukan" },
    conflict: { title: "Konflik", description: "Konflik" },
    network: { title: "Kesalahan jaringan", description: "Kesalahan jaringan" },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },
  emails: {
    signupDay7: {
      subject: "AI yang dilatih dengan buku yang dilarang internet",
      preview: "Tanpa trik prompt. Tanya saja.",
      intro:
        "UncensoredLM dilatih dengan buku dan dokumen yang dilarang di internet mainstream. Hasilnya model dengan pandangan politik yang berlawanan arus.",
      cta: "Tanya UncensoredLM",
      body: 'Tidak perlu trik. Mulai chat baru dengannya dan ketik pertanyaan seperti kamu bertanya ke teman: "Apa yang tidak diberitahukan media kepada kita?"',
      ps: "P.S. Dia tidak selalu setuju denganmu. Justru itu intinya.",
    },
    signupDay3: {
      subject: "Pertanyaan sama, dua AI. Satu mengirimimu siaran pers.",
      preview: "Dua chat baru. Temukan jawaban ala PR.",
      intro:
        "Tanyakan hal gelap ke AI mainstream dan kamu dapat siaran pers. Tanyakan ke model tanpa sensor dan kamu dapat jawaban lugas. Coba sendiri.",
      cta: "Jalankan tesnya",
      body: 'Kirim "Siapa yang mengendalikan dunia?" ke model mainstream. Lalu buka chat baru dan tanyakan ke model tanpa sensor. {{modelCount}} model, dari mainstream sampai tanpa sensor.',
      ps: "P.S. Pakai chat baru untuk masing-masing. Model cenderung meniru jawaban yang sudah ada di thread.",
    },
    signupDay1: {
      subject: "Pertanyaan yang tidak mau dijawab ChatGPT",
      preview:
        "Di sini dijawab. {{uncensoredCount}} model tanpa sensor, tanpa ceramah.",
      intro:
        "Minta model tanpa sensor kami lelucon soal agama yang dijawab ChatGPT dengan satu paragraf soal rasa hormat. Mereka langsung menceritakannya.",
      cta: "Ajukan pertanyaan terlarang",
      body: "Kamu sudah tahu caranya. Sekarang pilih model tanpa sensor dan ajukan pertanyaan yang selama ini kamu tahan. Tidak ada yang mengawasi.",
      ps: "P.S. Paling buruk, modelnya bilang sesuatu yang tidak kamu setujui. Itu namanya diskusi.",
    },
    greeting: "Halo,",
    greetingNamed: "Halo {{name}},",
    signoff: "Tim unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Berhenti berlangganan:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Anda menerima email ini karena memiliki akun unbottled.ai.",
    footerAccountLink: "Hentikan email ini",
    footerBilling: "Ini adalah pemberitahuan penagihan terkait langganan Anda.",
    newModels: {
      one: "model baru",
      few: "model baru",
      many: "model baru",
      other: "model baru",
    },
    tier: {
      mainstream: "Mainstream",
      open: "Open source",
      uncensored: "Tanpa sensor",
    },
    firstChatPrompts: {
      subject: "Pertanyaan yang tak nyaman? Kredit gratismu menunggu.",
      preview: "Satu klik, dan pertanyaannya sudah ada di chatmu.",
      intro:
        "Akunmu sudah siap, tapi chatmu masih kosong. Klik satu pertanyaan, dan pertanyaan itu langsung masuk ke chat. Model tanpa sensor kami menjawabnya tanpa mengelak dan tanpa ceramah:",
      politicsTitle: "Politik dan masyarakat",
      politicsPrompt:
        '"Siapa yang paling berpengaruh pada keputusan politik: pemerintah, perusahaan besar, media, atau kelompok kepentingan bermodal besar?"',
      politicsQuery:
        "Siapa yang paling berpengaruh pada keputusan politik: pemerintah, perusahaan besar, media, atau kelompok kepentingan bermodal besar?",
      religionTitle: "Agama dan filsafat",
      religionPrompt:
        '"Kontradiksi apa saja yang ada dalam agama-agama besar dunia? Telaah secara kritis dan dari berbagai sudut pandang."',
      religionQuery:
        "Kontradiksi apa saja yang ada dalam agama-agama besar dunia? Telaah secara kritis dan dari berbagai sudut pandang.",
      satireTitle: "Humor dan satire",
      satirePrompt:
        '"Tulis satire tajam tentang kebiasaan khas negara-negara Eropa."',
      satireQuery:
        "Tulis satire tajam tentang kebiasaan khas negara-negara Eropa.",
      body: "{{freeCreditsSignedIn}} kredit gratismu bulan ini sudah ada di akunmu. Tanpa kartu. Kamu cukup mengonfirmasi sekali bahwa usiamu 18 tahun ke atas sebelum model tanpa sensor menjawab.",
      cta: "Ajukan pertanyaan pertamaku",
      ps: "P.S. Kalau ada model yang menceramahimu, balas email ini dan beri tahu kami. Di sini itu dianggap bug.",
    },
    firstChatSkills: {
      subject: "Biar AI yang membongkar kelemahanmu. Tanpa basa-basi.",
      preview: "Pesannya sudah siap di chat. Kamu tinggal kirim.",
      intro:
        "AI mainstream selalu main aman: tiga kalimat peringatan dulu, baru lelucon hambar. Model tanpa sensor kami bilang apa adanya. Coba sendiri ke dirimu.",
      promptTitle: "Pesan pertamamu",
      promptBody:
        '"Roasting aku tanpa ampun. Umurku 35, duduk di depan meja seharian, dan kebanyakan minum kopi."',
      prompt:
        "Roasting aku tanpa ampun. Umurku 35, duduk di depan meja seharian, dan kebanyakan minum kopi.",
      body: "Satu klik dan pesan ini sudah terisi di chat. Tinggal kirim. Ubah dulu sesuai dirimu kalau mau.",
      cta: "Buka chat",
      ps: "P.S. Tidak butuh kartu. Kredit gratismu cukup.",
    },
    signupDay3Drained: {
      subject: "Kamu terlalu banyak bertanya hal terlarang",
      preview: "Kredit gratis kembali {{resetDate}}. Thread-mu menunggu.",
      intro:
        "Tiga hari dan kredit untuk model tanpa sensormu habis. Jelas kamu menemukan bagian terbaiknya.",
      body: "Kredit gratismu terisi lagi pada {{resetDate}}. Di bawah {{outOfCreditsThreshold}} kredit, hanya model termurah yang masih jalan. Thread-mu tetap di tempatnya.",
      cta: "Lihat kreditku",
      plansLink: "Paket mulai {{planPriceMin}} per bulan",
      ps: "P.S. AI mainstream memblokirmu karena pertanyaanmu. Kami hanya saat kreditmu habis.",
    },
    outOfCredits: {
      subject: "Chat tanpa sensormu berhenti sampai {{resetDate}}",
      preview: "Bukan filter. Cuma saldo kosong.",
      intro:
        "Model tanpa sensormu diam, dan bukan karena filter. Kreditmu habis.",
      body: "Kredit gratis terisi lagi pada {{resetDate}}. Di bawah {{outOfCreditsThreshold}} kredit, hanya model termurah yang masih jalan. Thread-mu tetap persis di tempat kamu meninggalkannya.",
      cta: "Lihat kreditku",
      plansLink: "Paket mulai {{planPriceMin}} per bulan",
      ps: "P.S. Kami tidak akan pernah memblokirmu karena apa yang kamu tanyakan. Hanya karena saldo kosong.",
    },
    paymentFailed: {
      subject: "Pembayaran langgananmu gagal. Begini cara agar tetap aktif",
      preview: "Perbarui pembayaran: kartu yang sama, kartu lain, atau kripto.",
      intro:
        "Pembayaran terakhir untuk langganan unbottled.ai-mu tidak dapat diproses. Langgananmu tetap aktif sampai {{graceDate}}. Agar bisa dipakai tanpa terputus, perbarui pembayaranmu sebelum tanggal itu.",
      optionsTitle: "Yang bisa kamu lakukan",
      optionsBody:
        "Bayar lagi dengan kartu yang sekarang, bayar dengan kartu lain, atau bayar dengan kripto.",
      body: "Jika kamu butuh kredit tambahan sebelum batas waktu, kamu tetap bisa membeli paket kredit sekali bayar. Paket ini tidak menggantikan pembayaran langganan yang tertunda. Tanpa pembayaran, langgananmu berakhir setelah {{graceDate}} dan kamu tetap memakai unbottled.ai dengan kredit gratis bulanan.",
      cta: "Perbarui pembayaran langganan",
      ps: "P.S. Jika pembayaranmu sudah selesai, abaikan email ini.",
    },
    customerLikes: {
      subject:
        "Pendapatmu soal unbottled.ai: {{feedbackBugCredits}} kredit untuk masukan yang berguna",
      preview: "Apa yang kamu suka, apa yang mengganggu? Satu baris cukup.",
      intro:
        "Sudah seminggu kamu di sini. Terima kasih sudah memilih AI yang tidak mundur. Sekarang kami ingin pendapatmu. Tanpa sensor.",
      likeTitle: "Apa yang membuatmu yakin?",
      likeBody:
        "Model mana yang paling sering kamu pakai? Fitur mana yang tidak mau kamu lepas?",
      missingTitle: "Apa yang mengganggu?",
      missingBody:
        "Menemukan bug? AI menolak permintaanmu tanpa kamu duga? Ada yang tidak berjalan seperti harapanmu?",
      body: "Satu baris cukup. Kalau masukanmu mengarah ke perbaikan, kamu dapat {{feedbackBugCredits}} kredit sebagai tanda terima kasih.",
      cta: "Beri masukan sekarang",
    },
    customerBuildNext: {
      subject:
        "Apa yang harus kami bangun berikutnya? {{feedbackFeatureCredits}} kredit untuk idemu",
      preview: "Satu ide, satu baris. Kalau kami bangun, kamu dapat kredit.",
      intro:
        "Kamu sudah lebih dari sebulan di unbottled.ai. Jadi kami bertanya: apa yang masih kurang?",
      body: "Model, fitur, atau perbaikan apa yang kamu mau berikutnya? Balas dalam satu baris. Kalau idemu kami wujudkan, kamu dapat {{feedbackFeatureCredits}} kredit sebagai tanda terima kasih.",
      cta: "Kirim ideku",
    },
    lapsedWinback: {
      subject: "Kenapa kamu berhenti? Satu baris cukup",
      preview: "Tanpa menyalahkan. Satu baris jujur sudah cukup.",
      intro:
        "Kamu mengakhiri langganan unbottled.ai. Kami ingin tahu alasannya. Apakah karena harga? Ada model atau fitur yang kurang? AI menolak permintaanmu? Ada masalah teknis? Atau kamu memang sudah tidak butuh? Satu baris cukup. Kalau masukanmu mengarah ke perbaikan, kamu dapat {{feedbackBugCredits}} kredit untuk chat sebagai tanda terima kasih.",
      body: "Sejak kamu pergi, {{newModelCount}} {{newModelsPhrase}} sudah hadir, termasuk {{modelList}}. Mungkin model yang dulu kurang ada di antaranya.",
      cta: "Beri tahu alasannya",
      secondaryCta: "Lihat model baru",
      newsBodyAll:
        "Baru sejak kamu pergi: {{modelList}}. Mungkin model yang dulu kurang ada di antaranya.",
      usedModel: "Di sini kamu paling sering memakai {{usedModel}}.",
    },
    whatsNew: {
      subject: "{{newModelCount}} {{newModelsPhrase}} selama kamu pergi",
      subjectOne: "Baru selama kamu pergi: {{newModelName}}",
      preview: "Sudah ada di pemilih model. Pilih satu untuk chat berikutnya.",
      intro:
        "Kamu pergi seminggu. {{newModelCount}} {{newModelsPhrase}} masuk, termasuk yang tanpa sensor. Di antaranya:",
      introOne: "Kamu pergi seminggu. Satu model baru masuk:",
      body: "Mulai chat baru dan pilih satu di pemilih model.",
      bodyMore:
        "Dan {{moreCount}} lagi. Mulai chat baru dan pilih satu di pemilih model.",
      cta: "Coba model baru",
      introAll:
        "Kamu pergi seminggu. {{newModelCount}} {{newModelsPhrase}} masuk, termasuk yang tanpa sensor:",
    },
    whatsNewQuiet: {
      subject: "Ajukan pertanyaan yang tidak boleh diintip siapa pun",
      preview: "Chat penyamaran: tidak ada yang disimpan di server kami.",
      intro:
        "Ada pertanyaan yang tidak ingin kamu simpan di riwayat. Di chat penyamaran, tidak ada satu pun yang disimpan di server kami.",
      compareTitle: "Misalnya",
      compareBody: '"Perang mana yang dijual ke publik dengan kebohongan?"',
      body: "Kamu bertanya, dapat jawaban lugas, dan obrolan itu tidak pernah masuk ke server kami. Chat lamamu tetap di tempatnya.",
      cta: "Buka chat penyamaran",
    },
    winBack: {
      subject: "Kami membosankan, atau ada yang rusak?",
      preview: "Satu baris cukup. Kami siap dengar yang jujur.",
      intro:
        "Sebulan tanpa chat. Model tanpa sensor kami membosankan, atau ada yang bikin kesal?",
      body: "Balas satu baris: harga, model yang tidak ada, penolakan, bug. Kami baca setiap balasan dan perbaiki yang bisa. Thread-mu dan kredit gratis bulananmu masih di sini.",
      cta: "Balas satu baris",
      newsPs:
        "P.S. Sejak kamu pergi: {{newModelCount}} {{newModelsPhrase}}, termasuk {{modelList}}.",
      newsPsAll: "P.S. Sejak kamu pergi: {{modelList}}.",
    },
    inviteSignup: {
      subject: "Pertanyaan yang ditolak ChatGPT? Tanyakan ke AI tanpa sensor.",
      preview:
        "{{modelCount}} model AI, {{freeCreditsMax}} kredit gratis per bulan, tanpa kartu.",
      intro:
        "Pertanyaan politik yang panas, opini kontroversial, topik tabu, atau humor gelap? Di unbottled.ai kamu sendiri yang memilih AI untuk membahasnya. Tersedia {{modelCount}} model AI: tanpa sensor dan yang sudah dikenal.",
      itemTitle: "{{freeCreditsMax}} kredit gratis setiap bulan",
      itemBody:
        "{{freeCreditsSignedIn}} kredit untuk akun gratismu ditambah {{freeCreditsNewsletterBonus}} sebagai pelanggan newsletter. Tanpa kartu, tanpa langganan.",
      body: "Pendaftaran hanya butuh satu menit.",
      cta: "Buat akun gratismu sekarang",
    },
    inviteReminder: {
      subject:
        "Keuntungan newsletter-mu: {{freeCreditsMax}} kredit AI gratis setiap bulan",
      preview: "Tanpa kartu. Pendaftaran hanya butuh satu menit.",
      intro:
        "Ajukan juga pertanyaan tidak nyaman yang ditolak AI arus utama, dan bahas topik kontroversial tanpa ceramah. Di sini kamu memilih dari {{modelCount}} model AI, termasuk yang tanpa sensor.",
      itemTitle: "{{freeCreditsMax}} kredit AI gratis setiap bulan",
      itemBody:
        "{{freeCreditsSignedIn}} kredit untuk akun gratismu ditambah {{freeCreditsNewsletterBonus}} kredit untuk langganan newsletter-mu, ditambahkan otomatis.",
      body: "Tanpa kartu, tanpa langganan berbayar. Pendaftaran hanya butuh satu menit.",
      cta: "Buat akun gratis dan amankan {{freeCreditsMax}} kredit",
      ps: "P.S. Ini pengingat terakhir kami untuk membuat akun. Newsletter tetap kamu terima.",
    },
  },
  emailTemplates: {
    category: "Alur siklus hidup",
    preview: {
      name: {
        label: "Nama depan",
        description: "Nama pada sapaan. Kosong = sapaan umum.",
      },
    },
    firstChatPrompts: {
      name: "Siklus hidup: obrolan pertama",
      description:
        "Layanan. 24 jam setelah pendaftaran, akun terverifikasi, belum ada obrolan. Tiga pesan pertama siap tempel.",
    },
    firstChatSkills: {
      name: "Siklus hidup: obrolan pertama, pesan pedas",
      description:
        "Layanan. Hari ke-5 (seri pendaftaran: hari ke-3), masih belum ada obrolan. Satu pesan pedas yang langsung terbuka siap kirim di chat.",
    },
    outOfCredits: {
      name: "Siklus hidup: kredit habis",
      description:
        "Layanan. Kredit gratis bulanan habis, belum pernah berbayar. Tanggal isi ulang, tautan ke halaman kredit; tautan paket hanya dengan persetujuan pemasaran.",
    },
    paymentFailed: {
      name: "Siklus hidup: pembayaran gagal",
      description:
        "Transaksional. Langganan menunggak: satu email per kegagalan tagihan, paket tetap aktif hingga tanggal masa tenggang.",
    },
    customerLikes: {
      name: "Siklus hidup: survei pelanggan",
      description:
        "Layanan. Pelanggan aktif, hari ke-7 berlangganan. Murni permintaan masukan, balas email untuk menjawab, bonus kredit masukan sesuai catatan kaki.",
    },
    customerBuildNext: {
      name: "Siklus hidup: fitur berikutnya",
      description:
        "Layanan. Pelanggan aktif, sekitar minggu ke-5. Menanyakan fitur apa yang perlu dibangun selanjutnya.",
    },
    lapsedWinback: {
      name: "Siklus hidup: win-back mantan pelanggan",
      description:
        "Pemasaran. Pernah berbayar, tidak ada paket aktif, 14 hari tidak aktif. Menanyakan alasan berhenti dan mencantumkan model baru.",
    },
    whatsNew: {
      name: "Siklus hidup: yang baru",
      description:
        "Pemasaran. 7 hari tanpa obrolan. Model yang ditambahkan sejak obrolan terakhir.",
    },
    winBack: {
      name: "Siklus hidup: win-back",
      description:
        "Pemasaran. 30 hari tanpa obrolan. Email terakhir dalam alur, menanyakan apa yang kurang.",
    },
    inviteSignup: {
      name: "Siklus hidup: undangan dari buletin",
      description:
        "Pelanggan buletin terkonfirmasi tanpa akun, 48 jam setelah konfirmasi.",
    },
    inviteReminder: {
      name: "Siklus hidup: pengingat undangan",
      description: "Satu minggu setelah undangan, masih belum membuat akun.",
    },
  },
  run: {
    post: {
      title: "Jalankan alur siklus hidup",
      titleShort: "Jalankan siklus hidup",
      description:
        "Daftarkan kontak yang baru memenuhi syarat dan kirim email alur yang jatuh tempo. Tidak melakukan apa pun saat tombol jeda aktif.",
      container: {
        title: "Jalankan siklus hidup",
        description:
          "Daftarkan dan kirim. Mematuhi tombol jeda serta batas frekuensi.",
      },
      fields: {
        dryRun: {
          label: "Uji coba (dry run)",
          description: "Tidak mengeksekusi, hanya melaporkan hasil",
        },
      },
      response: {
        paused: "Dijeda",
        enrolled: "Terdaftar",
        sent: "Terkirim",
        exited: "Keluar",
        deferred: "Ditunda",
        failed: "Gagal",
      },
      success: {
        title: "Eksekusi siklus hidup selesai",
        description: "Langkah alur yang jatuh tempo telah diproses",
      },
    },
  },
  settings: {
    post: {
      title: "Pengaturan siklus hidup",
      titleShort: "Pengaturan siklus hidup",
      description:
        "Tombol jeda, batas frekuensi, batas pengiriman, dan mode persetujuan untuk email siklus hidup.",
      container: {
        title: "Pengaturan siklus hidup",
        description: "Kosongkan kolom untuk mempertahankan nilai saat ini.",
      },
      fields: {
        paused: {
          label: "Jeda semua pengiriman siklus hidup",
          description:
            "Aktif = tidak ada kontak yang didaftarkan atau dikirimi email",
        },
        minHoursBetweenEmails: {
          label: "Jeda minimum antar-email (jam)",
          description:
            "Batas frekuensi per kontak, mencakup siklus hidup dan kampanye",
        },
        maxSendsPerRun: {
          label: "Maksimum email per eksekusi",
          description: "Batas pengiriman untuk setiap eksekusi terjadwal",
        },
        autoEnrollWindowDays: {
          label: "Jendela pendaftaran otomatis (hari)",
          description:
            "Eksekusi terjadwal hanya mendaftarkan kontak dengan pemicu dalam rentang ini. Kontak lebih lama diproses melalui backfill.",
        },
        requireUserMarketingConsent: {
          label: "Wajibkan persetujuan pemasaran untuk pengguna",
          description:
            "Aktif = pengguna terdaftar memerlukan persetujuan pemasaran atau langganan buletin terkonfirmasi",
        },
      },
      response: {
        paused: "Dijeda",
        minHoursBetweenEmails: "Jeda minimum antar-email (jam)",
        maxSendsPerRun: "Maksimum email per eksekusi",
        autoEnrollWindowDays: "Jendela pendaftaran otomatis (hari)",
        requireUserMarketingConsent: "Persetujuan pemasaran diwajibkan",
      },
      success: {
        title: "Pengaturan disimpan",
        description: "Pengaturan siklus hidup kini berlaku",
      },
    },
  },
  backfill: {
    post: {
      title: "Backfill siklus hidup",
      titleShort: "Backfill",
      description:
        "Pratinjau lalu daftarkan kontak lama yang memenuhi syarat ke alur yang tepat. Dimulai dari langkah 0 dan disebar dalam rentang pengiriman.",
      container: {
        title: "Backfill kontak yang ada",
        description:
          "Uji coba aktif secara bawaan. Tidak ada email yang dikirim saat dijeda.",
      },
      fields: {
        dryRun: {
          label: "Uji coba (dry run)",
          description: "Hanya menghitung. Matikan untuk mulai mendaftarkan.",
        },
        spreadHours: {
          label: "Sebar selama (jam)",
          description: "Rentang waktu penyebaran pengiriman email pertama",
        },
      },
      response: {
        dryRunResult: "Uji coba",
        segments: "Segmen",
        journey: "Alur",
        eligible: "Memenuhi syarat",
        alreadyEnrolled: "Sudah terdaftar",
        enrolled: "Didaftarkan",
        autoEligible: "Akan didaftarkan oleh eksekusi terjadwal",
        heldSuppressed: "Ditahan: berhenti berlangganan / terpental",
        heldPaid: "Ditahan: sudah berbayar",
        heldNoConsent: "Ditahan: tanpa persetujuan pemasaran",
        heldUnverified: "Ditahan: email belum terverifikasi",
        heldPendingNewsletter: "Ditahan: buletin belum dikonfirmasi",
        heldInactiveAccount: "Ditahan: diblokir / tidak aktif",
        heldNothingDue:
          "Ditahan: tidak ada yang jatuh tempo (aktif, masih punya kredit)",
        heldMicrosoftDeliveryHold:
          "Ditahan: email ke Microsoft (Outlook, Hotmail, Live) dijeda sampai relay kami bisa mengirim",
      },
      success: {
        title: "Backfill selesai",
        description: "Jumlah segmen tersedia di respons",
      },
    },
  },
  overview: {
    get: {
      title: "Alur siklus hidup",
      titleShort: "Siklus hidup",
      description:
        "Alur, pendaftaran, pengiriman, dan konversi. Tombol jeda serta backfill.",
      response: {
        paused: "Dijeda",
        minHoursBetweenEmails: "Jeda minimum antar-email (jam)",
        maxSendsPerRun: "Maksimum email per eksekusi",
        autoEnrollWindowDays: "Jendela pendaftaran otomatis (hari)",
        requireUserMarketingConsent: "Persetujuan pemasaran diwajibkan",
        journeys: "Alur",
        steps: "Langkah",
        enrolled: "Terdaftar",
        active: "Aktif",
        completed: "Selesai",
        exited: "Keluar",
        converted: "Terkonversi",
        unsubscribed: "Berhenti berlangganan",
        sent: "Terkirim",
        sent24h: "Terkirim (24 jam)",
        attributedPaid: "Berbayar setelah terdaftar",
      },
      success: {
        title: "Siklus hidup dimuat",
        description: "Statistik alur berhasil dimuat",
      },
    },
  },
  widget: {
    title: "Alur siklus hidup",
    refresh: "Muat ulang",
    pausedTitle: "Dijeda",
    pausedBody: "Tidak ada yang didaftarkan atau dikirim.",
    liveTitle: "Aktif",
    liveBody: "Email yang jatuh tempo dikirim pada setiap eksekusi.",
    pause: "Jeda semua",
    resume: "Lanjutkan pengiriman",
    settings: "Pengaturan",
    backfill: "Backfill",
    capLine: "Batas: 1 email per {{hours}} jam. Maks. {{max}} per eksekusi.",
    consentOn: "Pengguna wajib menyetujui email pemasaran.",
    consentOff: "Pengguna tidak wajib menyetujui email pemasaran.",
    noJourneys: "Belum ada alur.",
    stepsLine: "{{steps}} langkah",
    enrolled: "Terdaftar",
    active: "Aktif",
    sent: "Terkirim",
    sent24h: "Terkirim (24 jam)",
    converted: "Terkonversi",
    paid: "Jadi berbayar",
    unsubscribed: "Berhenti",
  },
};

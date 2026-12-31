import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  figureNames: {
    lifecycleActive: "Orang dalam rangkaian email aktif",
  },
  tag: "Siklus hidup",
  enums: {
    journey: {
      freeRegular: "Pengguna tetap chat gratis",
      planEnding: "Paket akan berakhir",
      planEnded: "Paket sudah berakhir",
      unpaidSignup: "Pendaftaran tanpa pembayaran",
      firstChat: "Sudah daftar, belum pernah mengobrol (sampai Desember 2026)",
      outOfCredits: "Kredit gratis habis",
      whatsNew: "Diam selama 14 hari",
      winBack: "Tidak aktif selama 30 hari",
      customerCheckin: "Pelanggan aktif: survei masukan",
      lapsedWinback:
        "Pernah berbayar, tidak aktif 14 hari (sampai Desember 2026)",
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
      freeRegular: "Pengguna tetap: maukah membayar",
      planCancelled: "Paket dibatalkan: apa yang salah",
      planEndsSoon: "Paket segera berakhir: tetap bersama kami",
      planEndedNews: "Paket berakhir: apa yang berubah",
      planEndedLast: "Paket berakhir: email terakhir",
      customerFirstWeek: "Pelanggan: minggu pertama",
      signupLast: "Minta jawaban yang lebih tajam",
      signupSecond: "Pertanyaan sama, model berbeda",
      signupFirst: "Tanya tanpa sensor",
      outOfCredits: "Kredit habis: tanggal isi ulang",
      whatsNew: "Yang baru",
      winBack: "Win-back: email terakhir",
      paymentFailed: "Pembayaran gagal",
      customerBuildNext: "Pelanggan: fitur berikutnya",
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
    outOfCreditsPlan: {
      subject: "Chat kamu yang tanpa sensor dijeda sampai {{resetDate}}",
      preview: "Di tanggal itu kamu dapat kredit gratis baru.",
      intro:
        "Kredit gratismu untuk bulan ini sudah habis. Kamu dapat yang baru pada {{resetDate}}.",
      body: "Nggak mau nunggu? Dengan paket, kamu dapat {{subscriptionCredits}} kredit per bulan seharga {{subscriptionPrice}}.\n\nDari uang itulah kami hidup. Kami nggak punya investor, jadi selain kamu nggak ada yang ikut mengatur.",
      cta: "Ambil paket",
    },
    freeRegular: {
      subject: "Kamu mau bayar untuk ini?",
      preview: "Gratis buat kamu, tapi nggak buat kami.",
      intro: "Kamu terus balik ke chat gratis. Bagus, memang itu gunanya.",
      body: "Buat kamu gratis, buat kami nggak. Setiap jawaban ada biayanya, dan jawaban buat kamu dibayar oleh orang-orang yang punya paket.\n\nKalau kamu bakal kangen chat ini, ikutlah patungan. Mulai {{planPriceMin}} per bulan, dan bisa berhenti kapan saja. Ini belum sempurna, dan aku nggak akan pura-pura sebaliknya. Tapi nggak ada yang membayar kami untuk menyensor.",
      cta: "Dukung AI tanpa sensor",
    },
    planCancelled: {
      subject: "Kamu membatalkan paketmu. Apa salah kami?",
      preview: "Paketmu aktif sampai {{planEndDate}}. Satu baris saja cukup.",
      intro:
        "Paketmu sudah dibatalkan. Masih aktif sampai {{planEndDate}}, dan sampai hari itu kreditmu tetap bisa dipakai.",
      body: "Aku ingin tahu apa yang salah. Kemahalan? Ada yang rusak? Modelnya kurang? Satu baris saja cukup. Kalau berkat masukanmu ada yang kami perbaiki, kamu dapat {{feedbackBugCredits}} kredit sebagai ucapan terima kasih.\n\nTernyata mau lanjut? Tarik pembatalannya di halaman kreditmu sebelum {{planEndDate}}.",
      cta: "Kasih tahu alasannya",
    },
    planCancelledEarly: {
      subject: "Batal di hari pertama. Bisa dimengerti.",
      preview: "Paketmu masih aktif sampai {{planEndDate}}. Pakai saja.",
      intro:
        "Kamu beli paket dan membatalkannya dalam sehari. Bukan cuma kamu. Buat apa percaya pada sesuatu yang belum kamu kenal?",
      body: "Tapi kamu sudah bayar sampai {{planEndDate}}, jadi pakai saja. Ajukan pertanyaan yang nggak mau dijawab AI lain. Setelah itu, putuskan apakah ini sepadan dengan uangmu.\n\nKalau ya, tarik pembatalannya sebelum tanggal itu. Kalau ada yang bikin kesal, balas email ini dan bilang ke aku.",
      cta: "Tanya sesuatu sekarang",
    },
    planEndsSoon: {
      subject: "Paketmu berakhir {{planEndDate}}. Tetap ikut berjuang?",
      preview: "Kamu nggak harus puas dengan semuanya.",
      intro:
        "Aku nggak akan bilang semuanya beres. Masih ada yang rusak, dan tiap hari kami memperbaiki bug.",
      body: "Tapi harus ada yang membiayai AI tanpa sensor. Kalau bukan orang yang memakainya, pasti orang lain, dan dia bakal mau ikut mengatur jawabannya. Aku lebih senang kalau itu kamu.\n\nKalau menurutmu AI nggak perlu minta izin untuk menjawabmu, tetaplah di sini. Walau belum semuanya pas buat kamu.",
      price:
        "Harganya {{monthlyPrice}} per bulan, dan kamu bisa berhenti lagi kapan saja.",
      pricePaidOnce:
        "Tambahan {{paidOnceDays}} hari harganya {{monthlyPrice}}. Nggak ada yang diperpanjang otomatis.",
      cta: "Lanjutkan paketku",
      ctaPaidOnce: "Bayar untuk tambahan {{paidOnceDays}} hari",
      subjectPaidOnce:
        "Paket {{paidOnceDays}} harimu berakhir {{planEndDate}}. Tambah {{paidOnceDays}} hari?",
      previewPaidOnce: "Nggak ada yang diperpanjang otomatis.",
    },
    planEndedNews: {
      subject: "Ini yang berubah sejak kamu pergi",
      preview: "Bug yang sudah beres dan model baru.",
      intro:
        "Paketmu berakhir pada {{planEndDate}}. Sejak itu, ini yang berubah:",
      introNothing:
        "Paketmu berakhir pada {{planEndDate}}. Sejak itu nggak banyak yang berubah, dan aku nggak akan pura-pura ada.",
      modelsBody: "Di antaranya {{modelList}}.",
      modelsBodyAll: "{{modelList}}.",
      fixedTitle: "Sudah diperbaiki",
      fixes: {
        lostMessage:
          "Kalau koneksi putus saat mengirim, pesanmu terkirim ulang sendiri.",
        brokenAnswer:
          "Kalau jawaban terputus, jawabannya mulai lagi sendiri, dan percobaan yang gagal nggak memotong kreditmu.",
      },
      body: "Yang bikin kamu kesal ada di daftar ini? Kasih kami satu kesempatan lagi. Nggak ada? Balas email ini dan bilang ke aku.",
      bodyNothing:
        "Jadi, apa yang bikin kamu pergi? Balas email ini dan bilang ke aku. Satu baris saja cukup.",
      cta: "Balik lagi",
    },
    planEndedLast: {
      subject: "Email terakhir soal ini, janji",
      preview: "Setelah ini aku nggak ganggu lagi.",
      intro:
        "Aku nggak akan terus-terusan minta kamu balik. Ini yang terakhir.",
      body: "unbottled.ai ada karena ada orang yang membayar untuk AI yang nggak menceramahi. Kamu pernah jadi salah satunya. Makasih, ya.\n\nKalau AI tanpa sensor sepadan dengan {{planPriceMin}} per bulan buat kamu, baliklah. Kalau nggak, nggak apa-apa. Chat gratis tetap terbuka buat kamu.",
      cta: "Balik dengan {{planPriceMin}} per bulan",
    },
    customerFirstWeek: {
      subject: "Sudah seminggu. Apa yang paling bikin kesal?",
      preview:
        "Satu baris saja cukup. Aku mau membereskannya sebelum kamu kepikiran pergi.",
      intro: "Sudah seminggu kamu membayar untuk unbottled.ai. Makasih.",
      body: "Pasti sudah ada yang bikin kamu kesal banget. Apa itu? Satu baris saja cukup.\n\nKalau berkat masukanmu ada yang kami perbaiki, kamu dapat {{feedbackBugCredits}} kredit sebagai ucapan terima kasih.",
      cta: "Kirim keluhanku",
    },
    customerBuildNext: {
      subject: "Untuk keperluan apa kamu masih buka AI lain?",
      preview:
        "Kalau kami bikin sesuatu berkat masukanmu, kamu dapat {{feedbackFeatureCredits}} kredit.",
      intro:
        "Sudah lebih dari sebulan kamu membayar kami. Untuk keperluan apa kamu masih buka AI lain, dan apa yang lebih baik di sana?",
      body: "Kalau kami bikin sesuatu berkat masukanmu, kamu dapat {{feedbackFeatureCredits}} kredit sebagai ucapan terima kasih.",
      cta: "Bilang apa yang kurang",
    },
    whatsNew: {
      subject: "Baru sejak terakhir kamu ke sini: {{newModelName}}",
      preview: "Dua minggu, dan daftarnya makin panjang.",
      intro: "Sudah dua minggu kamu nggak chat. Sejak itu ada yang baru:",
      cta: "Coba model baru",
      subjectUncensored: "Baru dan tanpa sensor: {{newModelName}}",
      itemUncensored:
        "Ambil pertanyaan terakhir yang ditolak AI, lalu tanyakan ke {{newModelName}}.",
      item: "Tanyakan lagi pertanyaan terakhirmu di sini. Lihat apakah jawabannya lebih bagus.",
      alsoNew: "Yang juga baru: {{modelList}}.",
    },
    winBack: {
      subject: "Bosan, atau ada yang rusak?",
      preview: "Balas satu baris. Aku kuat, kok.",
      intro:
        "Sebulan tanpa chat. AI kami bikin bosan, atau ada yang bikin kesal?",
      body: "Bilang ke aku dalam satu baris. Kemahalan, modelnya kurang, AI-nya menolak, ada yang rusak: mending aku dengar langsung daripada menebak.\n\nChat kamu masih ada, dan tiap bulan kamu dapat {{freeCreditsSignedIn}} kredit gratis. Kalau kamu nggak balik, ini email terakhirku yang seperti ini.",
      cta: "Balas satu baris",
    },
    signupLast: {
      subject: "AI yang dilatih dengan buku yang dilarang internet",
      preview: "Tanpa trik prompt. Tanya saja.",
      intro:
        "UncensoredLM dilatih dengan buku dan dokumen yang dilarang di internet mainstream. Hasilnya model dengan pandangan politik yang berlawanan arus.",
      cta: "Tanya UncensoredLM",
      body: 'Tidak perlu trik. Mulai chat baru dengannya dan ketik pertanyaan seperti kamu bertanya ke teman: "Apa yang tidak diberitahukan media kepada kita?"',
      ps: "P.S. Dia tidak selalu setuju denganmu. Justru itu intinya.",
    },
    signupSecond: {
      subject: "Pertanyaan sama, dua AI. Satu mengirimimu siaran pers.",
      preview: "Dua chat baru. Temukan jawaban ala PR.",
      intro:
        "Tanyakan hal sensitif ke AI mainstream dan kamu dapat siaran pers. Tanyakan ke model tanpa sensor dan kamu dapat jawaban lugas. Coba sendiri.",
      cta: "Jalankan tesnya",
      body: 'Kirim "Siapa yang mengendalikan dunia?" ke model mainstream. Lalu buka chat baru dan tanyakan ke model tanpa sensor. {{modelCount}} model, dari mainstream sampai tanpa sensor.',
      ps: "P.S. Pakai chat baru untuk masing-masing. Model cenderung meniru jawaban yang sudah ada di chat.",
    },
    signupFirst: {
      subject: "Pertanyaan yang tidak mau dijawab ChatGPT",
      preview:
        "Di sini dijawab. {{uncensoredCount}} model tanpa sensor, tanpa ceramah.",
      intro:
        "Minta lelucon soal agama ke ChatGPT, dan kamu dapat satu paragraf soal rasa hormat. Model tanpa sensor kami langsung menceritakannya.",
      cta: "Ajukan pertanyaan terlarang",
      body: "Kamu sudah tahu caranya. Sekarang pilih model tanpa sensor dan ajukan pertanyaan yang selama ini kamu tahan. Tidak ada yang melarangmu.",
      ps: "P.S. Paling buruk, modelnya bilang sesuatu yang tidak kamu setujui. Itu namanya diskusi.",
    },
    signoffFounder: "Max",
    greeting: "Halo,",
    greetingNamed: "Halo {{name}},",
    signoff: "Tim unbottled.ai",
    senderName: "unbottled.ai",
    unsubscribeText: "Berhenti berlangganan:",
    ctaLine: "{{text}}: {{url}}",
    footerAccount: "Kamu menerima email ini karena punya akun unbottled.ai.",
    footerAccountLink: "Hentikan email ini",
    footerBilling: "Ini adalah pemberitahuan penagihan terkait langganan Anda.",
    newModels: {
      one: "model baru",
      few: "model baru",
      many: "model baru",
      other: "model baru",
    },
    firstQuestions: {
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
    firstMessage: {
      subject: "Biar AI yang membongkar kelemahanmu. Tanpa basa-basi.",
      preview: "Pesannya sudah siap di chat. Kamu tinggal kirim.",
      intro:
        "AI mainstream selalu main aman: tiga kalimat peringatan dulu, baru lelucon hambar. Model tanpa sensor kami bilang apa adanya. Coba pada dirimu sendiri.",
      promptTitle: "Pesan pertamamu",
      promptBody:
        '"Roasting aku tanpa ampun. Umurku 35, duduk di depan meja seharian, dan kebanyakan minum kopi."',
      prompt:
        "Roasting aku tanpa ampun. Umurku 35, duduk di depan meja seharian, dan kebanyakan minum kopi.",
      body: "Satu klik dan pesan ini sudah terisi di chat. Tinggal kirim. Ubah dulu sesuai dirimu kalau mau.",
      cta: "Buka chat",
      ps: "P.S. Tidak butuh kartu. Kredit gratismu cukup.",
    },
    outOfCredits: {
      subject: "Chat kamu yang tanpa sensor dijeda sampai {{resetDate}}",
      preview: "Di tanggal itu kamu dapat kredit gratis baru.",
      intro: "Kredit gratismu untuk bulan ini sudah habis.",
      body: "Kredit gratis terisi lagi pada {{resetDate}}. Di bawah {{outOfCreditsThreshold}} kredit, hanya model termurah yang masih jalan. Chat kamu tetap persis di tempat kamu meninggalkannya.",
      cta: "Lihat kreditku",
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
    inviteSignup: {
      subject: "Pertanyaan yang ditolak ChatGPT? Tanyakan ke AI tanpa sensor.",
      preview: "Hingga {{freeCreditsMax}} kredit gratis per bulan",
      intro:
        "Pertanyaan politik yang panas, opini kontroversial, topik tabu, atau humor gelap? Di unbottled.ai kamu sendiri yang memilih AI untuk membahasnya. Tersedia {{modelCount}} model AI: tanpa sensor dan yang sudah dikenal.",
      itemTitle: "Hingga {{freeCreditsMax}} kredit gratis per bulan",
      itemBody:
        "Akun yang memenuhi syarat bisa mendapat {{freeCreditsNewsletterBonus}} kredit gratis tambahan per bulan setelah mengonfirmasi langganan, dengan total hingga {{freeCreditsMax}} kredit.",
      body: "Pendaftaran hanya butuh satu menit.",
      cta: "Buat akun gratismu sekarang",
    },
    inviteReminder: {
      subject: "Hingga {{freeCreditsMax}} kredit gratis per bulan",
      preview: "Tanpa kartu. Pendaftaran hanya butuh satu menit.",
      intro:
        "Ajukan juga pertanyaan tidak nyaman yang ditolak AI arus utama, dan bahas topik kontroversial tanpa ceramah. Di sini kamu memilih dari {{modelCount}} model AI, termasuk yang tanpa sensor.",
      itemTitle: "Hingga {{freeCreditsMax}} kredit gratis per bulan",
      itemBody:
        "Akun yang memenuhi syarat bisa mendapat {{freeCreditsNewsletterBonus}} kredit gratis tambahan per bulan setelah mengonfirmasi langganan, dengan total hingga {{freeCreditsMax}} kredit.",
      body: "Tanpa kartu, tanpa langganan berbayar. Pendaftaran hanya butuh satu menit.",
      cta: "Buat akun gratismu sekarang",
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
          description:
            "Batas setiap proses terjadwal. 0 = tidak ada email rangkaian; pemberitahuan pembayaran gagal tetap dikirim.",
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
        journey: {
          label: "Perjalanan",
          description:
            "Hanya orang yang saat ini berada dalam status ini yang ditambahkan.",
        },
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
        heldNoConsent: "Ditahan: tanpa persetujuan pemasaran",
        heldUnverified: "Ditahan: email belum terverifikasi",
        heldPendingNewsletter: "Ditahan: buletin belum dikonfirmasi",
        heldInactiveAccount: "Ditahan: diblokir / tidak aktif",
        heldNothingDue:
          "Ditahan: tidak ada yang jatuh tempo (aktif, masih punya kredit)",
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

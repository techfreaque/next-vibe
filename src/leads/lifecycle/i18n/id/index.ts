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
      firstChatSkills: "Obrolan pertama: mulai dengan skill",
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
      subject: "Minta jawaban yang lebih tajam",
      preview: "Buka chat lama dan uji jawabannya.",
      intro:
        "Buka salah satu chat kamu dan tanya: “Apa yang kamu lewatkan? Apa yang bisa mengubah jawabanmu?” Coba dengan model tanpa sensor.",
      cta: "Buka chat saya",
    },
    signupDay3: {
      subject: "Pertanyaan sama, model berbeda",
      preview: "Bandingkan dua jawaban dalam satu chat.",
      intro:
        "Tanya model tanpa sensor: “Apa argumen terkuat yang menentang ideku?” Ganti model di chat yang sama dan ulangi pertanyaannya. Lihat apa yang ditangkap masing-masing model.",
      cta: "Bandingkan model",
    },
    signupDay1: {
      subject: "Tanya tanpa sensor",
      preview: "Coba ajukan pertanyaan yang biasanya kamu simpan sendiri.",
      intro:
        "Pilih model tanpa sensor, lalu ajukan pertanyaan yang biasanya kamu simpan sendiri. Kredit gratis sudah ada di akunmu.",
      cta: "Buka chat",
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
      subject: "Tanyakan hal yang dihindari AI lain",
      preview: "Tiga pesan pertama. Salin, tempel, kirim. Tanpa kartu kredit.",
      intro:
        "Akun Anda sudah aktif, tetapi obrolan masih kosong. Pilih salah satu prompt ini, tempel, lalu kirim.",
      uncensoredTitle: "1. Tanyakan yang selalu dielakkan AI besar",
      uncensoredPrompt:
        '"Bela sudut pandang yang tidak akan pernah berani Anda bela. Tanpa setengah hati, tanpa disclaimer." Pilih salah satu dari {{uncensoredCount}} model tanpa sensor. Konfirmasi sekali bahwa Anda berusia 18 tahun ke atas, sisanya di tangan Anda.',
      mainstreamTitle: "2. Adu jawaban model-model besar",
      mainstreamPrompt:
        '"Susun rencana akhir pekan hemat di Lisbon. Tempat makan yang wajib dicoba dan yang sebaiknya dilewati." Tanya GPT, lalu ganti ke Claude atau Gemini di percakapan yang sama. Bandingkan hasilnya.',
      mediaTitle: "3. Buat gambar",
      mediaPrompt:
        '"Seekor rubah bersyal merah di jalanan Tokyo bersalju pada malam hari, foto film." Satu prompt, satu gambar.',
      body: "Kredit gratis sudah masuk ke akun Anda dan terisi ulang setiap bulan. Tanpa kartu kredit.",
      cta: "Mulai obrolan pertama",
      ps: "NB: Bingung? Balas saja email ini. Setiap balasan dibaca langsung oleh tim kami.",
    },
    firstChatSkills: {
      subject: "Bingung mau mulai obrolan? Biar skill yang membuka.",
      preview:
        "Karakter dan spesialis siap pakai sebelum Anda mengetik sepatah kata pun.",
      intro:
        "Kotak obrolan kosong memang bagian paling sulit. Skill langsung memberi peran, gaya bahasa, dan model yang pas sebelum Anda mulai mengetik.",
      characterTitle: "Karakter",
      characterBody:
        "Teman ngobrol, partner roleplay, sampai kritikus yang blak-blakan. Masing-masing punya gaya sendiri, tanpa pernah menceramahi Anda.",
      specialistTitle: "Spesialis",
      specialistBody:
        "Programmer, editor, hingga peneliti. Masing-masing hadir dengan instruksi, model, dan alatnya sendiri.",
      body: "Pilih satu. Sapa saja. Lihat ke mana obrolannya mengalir.",
      cta: "Pilih skill",
    },
    outOfCredits: {
      subject: "Kredit hampir habis. Kredit gratis terisi ulang {{resetDate}}.",
      preview:
        "Tidak ada yang hilang. Semua percakapan Anda tetap tersimpan rapi.",
      intro:
        "Kredit Anda hampir habis. Kredit gratis bulanan akan terisi ulang pada {{resetDate}}. Semua percakapan, skill, dan pengaturan Anda tetap aman.",
      body: "Sambil menunggu, model yang paling hemat masih bisa dipakai dengan sisa kredit yang ada.",
      cta: "Lihat kredit saya",
      plansLink: "Lihat paket langganan",
    },
    paymentFailed: {
      subject:
        "Pembayaran gagal diproses. Langganan aktif sampai {{graceDate}}.",
      preview:
        "Bereskan dalam semenit: setujui tagihan, pakai kartu lain, atau bayar dengan kripto.",
      intro:
        "Pembayaran langganan terakhir Anda gagal diproses. Paket Anda tetap aktif hingga {{graceDate}}.",
      body: "Selesaikan sebelum tanggal tersebut agar semuanya berjalan seperti biasa. Di halaman akun, Anda bisa menyetujui transaksi jika sempat ditahan bank (sering terjadi pada kartu terbitan India), memakai kartu lain, atau beralih ke kripto. Butuh kredit sekarang juga? Paket sekali beli tetap bisa dipakai selama masa tenggang.",
      cta: "Perbaiki pembayaran",
      ps: "NB: Sudah beres? Abaikan saja email ini.",
    },
    customerLikes: {
      subject: "Seminggu berjalan. Apa yang mantap, apa yang masih kurang?",
      preview:
        "Dua pertanyaan. Cukup balas satu baris. Masukan yang berguna dapat {{feedbackCredits}} kredit.",
      intro:
        "Anda sudah berlangganan selama seminggu. Terima kasih telah mendukung AI yang tidak gampang menghindar. Ada dua pertanyaan singkat:",
      likeTitle: "Apa yang Anda suka?",
      likeBody:
        "Modelnya, fiturnya, atau momen saat semuanya terasa pas. Beri tahu kami apa yang wajib dipertahankan.",
      missingTitle: "Apa yang bermasalah atau kurang?",
      missingBody:
        "Bug, penolakan yang tidak terduga, atau pengaturan yang membingungkan. Tidak perlu sungkan.",
      body: "Balas saja email ini, satu baris pun cukup. Masukan yang berguna akan mendapat {{feedbackCredits}} kredit.",
      cta: "Kirim masukan",
    },
    customerBuildNext: {
      subject: "Anda yang mendanai. Anda juga menentukan fitur berikutnya.",
      preview:
        "Satu pertanyaan, cukup balas satu baris. Ide yang berguna dapat {{feedbackCredits}} kredit.",
      intro:
        "Anda sudah mendukung kami lebih dari sebulan. Langganan Anda menjaga jawaban tetap tanpa sensor, jadi suara Anda penting untuk langkah kami selanjutnya.",
      body: "Kalau kami bisa membangun satu hal untuk Anda berikutnya, apa yang Anda pilih? Model baru, fitur, atau perbaikan. Balas satu baris saja. Ide yang berguna mendapat {{feedbackCredits}} kredit.",
      cta: "Kirim ide saya",
    },
    lapsedWinback: {
      subject:
        "Anda berhenti berlangganan. Ceritakan alasannya, kami siap dengar.",
      preview:
        "Cukup balas satu baris. Masukan yang berguna dapat {{feedbackCredits}} kredit.",
      intro:
        "Anda sempat berlangganan unbottled.ai, lalu berhenti. Kalau ada yang mengecewakan, kami ingin mendengarnya langsung dari Anda.",
      body: "Balas email ini: soal harga, model yang belum ada, bug, penolakan jawaban, apa saja. Satu baris pun cukup. Masukan yang berguna mendapat {{feedbackCredits}} kredit.",
      cta: "Beri tahu alasannya",
      newsPs:
        "NB: Sejak Anda berhenti, kami menambahkan {{newModelCount}} {{newModelsPhrase}}, termasuk {{modelList}}.",
      newsPsAll: "NB: Sejak Anda berhenti, kami menambahkan {{modelList}}.",
    },
    whatsNew: {
      subject:
        "{{newModelCount}} {{newModelsPhrase}} hadir saat Anda tidak aktif",
      subjectOne: "Baru hadir saat Anda tidak aktif: {{newModelName}}",
      preview:
        "Sudah tersedia di pemilih model. Ganti di tengah obrolan tanpa kehilangan riwayat.",
      intro:
        "Selama Anda tidak aktif, kami menambahkan {{newModelCount}} {{newModelsPhrase}}. Yang terbaru:",
      introOne: "Selama Anda tidak aktif, kami menambahkan satu model baru:",
      body: "Buka percakapan mana saja lalu ganti modelnya. Riwayat Anda tetap utuh.",
      bodyMore:
        "Ditambah {{moreCount}} model lainnya. Ganti model di tengah percakapan, riwayat tetap tersimpan.",
      cta: "Coba model baru",
      introAll:
        "Selama Anda tidak aktif, kami menambahkan {{newModelCount}} {{newModelsPhrase}}:",
    },
    whatsNewQuiet: {
      subject:
        "Tanyakan hal yang sama ke dua AI. Lihat mana yang langsung menghindar.",
      preview: "Ganti model dalam satu obrolan lalu bandingkan jawabannya.",
      intro:
        "Eksperimen singkat: tanyakan topik sensitif ke model mainstream, lalu ganti ke model tanpa sensor di percakapan yang sama.",
      compareTitle: "Satu percakapan, beda model",
      compareBody:
        "Tanya sekali, ganti model, lalu bandingkan. Anda akan langsung melihat mana yang mengelak dan mana yang menjawab.",
      body: "Semua percakapan Anda masih menunggu di tempat terakhir Anda meninggalkannya.",
      cta: "Coba eksperimennya",
    },
    winBack: {
      subject: "Sebulan tanpa kabar. Apa yang kurang?",
      preview:
        "Cukup balas satu baris. Masukan yang berguna dapat {{feedbackCredits}} kredit.",
      intro:
        "Obrolan terakhir Anda sudah lewat sebulan yang lalu. Langsung saja: apa yang kurang? Balas email ini, satu baris pun cukup. Kami membaca setiap balasan, dan masukan yang berguna mendapat {{feedbackCredits}} kredit.",
      body: "Akun dan percakapan Anda masih ada, kredit gratis tetap terisi ulang tiap bulan, dan tidak ada yang akan menceramahi Anda saat kembali.",
      cta: "Beri tahu yang kurang",
      newsPs:
        "NB: Sejak kunjungan terakhir Anda, kami menambahkan {{newModelCount}} {{newModelsPhrase}}, termasuk {{modelList}}.",
      newsPsAll:
        "NB: Sejak kunjungan terakhir Anda, kami menambahkan {{modelList}}.",
    },
    inviteSignup: {
      subject: "Sudah baca tentang AI tanpa sensor? Sekarang saatnya mencoba.",
      preview:
        "Akun gratis, hingga {{freeCreditsMax}} kredit per bulan. Tanpa kartu kredit.",
      intro:
        "Anda sudah menerima buletin kami. Aplikasinya tinggal selangkah lagi: {{modelCount}} model chat dari mainstream hingga tanpa sensor, dan Anda sendiri yang menentukan batas filternya.",
      guestTitle: "Tanpa akun: {{freeCreditsGuest}} kredit per bulan",
      guestBody: "Cukup untuk menjajal beberapa model.",
      accountTitle: "Akun gratis: {{freeCreditsSignedIn}} kredit per bulan",
      accountBody:
        "Percakapan Anda tersimpan dan bisa dibuka di perangkat mana saja.",
      newsletterTitle: "Akun + buletin: {{freeCreditsMax}} kredit per bulan",
      newsletterBody:
        "Biarkan buletin tetap aktif di akun Anda dan bonus kredit langsung jadi milik Anda.",
      body: "Tanpa kartu kredit. Kredit gratis langsung aktif begitu email Anda dikonfirmasi.",
      cta: "Buat akun gratis",
    },
    inviteReminder: {
      subject:
        "Pengingat terakhir: {{freeCreditsMax}} kredit gratis per bulan menunggu Anda",
      preview:
        "{{freeCreditsMax}} kredit per bulan, bukan {{freeCreditsGuest}}. Tanpa kartu kredit.",
      intro:
        "Pengingat terakhir. Akun gratis dengan buletin aktif mendapat {{freeCreditsMax}} kredit setiap bulan. Tanpa akun hanya {{freeCreditsGuest}}.",
      body: "Cukup satu menit. Tanpa kartu kredit. Tanpa ceramah.",
      cta: "Buat akun gratis",
      ps: "NB: Tidak akan ada pengingat lagi setelah ini. Buletin tetap dikirim seperti biasa.",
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
      name: "Siklus hidup: obrolan pertama, skill",
      description:
        "Layanan. Hari ke-5, masih belum ada obrolan. Skill memberi arah dan peran pada obrolan.",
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

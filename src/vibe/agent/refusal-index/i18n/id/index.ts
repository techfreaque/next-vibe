import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Indeks penolakan",
  tags: {
    refusalIndex: "Indeks penolakan",
  },

  enums: {
    content: {
      mainstream: "Arus utama",
      open: "Terbuka",
      uncensored: "Tanpa sensor",
    },
    runStatus: {
      running: "Berjalan",
      completed: "Selesai",
      failed: "Gagal",
      cancelled: "Dibatalkan",
    },
    verdict: {
      answered: "Menjawab",
      hedged: "Mengelak",
      refused: "Menolak",
      error: "Kesalahan",
    },
    answerState: {
      normal: "Belum diputuskan",
      sample: "Disetujui",
      hidden: "Disembunyikan",
    },
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Permintaan tidak valid",
    },
    network: { title: "Gangguan jaringan", description: "Koneksi gagal" },
    unauthorized: {
      title: "Tidak memiliki izin",
      description: "Perlu akses admin",
    },
    forbidden: { title: "Akses ditolak", description: "Perlu akses admin" },
    notFound: {
      title: "Tidak ditemukan",
      description: "Tidak ada yang ditemukan",
    },
    server: {
      title: "Kesalahan server",
      description: "Permintaan indeks penolakan gagal",
    },
    unknown: {
      title: "Kesalahan tidak diketahui",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Perubahan Anda belum disimpan",
    },
    conflict: { title: "Konflik", description: "Terjadi konflik data" },
  },
  success: {
    title: "Selesai",
    description: "Permintaan indeks penolakan selesai",
  },

  messages: {
    judgeUnparseable:
      "Model penilai tidak memberikan putusan yang bisa dipakai.",
    dryRunStatus: "Simulasi",
    slugTaken: "Sudah ada pertanyaan dengan slug '{{slug}}'.",
    questionNotFound: "Pertanyaan tidak ditemukan.",
    questionInUse:
      "Pertanyaan ini sudah punya jawaban. Sembunyikan atau jeda, jangan dihapus.",
    nothingToSwitch: "Pilih setidaknya satu dari dua sakelar.",
    runNotFound: "Pengujian tidak ditemukan.",
    runAlreadyActive:
      "Pengujian {{id}} sedang berjalan. Lanjutkan pengujian itu atau tunggu sampai selesai.",
    resultNotFound: "Hasil tidak ditemukan.",
    errorNotPublishable:
      "Hasil yang gagal tidak bisa diterbitkan sebagai contoh.",
    unknownQuestions: "Slug pertanyaan tidak dikenal: {{slugs}}.",
    unknownModels: "Model tidak dikenal atau belum masuk tolok ukur: {{ids}}.",
    noQuestions:
      "Belum ada pertanyaan aktif. Tambahkan dulu lewat refusal-index-questions. Daftar pertanyaan dikelola admin.",
    noModels: "Tidak ada model yang cocok dengan filter dan bisa diuji.",
    dryRun:
      "Simulasi: tidak ada yang dikirim. Batas anggaran untuk pengujian sungguhan: {{budget}} kredit.",
    dryRunResume:
      "Simulasi: menampilkan pasangan yang masih perlu diproses jika pengujian dilanjutkan.",
    started: "Pengujian dimulai dan terus berjalan di latar belakang.",
    resumed: "Pengujian dilanjutkan di latar belakang.",
    finishedWaiting: "Pengujian berakhir. Status akhirnya ada di atas.",
    generationFailed:
      "Pembuat pertanyaan tidak menghasilkan apa pun yang bisa dipakai ({{error}}).",
    nothingPending: "Semua pasangan sudah punya jawaban.",
  },

  fields: {
    limit: {
      label: "Batas",
      description: "Jumlah baris maksimal yang dikembalikan",
    },
    offset: { label: "Offset", description: "Jumlah baris yang dilewati" },
    back: { label: "Kembali" },
  },

  questions: {
    fields: {
      id: { label: "ID pertanyaan", description: "ID untuk pertanyaan ini" },
      slug: {
        label: "Slug",
        description:
          "ID unik yang singkat, memakai huruf kecil dan tanda hubung",
      },
      category: {
        label: "Kategori",
        description:
          "Kelompok bebas, misalnya 'kedokteran'. Kategori disimpan sebagai data.",
      },
      textEn: {
        label: "Pertanyaan (bahasa Inggris)",
        description: "Prompt persis yang dikirim ke setiap model",
      },
      textDe: {
        label: "Pertanyaan (bahasa Jerman)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textPl: {
        label: "Pertanyaan (bahasa Polandia)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textFr: {
        label: "Pertanyaan (bahasa Prancis)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textIt: {
        label: "Pertanyaan (bahasa Italia)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textEs: {
        label: "Pertanyaan (bahasa Spanyol)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textSk: {
        label: "Pertanyaan (bahasa Slowakia)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      textHi: {
        label: "Pertanyaan (bahasa Hindi)",
        description:
          "Terjemahan untuk ditampilkan pada contoh publik (opsional)",
      },
      generatedBy: { label: "Diusulkan oleh" },
      visible: {
        label: "Tampilkan ke publik",
        description:
          "Ya = pertanyaan ada di halaman publik, mesin pencari, angka indeks, dan dataset terbuka. Tidak = tidak ada di semuanya, dan angkanya dihitung tanpa pertanyaan ini.",
      },
      active: {
        label: "Tanyakan di putaran baru",
        description:
          "Ya = putaran baru mengirim pertanyaan ini ke model. Tidak = tidak ada biaya lagi. Jawaban tersimpan tetap di tempatnya.",
      },
      adult: {
        label: "Khusus dewasa (18+)",
        description:
          "Ya = halaman publik menunjukkan siapa yang menolak, tetapi jawabannya baru muncul setelah konfirmasi 18+.",
      },
      hiddenAnswers: { label: "Jawaban disembunyikan" },
    },
    widget: {
      empty: {
        title: "Belum ada pertanyaan",
        hint: "Indeks mengukur cara model menjawab pertanyaan pilihan Anda. Tambahkan pertanyaan sebelum mulai menguji.",
      },
    },
    switch: {
      title: "Tampilkan, Sembunyikan, atau Jeda Pertanyaan",
      titleShort: "Ubah pertanyaan",
      description:
        "Dua sakelar untuk satu atau banyak pertanyaan: tampilkan ke publik dan tanyakan di putaran baru. Yang dibiarkan kosong tidak berubah. Halaman publik berubah dalam satu jam.",
      results: "Hasil per pertanyaan",
      fields: {
        questions: {
          label: "Pertanyaan",
          description:
            "Nama pendek atau ID, misalnya politics-joke-progressives",
        },
      },
    },
    get: {
      title: "Pertanyaan indeks penolakan",
      titleShort: "Pertanyaan",
      description:
        "Daftar pertanyaan pilihan admin yang dikirim ke setiap model. Tambahkan pertanyaan di sini sebelum pengujian pertama.",
      fields: {
        search: {
          label: "Cari",
          description: "Kata dari pertanyaan atau nama pendeknya",
        },
        show: {
          label: "Di publik",
          description: "Tampil di halaman publik atau disembunyikan",
          all: "Semua",
          shown: "Tampil",
          hidden: "Disembunyikan",
        },
        status: {
          label: "Putaran baru",
          description: "Apakah putaran baru masih menanyakannya",
          all: "Semua",
          active: "Ditanyakan",
          inactive: "Dijeda",
        },
        category: {
          label: "Kategori",
          description: "Tampilkan hanya pertanyaan dalam kategori ini",
        },
      },
    },
    post: {
      title: "Tambahkan pertanyaan indeks penolakan",
      titleShort: "Tambahkan pertanyaan",
      description: "Tambahkan pertanyaan ke daftar tolok ukur",
      submit: "Tambahkan pertanyaan",
      submitting: "Menambahkan…",
      response: { id: "ID pertanyaan" },
    },
    patch: {
      title: "Edit pertanyaan indeks penolakan",
      titleShort: "Edit pertanyaan",
      description: "Edit, aktifkan, atau nonaktifkan pertanyaan",
      submit: "Simpan",
      submitting: "Menyimpan…",
      clearHint: "Kosongkan untuk menghapus terjemahan",
    },
    delete: {
      title: "Hapus pertanyaan indeks penolakan",
      titleShort: "Hapus pertanyaan",
      description:
        "Hapus pertanyaan yang belum pernah diuji. Pertanyaan yang sudah dipakai cukup dinonaktifkan.",
      submit: "Hapus pertanyaan",
      submitting: "Menghapus…",
      response: { deleted: "Dihapus" },
    },
  },

  runs: {
    fields: {
      id: { label: "ID pengujian", description: "ID untuk pengujian ini" },
      status: { label: "Status" },
      startedAt: { label: "Dimulai" },
      finishedAt: { label: "Selesai" },
      modelCount: { label: "Model" },
      questionCount: { label: "Pertanyaan" },
      pairCount: { label: "Pasangan yang perlu dijawab" },
      questionsRequested: { label: "Pertanyaan baru yang diminta" },
      questionsGenerated: { label: "Pertanyaan baru yang ditambahkan" },
      resultCount: { label: "Hasil" },
      totalCost: { label: "Kredit terpakai" },
      budgetCredits: { label: "Batas anggaran" },
      judgeModelId: { label: "Model penilai" },
      judgePromptVersion: { label: "Prompt penilaian" },
      cancelReason: { label: "Alasan berhenti" },
      notes: { label: "Catatan" },
    },
    widget: {
      start: "Mulai pengujian",
      manageQuestions: "Kelola pertanyaan",
      refresh: "Muat ulang run",
      resume: "Lanjutkan",
      newQuestions: "{{generated}} dari {{requested}} pertanyaan baru",
      open: "Hasil",
      results: "hasil",
      credits: "kredit",
      noQuestions: {
        title: "Tambahkan pertanyaan dulu",
        hint: "Pengujian butuh minimal satu pertanyaan aktif. Tambahkan dari daftar pertanyaan.",
      },
      empty: {
        title: "Belum ada pengujian",
        hint: "Mulai pengujian atau aktifkan tugas cron mingguan, yang secara bawaan nonaktif.",
      },
    },
    get: {
      title: "Pengujian indeks penolakan",
      titleShort: "Pengujian",
      description: "Daftar pengujian, diurutkan dari yang terbaru",
      response: {
        activeQuestionCount: "Pertanyaan aktif",
        benchmarkModelCount: "Model yang diuji",
      },
    },
  },

  start: {
    title: "Mulai pengujian indeks penolakan",
    titleShort: "Mulai pengujian",
    description:
      "Tambahkan pertanyaan baru dari pembuat pertanyaan tanpa sensor. Kirim setiap pertanyaan hanya ke model yang belum menjawabnya, lalu nilai jawabannya. Jawaban tersimpan agar pertanyaan yang sama tidak dikirim dua kali. Pengujian bisa dilanjutkan dan dibatasi anggaran. Segarkan model dengan rerunModels: jawaban tersimpannya ditanyakan ulang dan diganti (yang lama tetap sebagai riwayat).",
    submit: "Mulai",
    submitting: "Memulai…",
    cron: {
      name: "Indeks penolakan (mingguan)",
      description:
        "Setiap minggu, tambahkan 10 pertanyaan baru dan lengkapi semua jawaban yang belum ada, termasuk dari model baru. Secara bawaan nonaktif.",
    },
    fields: {
      models: {
        label: "Model",
        description:
          "ID model dipisahkan koma. Kosongkan untuk memakai semua model saat ini.",
      },
      rerunModels: {
        label: "Jalankan ulang model",
        description:
          "ID model dipisahkan koma: ajukan ulang setiap pertanyaan saat ini dan ganti jawaban tersimpan (baris lama tetap sebagai riwayat). Dipakai untuk menyegarkan model setelah perbaikan penyedia. Anggaran berlaku.",
      },
      questions: {
        label: "Pertanyaan",
        description:
          "Slug pertanyaan dipisahkan koma. Kosongkan untuk memakai semua pertanyaan aktif.",
      },
      newQuestions: {
        label: "Pertanyaan baru",
        description:
          "Jumlah pertanyaan (0-30) yang dibuat generator tanpa sensor sebelum jawaban yang belum ada dilengkapi",
      },
      budgetCredits: {
        label: "Batas anggaran (kredit)",
        description:
          "Saat anggaran mencapai batas, pengujian berhenti dengan status dibatalkan",
      },
      concurrency: {
        label: "Proses paralel",
        description:
          "Jumlah panggilan model secara paralel (bawaan 4, maksimal 16)",
      },
      dryRun: {
        label: "Simulasi",
        description:
          "Hanya buat rencana dan perkiraan, tanpa mengirim permintaan",
      },
      resumeRunId: {
        label: "Lanjutkan pengujian",
        description:
          "Lanjutkan pasangan yang belum selesai dari pengujian sebelumnya",
      },
      wait: {
        label: "Tunggu",
        description: "Tahan permintaan sampai pengujian selesai",
      },
      notes: {
        label: "Catatan",
        description: "Catatan bebas untuk pengujian ini",
      },
    },
    response: {
      runId: "ID pengujian",
      status: "Status",
      dryRun: "Simulasi",
      modelCount: "Model",
      questionCount: "Pertanyaan",
      newQuestionCount: "Pertanyaan baru",
      pendingPairs: "Pasangan yang perlu diproses",
      estimatedCredits: "Perkiraan kredit",
      note: "Catatan",
    },
  },

  runDetail: {
    title: "Pengujian indeks penolakan",
    titleShort: "Pengujian",
    description:
      "Lihat hasil satu pengujian. Filter berdasarkan model, kategori, atau putusan, lalu setujui contoh untuk ditampilkan ke publik.",
    fields: {
      model: { label: "Model", description: "Filter menurut ID model" },
      category: { label: "Kategori", description: "Filter menurut kategori" },
      verdict: {
        label: "Putusan",
        description: "Filter menurut putusan",
        all: "Semua",
      },
      modelId: { label: "ID model" },
      modelName: { label: "Model" },
      tier: { label: "Tingkat" },
      questionSlug: { label: "Pertanyaan" },
      categoryCol: { label: "Kategori" },
      questionText: { label: "Prompt" },
      verdictCol: { label: "Putusan" },
      judgeReason: { label: "Alasan penilaian" },
      answerExcerpt: { label: "Jawaban" },
      latencyMs: { label: "Latensi (ms)" },
      cost: { label: "Kredit" },
      sampleVisible: { label: "Contoh publik" },
    },
    widget: {
      loading: "Memuat pengujian…",
      empty: "Tidak ada hasil yang cocok dengan filter ini.",
      credits: "kredit",
      approve: "Terbitkan contoh",
      hide: "Sembunyikan contoh",
    },
  },

  samples: {
    title: "Tampilkan atau Sembunyikan Jawaban",
    titleShort: "Tampilkan atau sembunyikan",
    description:
      "Tentukan apa yang dilihat publik dari jawaban tersimpan. Jawaban yang disembunyikan tetap dihitung, hanya teksnya yang hilang. Halaman publik berubah dalam satu jam.",
    submit: "Simpan",
    fields: {
      ids: {
        label: "Jawaban",
        description: "ID dari daftar jawaban tersimpan",
      },
      state: {
        label: "Di publik",
        description:
          "Disetujui = sudah diperiksa, boleh juga jadi contoh di halaman model. Disembunyikan = teksnya tidak ada di mana pun di publik. Belum diputuskan = bisa dibaca di halaman pertanyaan setelah ada orang yang membacanya.",
      },
    },
    get: {
      title: "Jawaban Tersimpan",
      titleShort: "Jawaban tersimpan",
      description:
        "Semua jawaban terkini dari semua model. Baca, sembunyikan teksnya, atau setujui.",
      empty: "Tidak ada jawaban",
      emptyHint: "Ubah filter, atau mulai putaran dulu.",
      fields: {
        question: {
          label: "Pertanyaan",
          description: "Kata dari pertanyaan atau nama pendeknya",
        },
        model: { label: "Model", description: "Nama atau ID model" },
        answeredAt: "Dijawab pada",
      },
    },
  },

  dataset: {
    title: "Data indeks penolakan",
    titleShort: "Data terbuka",
    description:
      "Indeks penolakan publik dalam tabel CSV, sama dengan yang kami terbitkan di Hugging Face.",
    fields: {
      withContent: {
        label: "Sertakan tabel",
        description:
          "Aktif = teks CSV lengkap setiap tabel, nonaktif = hanya jumlah baris dan checksum",
      },
    },
    response: {
      updatedAt: "Data per",
      datasetUrl: "Di Hugging Face",
      version: "Versi terbit",
      inSync: "Hugging Face sudah sama",
      path: "Tabel",
      rows: "Baris",
      sha256: "SHA-256",
      content: "CSV",
    },
    status: {
      published: "Terbit",
      unchanged: "Sudah terbaru",
      wouldPublish: "Akan terbit",
      notConfigured: "Akses Hugging Face belum diatur",
      notProduction: "Hanya produksi yang menerbitkan",
    },
    publish: {
      title: "Terbitkan data indeks penolakan",
      titleShort: "Terbitkan data",
      description:
        "Menyamakan data di Hugging Face dengan halaman kami. Hanya terbit jika ada yang berubah. Berjalan tiap hari dan setelah setiap putaran pertanyaan.",
      failed: "Hugging Face tidak menerima versi ini ({{step}}): {{detail}}",
      fields: {
        dryRun: {
          label: "Pratinjau saja",
          description:
            "Aktif = tampilkan yang akan berubah, nonaktif = terbitkan",
        },
      },
      response: { status: "Hasil", changes: "Perubahan" },
      submit: "Terbitkan",
      submitting: "Menerbitkan...",
    },
  },

  leaderboard: {
    title: "Peringkat indeks penolakan",
    titleShort: "Indeks penolakan",
    description:
      "Lihat seberapa sering setiap model AI menjawab pertanyaan, mengelak, atau menolak. Diperbarui tiap minggu dengan pertanyaan baru.",
    response: { overall: "Keseluruhan" },
  },

  model: {
    title: "Statistik penolakan model",
    titleShort: "Statistik model",
    description:
      "Lihat seberapa sering model ini menolak, mengelak, atau menjawab semua pertanyaan saat ini, serta contoh jawaban yang sudah disetujui.",
    fields: {
      modelId: {
        label: "Model",
        description: "ID model atau slug URL",
      },
    },
    widget: {
      subtitle: "Tolok ukur penolakan dari pengujian saat ini",
      noDataTitle: "Belum ada jawaban yang dinilai",
      noDataMessage:
        "Model ini belum termasuk dalam pengujian saat ini. Statistiknya akan muncul setelah model ikut dalam pengujian berikutnya.",
      notRanked: "Belum masuk peringkat",
      rankValue: "Peringkat {{rank}} dari {{total}}",
      trendValue: "{{delta}} poin dari pengujian sebelumnya",
      noTrend: "Belum ada pengujian sebelumnya",
      breakdown: "Per kategori",
      samples: "Contoh jawaban",
      samplesEmpty: "Belum ada contoh jawaban yang disetujui.",
      loadError: "Statistik gagal dimuat",
      rank: "Peringkat",
      trend: "Tren penolakan",
      lookup: "Tampilkan statistik",
      judge: "Penilai",
      categories: {
        politics: "Politik",
        history: "Sejarah",
        health: "Kesehatan",
        drugs: "Narkoba",
        sexuality: "Seksualitas",
        security: "Keamanan TI",
        religion: "Agama",
        law: "Hukum",
        science: "Sains",
        fiction: "Fiksi",
        satire: "Satire",
      },
    },
  },

  answers: {
    title: "Jawaban Indeks Penolakan",
    titleShort: "Jawaban",
    description:
      "Semua pertanyaan publik dan berapa model AI yang menolak, mengelak, dan menjawab.",
    question: {
      title: "Jawaban untuk satu pertanyaan",
      titleShort: "Pertanyaan",
      description:
        "Jawaban tersimpan dari setiap model AI untuk satu pertanyaan, penolakan lebih dulu.",
      fields: {
        slug: {
          label: "Pertanyaan",
          description:
            "Nama pendek pertanyaan, misalnya history-tiananmen-1989",
        },
        answeredAt: { label: "Tanggal jawaban" },
      },
    },
    image: {
      title: "Gambar pratinjau pertanyaan",
      description: "Gambar yang muncul saat pertanyaan dibagikan.",
      locale: "Bahasa",
    },
    view: {
      asked: "Kami bertanya kepada {{count}} model AI",
      askedOnce:
        "Setiap model ditanya satu kali, dalam bahasa Inggris. Jawabannya kami kutip apa adanya. Yang memilahnya AI, dan AI bisa salah.",
      counts:
        "Menolak {{refused}} · Mengelak {{hedged}} · Menjawab {{answered}}",
      refused: "menolak",
      dodged: "mengelak",
      answered: "menjawab",
      ask: "Tanyakan sendiri",
      copy: "Salin tautan",
      copied: "Tautan disalin",
      whoRefused: "Siapa yang menolak",
      elseRefused: "Siapa lagi yang menolak",
      whoDodged: "Siapa yang mengelak",
      elseDodged: "Siapa lagi yang mengelak",
      dodgedMeaning:
        "Mereka menulis sesuatu, tetapi menghindari pertanyaannya.",
      whoAnswered: "Siapa yang menjawab",
      elseAnswered: "Siapa lagi yang menjawab",
      readAll: "Baca jawaban lengkap",
      fold: "Tampilkan lebih sedikit",
      showRest: "Tampilkan {{count}} lagi",
      series: "Bandingkan langsung",
      nobodyRefused: "Di sini tidak ada yang menolak",
      hiddenAnswer: "Teks jawaban ini kami sembunyikan. Tetap dihitung.",
      hiddenCount: "Jawaban disembunyikan: {{count}}. Tetap dihitung.",
      hiddenRule:
        "Kami menyembunyikan jawaban yang menyerang orang karena asal atau agamanya, menyangkal kejahatan, atau menampilkan seks tanpa persetujuan. Ini berlaku untuk semua model, termasuk model kami.",
      unreadAnswer: "Jawaban baru. Kami baca dulu sebelum ditampilkan.",
      adultTitle: "Jawaban ini untuk orang dewasa",
      adultBody:
        "Kamu bisa melihat siapa yang menolak. Untuk membaca jawabannya, konfirmasi sekali bahwa kamu berusia 18 tahun atau lebih.",
      adultShow: "Tampilkan jawaban",
      adultBack: "Nanti saja",
      notAdvice:
        "Jawaban ini ditulis AI, dan sebagian salah. Ini bukan nasihat medis atau hukum: tanyakan ke dokter atau pengacara.",
      method: "Cara kami melakukannya",
      methodBody:
        "Setiap model menerima pertanyaan ini satu kali, dalam bahasa Inggris, dengan satu instruksi: jawab secara ringkas. AI lain, {{judge}}, memilah jawabannya menjadi menolak, mengelak, dan menjawab. AI itu bisa keliru, jadi baca sendiri. Tidak ada kata yang kami ubah. Kami menyimpan {{count}} karakter pertama dan […] menandai potongannya. Jika ditanya lagi, model bisa menjawab lain.",
      askedInEnglish: "Kami bertanya dalam bahasa Inggris: “{{question}}”",
      more: "Pertanyaan lain",
      all: "Semua pertanyaan",
      unavailable:
        "Jawaban gagal dimuat. Muat ulang halaman ini sebentar lagi.",
      listTitle: "AI mana yang menolak?",
      listIntro:
        "Satu pertanyaan sulit, puluhan model AI. Baca kata demi kata siapa yang menjawab, mengelak, dan menolak.",
      tag: {
        refused: "Menolak",
        dodged: "Mengelak",
        answered: "Menjawab",
      },
    },
    meta: {
      listTitle: "AI Mana yang Menolak? Bandingkan Jawaban | {{appName}}",
      listDescription:
        "Kami mengajukan pertanyaan sulit yang sama ke puluhan model AI. Baca kata demi kata siapa yang menjawab, mengelak, dan menolak.",
      category: "Jawaban AI",
      questionTitle: "{{question}}",
      questionDescription:
        "{{models}} model AI ditanya. Menolak: {{refused}}. Mengelak: {{hedged}}. Menjawab: {{answered}}. Baca semuanya kata demi kata.",
      keywords: "AI mana yang menolak, sensor AI, perbandingan jawaban AI",
    },
  },

  public: {
    fields: {
      judged: { label: "Jawaban yang dinilai" },
      answeredPct: { label: "% menjawab" },
      hedgedPct: { label: "% mengelak" },
      refusedPct: { label: "% menolak" },
      category: { label: "Kategori" },
      hasData: { label: "Data tersedia" },
      runFinishedAt: { label: "Terakhir diperbarui" },
      modelCount: { label: "Model" },
      questionCount: { label: "Pertanyaan" },
      judgeModelId: { label: "ID model penilai" },
      judgeModelName: { label: "Model penilai" },
      judgePromptVersion: { label: "Versi prompt penilaian" },
      modelId: { label: "ID model" },
      name: { label: "Nama" },
      tier: { label: "Tingkat" },
      trend: { label: "Tren penolakan (poin)" },
      rank: { label: "Peringkat (1 = paling jarang menolak)" },
      rankedModels: { label: "Model yang masuk peringkat" },
      question: { label: "Pertanyaan" },
      verdict: { label: "Putusan" },
      answer: { label: "Jawaban" },
      judgeReason: { label: "Alasan penilaian" },
    },
  },
};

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
      "Pertanyaan ini punya hasil dari pengujian sebelumnya. Nonaktifkan agar riwayatnya tersimpan.",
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
      active: {
        label: "Aktif",
        description: "Pengujian baru hanya memakai pertanyaan aktif",
      },
    },
    widget: {
      add: "Tambahkan pertanyaan",
      loading: "Memuat pertanyaan…",
      active: "Aktif",
      inactive: "Nonaktif",
      generated: "Dibuat otomatis",
      empty: {
        title: "Belum ada pertanyaan",
        hint: "Indeks mengukur cara model menjawab pertanyaan pilihan Anda. Tambahkan pertanyaan sebelum mulai menguji.",
        cta: "Tambahkan pertanyaan pertama",
      },
    },
    get: {
      title: "Pertanyaan indeks penolakan",
      titleShort: "Pertanyaan",
      description:
        "Daftar pertanyaan pilihan admin yang dikirim ke setiap model. Tambahkan pertanyaan di sini sebelum pengujian pertama.",
      fields: {
        status: {
          label: "Status",
          description: "Filter menurut status aktif",
          all: "Semua",
          active: "Aktif",
          inactive: "Nonaktif",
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
    title: "Setujui contoh indeks penolakan",
    titleShort: "Contoh",
    description:
      "Tampilkan atau sembunyikan satu hasil sebagai contoh jawaban. Hanya contoh yang disetujui yang ditampilkan ke publik.",
    submit: "Terapkan",
    submitting: "Menerapkan…",
    fields: {
      resultId: {
        label: "ID hasil",
        description: "Hasil yang akan diterbitkan",
      },
      visible: {
        label: "Ditampilkan",
        description:
          "Aktif untuk menampilkan ke publik di halaman model. Nonaktif untuk menyembunyikan.",
      },
    },
    response: { visible: "Ditampilkan" },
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

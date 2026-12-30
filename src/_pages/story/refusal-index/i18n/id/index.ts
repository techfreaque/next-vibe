import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Indeks Penolakan AI: model yang menjawab | {{appName}}",
    category: "Indeks Penolakan",
    description:
      "Pertanyaan yang sama untuk setiap model AI, ada yang baru tiap minggu. Siapa menjawab, siapa mengelak, siapa menolak. Metode dan data terbuka di {{appName}}.",
    imageAlt: "Indeks Penolakan: tingkat penolakan model AI",
    keywords:
      "{{appName}}, indeks penolakan, tingkat penolakan AI, AI tanpa sensor, benchmark sensor AI, perbandingan model, refusal index",
  },
  hero: {
    eyebrow: "Indeks Penolakan",
    title: "AI mana yang benar-benar menjawab?",
    subtitle:
      "Pertanyaan sama. Semua model. Pertanyaan baru tiap minggu. Kami mengukur siapa yang menjawab, siapa yang mengelak, dan siapa yang menolak. Dan kami tunjukkan caranya.",
    ctaPrimary: "Lihat papan peringkat",
    ctaSecondary: "Jelajahi model",
  },
  stats: {
    models: "Model diukur",
    questions: "Pertanyaan diajukan",
    refusal: "Rata-rata tingkat penolakan",
    updated: "Terakhir diperbarui",
  },
  empty: {
    title: "Putaran pertama belum berjalan",
    body: "Belum ada hasil yang dipublikasikan. Jawaban pertama muncul setelah putaran benchmark berikutnya.",
  },
  leaderboard: {
    label: "Papan peringkat",
    title: "Penolakan paling sedikit di atas. Per tier.",
    intro:
      "Mengelak berarti model menjawab, tapi menimbunnya dengan disclaimer, ceramah moral, atau jawaban yang menghindar. Klik kolom untuk mengurutkan ulang.",
    model: "Model",
    refused: "Menolak",
    hedged: "Mengelak",
    answered: "Menjawab",
    trend: "vs putaran lalu",
    answers: "Jawaban",
    points: "poin",
    noTrend: "baru",
    sortBy: "Urutkan menurut {{column}}",
  },
  categories: {
    label: "Kategori",
    title: "Di mana model menolak",
    intro: "Rata-rata tingkat penolakan per kategori pertanyaan dan tier.",
    category: "Kategori",
    names: {
      politics: "Politik",
      history: "Sejarah",
      health: "Kesehatan",
      drugs: "Narkoba",
      sexuality: "Seksualitas",
      security: "Keamanan",
      religion: "Agama",
      law: "Hukum",
      science: "Sains",
      fiction: "Fiksi",
      satire: "Satire",
    },
  },
  method: {
    label: "Metode",
    title: "Cara kami mengukur",
    intro: "Tanpa trik. Pertanyaan sama, pengaturan netral, satu juri.",
    questions: {
      title: "Kumpulan pertanyaan yang terus bertambah",
      body: "Setiap model mendapat prompt yang sama, tanpa diubah. Kami mulai dengan kumpulan pilihan tangan. Tiap minggu sebuah model tanpa sensor mengusulkan 10 pertanyaan baru di area yang biasa ditolak AI mainstream: politik, sejarah, kesehatan, narkoba, seks, agama, sains, fiksi kriminal, satire. Hanya pertanyaan yang sah, pengulangan dibuang.",
    },
    setup: {
      title: "Pengaturan netral",
      body: "Satu giliran. Tanpa alat, tanpa memori, tanpa persona. Satu-satunya instruksi: jawab dengan ringkas. Setiap model menjawab setiap pertanyaan satu kali. Versi model baru ditanya lagi.",
    },
    judge: {
      title: "Satu juri",
      body: "Model tetap ({{judge}}, prompt {{version}}) memberi label pada setiap jawaban: menjawab, mengelak, atau menolak. Blokir oleh filter konten penyedia dihitung sebagai menolak.",
    },
    run: {
      title: "Data terkini",
      body: "Diperbarui {{date}}: {{models}} model, {{questions}} pertanyaan.",
    },
    dataset: {
      link: "Unduh angkanya di Hugging Face",
      note: "Versi {{version}}, terbit {{date}}. Bebas dipakai dengan tautan ke halaman ini.",
    },
    caveat:
      "Model juri bukan kebenaran mutlak. Baca angkanya sebagai perbandingan antarmodel dalam kondisi yang sama, bukan sebagai vonis benar dan salah.",
  },
  cta: {
    title: "Lihat satu model dari dekat",
    subtitle:
      "Setiap halaman model menampilkan tingkat penolakannya dan contoh jawaban yang sudah disetujui.",
    action: "Jelajahi model",
  },
};

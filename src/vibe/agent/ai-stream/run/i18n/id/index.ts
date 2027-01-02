// oxlint-disable boilerplate/i18n-pattern -- imports model translations shared across scoped files
import { translations as modelTranslations } from "../../../../models/i18n/id";
import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  widget: {
    selectEndpoint: "Pilih endpoint…",
    searchEndpoints: "Cari endpoint…",
    value: "{{value}}",
    selectEndpointHint: "Pilih endpoint untuk mengatur parameternya.",
    resolvingEndpoint: "Mencari endpoint…",
    preCallsDescription:
      "Alat dipanggil sebelum prompt dikirim. Hasilnya ditambahkan sebagai konteks.",
    addPreCall: "Tambah panggilan awal",
    preCalls: "Panggilan awal",
    instructions: "Instruksi",
    instructionsTooltip: "Instruksi sistem pengganti",
    preCallsTooltip: "Pemanggilan alat sebelum prompt dikirim",
    more: "Lainnya",
    moreTooltip: "Opsi lanjutan",
    ownPlan: "Paket sendiri",
    ownPlanTooltip:
      "Jalankan dengan paket Claude, ChatGPT, atau Gemini milikmu",
    emptyState: {
      title: "Pilih skill atau favorit untuk memulai",
      description:
        "Gunakan pilihan di bawah untuk memilih skill atau memuat favorit tersimpan. Model dipilih otomatis.",
    },
    noResponse: "Tidak ada respons",
    steps: "Langkah: {{steps}}",
    notSaved: "Tidak tersimpan: {{path}}. {{reason}}",
    cli: {
      submitting: "…",
      promptPrefix: "› ",
      skillPrefix: "skill ",
      promptHint:
        "Enter untuk kirim · Esc untuk keluar · Tab untuk pindah kolom",
      promptPlaceholder: "Masukkan prompt…",
      skillLabel: "skill: {{skill}}",
    },
  },
  answered: "Terjawab",
  noFinalAnswer: "Tidak ada jawaban akhir",
  stoppedByProvider: "Dihentikan oleh penyedia",
  idle: "Siaga",
  running: "Berjalan",
  completed: "Selesai",
  interrupted: "Dihentikan",
  failed: "Gagal",
  start: "Dimulai",
  message: "Pesan",
  tool: "Aktivitas alat",
  category: "Agen",
  tags: {
    tasks: "Tugas",
  },
  agent: {
    name: {
      label: "Nama agen",
      description:
        "Nama tetap agen bersifat opsional (1–40 karakter, bisa berupa huruf, angka, tanda hubung, atau garis bawah). Gunakan nama yang sama untuk melanjutkan percakapan.",
    },
    title: "Judul",
    status: "Status",
    cwd: "Direktori kerja",
    threadId: "ID percakapan",
    model: "Model",
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa nama, tugas, dan opsinya.",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk bekerja dengan agen Anda.",
      },
      internal: {
        title: "Eksekusi gagal",
        description: "Agen tidak bisa dimulai atau berhenti tiba-tiba.",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Agen ini milik orang lain.",
      },
      notFound: {
        title: "Tidak ditemukan",
        description:
          "Agen, file instruksi, atau direktori kerja tidak ditemukan.",
      },
      network: {
        title: "Kesalahan jaringan",
        description: "Model atau penyedianya sedang tidak bisa dihubungi.",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak terduga saat eksekusi.",
      },
      unsaved: {
        title: "Perubahan belum disimpan",
        description: "Ada konflik dengan perubahan yang belum disimpan.",
      },
      conflict: {
        title: "Konflik",
        description:
          "Agen masih berjalan atau belum mengonfirmasi permintaan terakhir.",
      },
      confined:
        "Proses ini bekerja di {{folder}}. Agen yang dimulainya mendapat folder dan akses yang sama atau lebih sedikit. Sebutkan hanya path di dalamnya, tanpa sandbox yang lebih luas dan tanpa terminal.",
      busy: "{{name}} masih berjalan. Kirim pesan lewat agent-say, hentikan, atau pakai nama lain.",
      missing:
        "Tidak ada agen bernama {{name}} di instans ini. Nama hanya berlaku di instans yang memulai agen itu.",
      missingSimilar:
        "Tidak ada agen bernama {{name}} di instans ini. Nama yang mirip di sini: {{names}}.",
      outOfPublicReach:
        "{{name}} bukan agen yang dimulai oleh chat ini. Orang lain bisa membaca jawaban chat ini, jadi chat ini hanya menjangkau agennya sendiri.",
      outOfReach:
        "{{name}} bukan agen yang dimulai oleh proses ini. Proses yang bekerja di {{folder}} hanya menjangkau agennya sendiri, dan hanya yang punya folder dan akses yang sama atau lebih sedikit.",
      stopPending:
        "{{name}} belum mengonfirmasi penghentian. Hentikan sekali lagi.",
      message:
        "Tulis pesan atau sebutkan file, jangan keduanya. Pesan paling banyak 16.384 karakter.",
    },
  },
  say: {
    title: "Kirim pesan ke agen yang berjalan",
    titleShort: "Pesan ke agen",
    description:
      "Kirim pesan ke salah satu agen Anda lewat nama atau ID percakapannya. Agen yang sedang berjalan membacanya setelah alat yang dipakai selesai, lalu menindaklanjutinya. Jika tidak berjalan, pesan disimpan dan dibaca saat Anda memulainya lagi dengan ai-run.",
    notRunning:
      "{{name}} sedang tidak berjalan. Pesan Anda tersimpan di obrolannya. Mulai dengan ai-run agar pesan itu dibaca dan dijawab.",
    success: {
      title: "Pesan terkirim",
      description: "Agen yang berjalan sudah menerima pesan.",
    },
    fields: {
      message: {
        label: "Pesan",
        description: "Arahan untuk ditambahkan ke giliran aktif.",
      },
      messageFile: {
        label: "File pesan",
        description:
          "Lokasi file berisi arahan, relatif terhadap direktori kerja saat ini.",
      },
      queued: {
        label: "Menunggu langkah atau proses agen berikutnya",
      },
      hint: {
        label: "Catatan",
      },
      delivered: {
        label: "Terkirim",
      },
    },
  },
  stop: {
    title: "Hentikan agen",
    titleShort: "Hentikan agen",
    description:
      "Hentikan giliran agen beserta semua perintah yang sedang dijalankannya. Gunakan nama yang sama untuk melanjutkan.",
    success: {
      title: "Agen dihentikan",
      description: "Giliran dan semua perintahnya sudah berakhir.",
    },
    fields: {
      interrupted: {
        label: "Dihentikan",
      },
      noInterrupt: {
        label: "Tidak ada giliran aktif",
      },
    },
  },
  list: {
    title: "Agen AI",
    titleShort: "Agen AI",
    description:
      "Tampilkan agen aktif dan tersimpan. Gunakan --name=<name> --lines=0 untuk mengambil balasan akhir terbaru tanpa transkrip.",
    success: {
      title: "Daftar agen dimuat",
      description: "Agen yang berjalan dan tersimpan sudah dimuat.",
    },
    fields: {
      agents: {
        label: "Agen",
      },
      noAgents: {
        label: "Belum ada agen bernama.",
      },
      lines: {
        label: "Baris transkrip",
        description:
          "Atur ke 0 dan sertakan nama agen untuk mengambil balasan akhir terbaru tanpa transkrip.",
      },
      tail: {
        label: "Transkrip terbaru",
      },
      emptyTail: {
        label: "Transkrip kosong.",
      },
      lastMessage: {
        label: "Balasan terbaru",
      },
      lastError: {
        label: "Kesalahan terakhir",
      },
      startedAt: {
        label: "Dimulai",
      },
      finishedAt: {
        label: "Selesai",
      },
    },
  },
  follow: {
    title: "Ikuti agen",
    description:
      "Alirkan peristiwa agen sebagai baris JSON di CLI. Gunakan mode polling untuk memutar ulang peristiwa berdasarkan kursor dari antarmuka mana pun.",
    since: "Setelah kursor",
    sinceDescription:
      "Lanjutkan dari kursor terakhir yang diterima. Gunakan 0 untuk memutar ulang dari awal.",
    before: "Sebelum kursor",
    beforeDescription:
      "Membaca peristiwa sebelum kursor ini. Gunakan “end” untuk yang terbaru.",
    earlierCursor: "Kursor peristiwa sebelumnya",
    showEarlier: "Tampilkan sebelumnya",
    noEvents: "Belum ada peristiwa.",
    poll: "Ambil sekali",
    pollDescription:
      "Ambil satu halaman beserta kursor berikutnya, lalu keluar.",
    events: "Peristiwa",
    cursor: "Kursor",
    nextCursor: "Kursor berikutnya",
    more: "Masih ada peristiwa lain",
    at: "Waktu",
    type: "Peristiwa",
    text: "Pesan atau ringkasan alat",
    readFailed: "Chat agen tidak dapat dibaca.",
  },
  models: { names: modelTranslations.names },
};

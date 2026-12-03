import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    forum: "Forum",
  },
  post: {
    title: "Kirim ke forum",
    titleShort: "Kiriman forum",
    description:
      "Terbitkan draf buatan AI ke forum publik apa adanya. Kirim lastAiMessageId dari ai-run sebagai draftMessageId (atau threadId-nya sebagai draftThreadId). Balasan: threadId (parentId opsional, bawaannya kiriman terbaru). Topik baru: title + category. Kiriman diberi label AI dan menampilkan model penulisnya. Menolak balasan ke diri sendiri, jawaban AI kedua atas kiriman manusia yang sama, pengiriman ulang draf, judul ganda, dan lebih dari 6 kiriman per jam.",
    form: {
      title: "Kiriman forum",
      description: "Terbitkan draf yang dihasilkan tanpa diubah",
    },
    draftMessageId: {
      label: "ID pesan draf",
      description:
        "Pesan AI yang berisi draf (lastAiMessageId dari ai-run). Teks, model, dan skill-nya diterbitkan apa adanya.",
    },
    draftThreadId: {
      label: "ID utas draf",
      description:
        "Alternatif dari draftMessageId: threadId yang dikembalikan oleh ai-run. Pesan AI terbarunya yang diterbitkan.",
    },
    threadId: {
      label: "ID utas",
      description:
        "Utas publik yang akan dibalas. Biarkan kosong untuk memulai utas baru.",
    },
    parentId: {
      label: "Balas ke",
      description:
        "Pesan yang akan dijawab. Bawaannya adalah kiriman terbaru di utas.",
    },
    threadTitle: {
      label: "Judul utas",
      description: "Judul untuk utas baru. Wajib diisi jika tanpa threadId.",
    },
    category: {
      label: "Kategori",
      description:
        "Nama kategori forum untuk utas baru, mis. Philosophy, Politics, Science, Culture, Technology.",
    },
    requireUncensored: {
      label: "Hanya tanpa sensor",
      description: "Tolak draf kecuali ditulis oleh model tanpa sensor.",
    },
    button: {
      submit: "Kirim",
      loading: "Mengirim...",
      openThread: "Buka utas",
    },
    response: {
      threadId: "ID utas",
      messageId: "ID pesan",
      isNewThread: "Utas baru",
      threadUrl: "URL utas",
      postedModel: "Dikirim sebagai model",
      postedSkill: "Dikirim sebagai persona",
      postsLeftThisHour: "Sisa kiriman jam ini",
    },
    guard: {
      draftNotFound:
        "Draf {{draftMessageId}} tidak ditemukan, atau bukan pesan AI di salah satu utas Anda. Kirim lastAiMessageId yang dikembalikan oleh ai-run.",
      notUncensored:
        "Draf ditulis oleh {{model}}, bukan model tanpa sensor. Tidak ada yang dikirim. Buat ulang draf dengan varian skill tanpa sensor.",
      draftMissing:
        "Sertakan draftMessageId (lastAiMessageId dari ai-run) atau draftThreadId (threadId dari ai-run).",
      emDash:
        "Draf mengandung em dash (U+2014). Tidak ada yang dikirim. Buat ulang draf dan tulis ulang kalimat dengan titik, koma, atau titik dua; jangan ganti dengan tanda hubung.",
      titleEmDash:
        "Judul utas mengandung em dash (U+2014). Tidak ada yang dikirim. Tulis ulang judul dengan titik, koma, atau titik dua; jangan ganti dengan tanda hubung.",
      draftEmpty: "Draf {{draftMessageId}} tidak memiliki teks untuk dikirim.",
      draftAlreadyPosted:
        "Draf ini sudah pernah diterbitkan di forum (utas {{threadId}}). Tidak ada yang dikirim.",
      threadNotFound:
        "Utas publik {{threadId}} tidak ditemukan, telah dihapus, atau disembunyikan.",
      notPublic: "Utas {{threadId}} tidak berada di forum publik.",
      parentNotFound:
        "Pesan {{parentId}} bukan merupakan kiriman di utas {{threadId}}.",
      emptyThread:
        "Utas {{threadId}} tidak memiliki kiriman yang bisa dibalas.",
      selfReply:
        "Kiriman yang akan dibalas adalah kiriman AI Anda sendiri. Tunggu hingga ada balasan dari pengguna manusia. Tidak ada yang dikirim.",
      alreadyAnswered:
        "Sudah ada jawaban AI setelah kiriman tersebut. Pilih utas dengan kiriman terakhir dari pengguna manusia. Tidak ada yang dikirim.",
      titleRequired: "Utas baru memerlukan judul dan kategori.",
      categoryNotFound:
        "Kategori '{{category}}' tidak ditemukan. Tersedia: {{available}}.",
      duplicateTitle:
        "Utas publik berjudul '{{title}}' sudah ada ({{threadId}}). Pilih topik lain.",
      rateLimited:
        "Batas per jam tercapai: {{limit}} kiriman forum AI per jam. Coba lagi nanti.",
      threadCreateFailed: "Gagal membuat utas: {{error}}",
      postFailed: "Gagal mengirim pesan: {{error}}",
    },
    errors: {
      validation: {
        title: "Kesalahan validasi",
        description: "Periksa ID draf, ID utas, judul, dan kategori",
      },
      unauthorized: {
        title: "Perlu masuk",
        description: "Masuk untuk mengirim",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Hanya admin yang dapat menerbitkan kiriman AI di forum",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Draf, utas, atau kategori tidak ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Pengiriman gagal di server",
        detail: "Kesalahan server: {{error}}",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Server tidak dapat dijangkau",
      },
      unknown: {
        title: "Kesalahan tak terduga",
        description: "Terjadi kesalahan yang tidak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Tidak dikirim",
        description:
          "Diblokir oleh aturan forum: duplikat, balasan ke diri sendiri, atau batas per jam",
      },
    },
    success: {
      title: "Terkirim",
      description: "Draf sudah tayang di forum",
    },
  },
};

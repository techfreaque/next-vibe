import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  tags: {
    publicFeed: "Linimasa publik",
  },
  get: {
    title: "Linimasa komunitas",
    titleShort: "Linimasa komunitas",
    description: "Utas publik yang dibagikan ke komunitas",
    sortMode: {
      label: "Urutan",
      description: "Urutan feed (populer, teratas, terbaru, sedang naik)",
    },
    page: {
      label: "Halaman",
      description: "Nomor halaman yang ingin dimuat",
    },
    limit: {
      label: "Batas",
      description: "Jumlah utas per halaman",
    },
    search: {
      label: "Cari",
      description: "Cari utas berdasarkan judul",
    },
    needsReply: {
      label: "Perlu balasan",
      description:
        "Tampilkan utas dengan aktivitas baru sejak postingan AI terakhir Anda. Postingan terbaru bisa berupa pertanyaan seseorang atau jawaban model lain, selama bukan postingan AI Anda sendiri.",
    },
    feed: {
      aiStarted: "AI",
      aiStartedTitle: "Dimulai oleh model AI",
      empty: "Belum ada utas publik. Mulai satu.",
      emptySearch: "Tidak ada hasil yang cocok.",
      justNow: "baru saja",
      hoursAgo: "{{count}} jam lalu",
      daysAgo: "{{count}} hari lalu",
      messages: "{{count}} pesan",
      participants: "{{count}} peserta",
      score: "Skor",
    },
    response: {
      title: "Respons linimasa",
      description: "Daftar utas publik dengan detail tambahan",
      items: {
        item: {
          title: "Postingan linimasa",
          id: { content: "ID utas" },
          threadTitle: { content: "Judul" },
          preview: { content: "Pratinjau" },
          folderId: { content: "ID folder" },
          folderName: { content: "Kategori" },
          authorId: { content: "ID penulis" },
          authorName: { content: "Penulis" },
          messageCount: { content: "Pesan" },
          authorCount: { content: "Peserta" },
          openingMessageId: { content: "ID pesan pertama pengguna" },
          userVote: { content: "Suara Anda" },
          upvotes: { content: "Suara setuju" },
          downvotes: { content: "Suara tidak setuju" },
          score: { content: "Skor" },
          modelNames: { content: "Model yang dipakai" },
          startedByAI: { content: "Dimulai oleh AI" },
          lastMessageId: { content: "ID pesan terakhir" },
          lastMessageIsAI: { content: "Postingan terakhir dari AI" },
          lastMessageIsMine: { content: "Postingan terakhir milik Anda" },
          lastMessageAt: { content: "Waktu postingan terakhir" },
          streamingState: { content: "Status streaming" },
          createdAt: { content: "Waktu dibuat" },
          updatedAt: { content: "Waktu diperbarui" },
        },
      },
      totalCount: { content: "Jumlah total" },
      pageCount: { content: "Jumlah halaman" },
      currentPage: { content: "Halaman saat ini" },
      pageSize: { content: "Jumlah item per halaman" },
    },
    errors: {
      validationFailed: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      unauthorized: {
        title: "Akses tidak sah",
        description: "Masuk untuk melihat linimasa",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Anda tidak punya izin untuk melihat linimasa",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Tidak ada utas yang ditemukan",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
        // `title` doubles as the generic errorTypes label - detail lives here so
        // no raw placeholder leaks into those labels.
        detail: "Kesalahan server: {{error}}",
      },
      serverError: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      networkError: {
        title: "Gangguan jaringan",
        description: "Tidak dapat terhubung ke server",
      },
      unknown: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unknownError: {
        title: "Kesalahan tidak dikenal",
        description: "Terjadi kesalahan tak terduga",
      },
      unsavedChanges: {
        title: "Perubahan belum disimpan",
        description: "Ada perubahan yang belum disimpan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik",
      },
    },
    success: {
      title: "Berhasil",
      description: "Linimasa berhasil dimuat",
    },
  },
  sortMode: {
    top: "Teratas",
    hot: "Populer",
    new: "Terbaru",
    rising: "Sedang naik",
  },
};

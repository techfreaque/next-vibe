import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Daftar kotak masuk",
  titleShort: "Kotak masuk",
  description: "Tampilkan pesan dari kotak masuk atau folder tertentu",
  tag: "Kotak masuk",

  container: {
    title: "Pesan kotak masuk",
    description: "Pesan dari akun dan folder yang dipilih",
  },

  accountId: {
    label: "Akun",
    description: "Akun messenger untuk membaca kotak masuk",
    placeholder: "UUID akun",
  },
  folderPath: {
    label: "Folder",
    description: "Jalur folder yang ditampilkan (bawaan: INBOX)",
    placeholder: "INBOX",
  },

  widget: {
    page: "Halaman",
    allAccounts: "Semua akun",
    search: "Cari email",
    back: "Kembali ke kotak masuk",
    previousMessage: "Pesan sebelumnya",
    nextMessage: "Pesan berikutnya",
    previousPage: "Pesan lebih baru",
    nextPage: "Pesan lebih lama",
    selectMessage: "Pilih pesan untuk dibaca",
    reply: "Balas",
    replyPlaceholder: "Tulis balasan",
    replySent: "Balasan terkirim",
    download: "Unduh",
    attachments: "Lampiran",
    noMatches: "Tidak ada pesan yang cocok",
    allFolders: "Semua folder",
    empty: "Tidak ada pesan di folder ini",
    noSubject: "Tanpa subjek",
    unread: "Belum dibaca",
    markRead: "Tandai sudah dibaca",
    markUnread: "Tandai belum dibaca",
    moveTo: "Pindahkan ke folder",
  },

  messages: {
    label: "Pesan",
    uid: { label: "UID" },
    messageId: { label: "ID pesan" },
    subject: { label: "Subjek" },
    from: { label: "Dari" },
    to: { label: "Kepada" },
    date: { label: "Tanggal" },
    isRead: { label: "Dibaca" },
    isFlagged: { label: "Ditandai" },
    folderPath: { label: "Folder" },
    bodyText: { label: "Isi" },
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa masukan Anda",
    },
    unauthorized: {
      title: "Belum terautentikasi",
      description: "Perlu masuk",
    },
    server: {
      title: "Kesalahan server",
      description: "Kesalahan server internal",
      detail: "Gagal memuat kotak masuk: {{error}}",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Kesalahan tak terduga",
    },
    forbidden: { title: "Akses ditolak", description: "Akses ditolak" },
    network: { title: "Gangguan jaringan", description: "Gangguan jaringan" },
    notFound: {
      title: "Akun tidak ditemukan",
      description: "Akun messenger tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bertentangan dengan data yang ada",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Ada perubahan yang belum disimpan",
    },
  },

  success: {
    title: "Kotak masuk dimuat",
    description: "Pesan berhasil diambil",
  },
};

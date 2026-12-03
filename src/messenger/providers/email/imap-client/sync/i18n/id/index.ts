import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Klien IMAP",

  title: "Sinkronisasi IMAP",
  titleShort: "Sinkronisasi IMAP",
  description: "Layanan sinkronisasi IMAP",
  container: {
    title: "Pengaturan sinkronisasi IMAP",
    description: "Atur parameter sinkronisasi IMAP",
  },
  accountIds: {
    label: "ID akun",
    description: "ID akun IMAP yang akan disinkronkan",
    placeholder: "Masukkan ID akun, pisahkan dengan koma",
  },
  force: {
    label: "Paksa sinkronisasi",
    description: "Tetap sinkronkan meski baru saja disinkronkan",
  },
  dryRun: {
    label: "Simulasi",
    description: "Jalankan simulasi tanpa mengubah data",
  },
  maxMessages: {
    label: "Pesan maksimum",
    description: "Jumlah maksimum pesan yang disinkronkan per folder",
    placeholder: "Masukkan jumlah maksimum pesan",
  },
  post: {
    title: "Sinkronkan",
    description: "Endpoint sinkronisasi",
    form: {
      title: "Pengaturan sinkronisasi",
      description: "Atur parameter sinkronisasi",
    },
    response: {
      title: "Respons",
      description: "Data respons sinkronisasi",
      result: {
        title: "Hasil sinkronisasi",
        description: "Rincian hasil sinkronisasi",
        accountsProcessed: "Akun diproses",
        foldersProcessed: "Folder diproses",
        messagesProcessed: "Pesan diproses",
        messagesAdded: "Pesan ditambahkan",
        messagesUpdated: "Pesan diperbarui",
        messagesDeleted: "Pesan dihapus",
        duration: "Durasi",
      },
      errors: {
        error: {
          title: "Kesalahan sinkronisasi",
          description: "Rincian kesalahan",
          code: "Kode kesalahan",
          message: "Pesan kesalahan",
        },
      },
    },
    errors: {
      unauthorized: {
        title: "Perlu masuk",
        description: "Perlu autentikasi",
      },
      validation: {
        title: "Kesalahan validasi",
        description: "Parameter permintaan tidak valid",
      },
      server: {
        title: "Kesalahan server",
        description: "Terjadi kesalahan internal server",
      },
      unknown: {
        title: "Kesalahan tak dikenal",
        description: "Terjadi kesalahan tak dikenal",
      },
      network: {
        title: "Gangguan jaringan",
        description: "Terjadi gangguan jaringan",
      },
      forbidden: {
        title: "Akses ditolak",
        description: "Akses ditolak",
      },
      notFound: {
        title: "Tidak ditemukan",
        description: "Sumber daya tidak ditemukan",
      },
      conflict: {
        title: "Konflik",
        description: "Terjadi konflik data",
      },
    },
    success: {
      title: "Berhasil",
      description: "Operasi berhasil",
    },
  },
  errors: {
    unauthorized: {
      title: "Perlu masuk",
      description: "Perlu autentikasi",
    },
    validation: {
      title: "Kesalahan validasi",
      description: "Parameter permintaan tidak valid",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server",
      detail_sync: "Sinkronisasi gagal: {{error}}",
      detail_status: "Gagal membaca status sinkronisasi: {{error}}",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan tak dikenal",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ditolak",
    },
  },
  success: {
    title: "Berhasil",
    description: "Operasi berhasil",
  },
  widget: {
    title: "Sinkronisasi IMAP penuh",
    options: "Opsi sinkronisasi",
    noAccounts: "Belum ada akun IMAP yang dikonfigurasi",
    result: "Hasil sinkronisasi",
    duration: "Durasi",
    errors: "Kesalahan",
    accountsProcessed: "Akun diproses",
    foldersProcessed: "Folder diproses",
    messagesProcessed: "Pesan diproses",
    messagesAdded: "Pesan ditambahkan",
    messagesUpdated: "Pesan diperbarui",
    messagesDeleted: "Pesan dihapus",
    submit: "Mulai sinkronisasi",
    submitting: "Menyinkronkan...",
  },
};

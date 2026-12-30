import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  category: "Rujukan",
  tags: {
    referral: "rujukan",
    admin: "admin",
  },
  post: {
    title: "Kaitkan pendaftar dari sebuah halaman ke kode",
    titleShort: "Kaitkan pendaftar",
    description:
      "Mengaitkan semua orang yang datang dari halaman mitra ke kode mitra itu, termasuk komisi dari pembayaran yang sudah mereka lakukan. Orang yang sudah punya perujuk tidak berubah. Secara bawaan hanya simulasi.",
    fields: {
      code: {
        label: "Kode rujukan",
        description: "Kode milik mitra, dibuat di akunnya sendiri.",
        placeholder: "PARTNER",
      },
      hosts: {
        label: "Alamat halaman",
        description: "Nama host halaman mitra, dipisahkan dengan koma",
        placeholder: "my-ai-list.example.com",
      },
      from: {
        label: "Kunjungan pertama sejak",
        description:
          "Hanya orang yang pertama kali datang pada hari ini atau sesudahnya",
      },
      to: {
        label: "Kunjungan pertama sampai",
        description:
          "Hanya orang yang pertama kali datang pada hari ini atau sebelumnya",
      },
      undoMovedAt: {
        label: "Batalkan pengaitan",
        description:
          "Waktu yang tampil setelah pengaitan. Kosongkan alamat halaman.",
        placeholder: "2026-12-31T12:00:00.000Z",
      },
      dryRun: {
        label: "Simulasi",
        description: "Tampilkan total tanpa mengubah apa pun",
      },
    },
    response: {
      dryRunApplied: "Simulasi",
      undone: "Dibatalkan",
      transferCode: "Kode rujukan",
      ownerEmail: "Pemilik kode",
      accounts: "Akun dari halaman ini",
      alreadyReferred: "Sudah punya perujuk",
      ownAccounts: "Akun milik mitra sendiri",
      moved: "Akun untuk kode ini",
      takenBack: "Akun yang ditarik kembali",
      payers: "Pelanggan yang membayar",
      payments: "Pembayaran dengan komisi",
      paymentsLeftOut: "Pembayaran yang dikecualikan",
      revenueUsdCents: "Dibayar",
      commissionUsdCents: "Komisi",
      keptConfirmed: "Tetap, komisi sudah dikonfirmasi",
      movedAt: "Waktu pengaitan",
    },
    widget: {
      hint: "Pastikan halaman itu milik pemilik kode. Jalankan simulasi dulu, lalu nonaktifkan untuk mengaitkan akun.",
      submit: "Kaitkan pendaftar",
      preview: "Simulasi. Tidak ada yang berubah.",
      nothing: "Tidak ada akun untuk dikaitkan. Tidak ada yang berubah.",
      done: "Akun sudah dikaitkan.",
      undone: "Pengaitan dibatalkan.",
      movedAt: "Waktu pengaitan: {{at}}",
    },
    note: "{{people}} akun dari {{hosts}} dikaitkan ke kode rujukan {{code}}. Pembayaran dengan komisi: {{payments}}. Waktu: {{at}}.",
    noteUndo:
      "Pengaitan pada {{at}} ke kode rujukan {{code}} dibatalkan. Akun yang ditarik kembali: {{people}}. Komisi yang dihapus: {{payments}}.",
  },
  errors: {
    validation: {
      title: "Masukan tidak valid",
      description: "Periksa kode, alamat halaman, dan tanggal",
    },
    unauthorized: {
      title: "Belum masuk",
      description: "Masuk sebagai admin untuk mengaitkan pendaftar",
    },
    forbidden: {
      title: "Khusus admin",
      description: "Hanya admin yang dapat mengaitkan pendaftar ke kode",
    },
    notFound: {
      title: "Tidak ditemukan",
      description: "Kode atau pengaitan itu tidak ada",
    },
    conflict: {
      title: "Konflik",
      description:
        "Seseorang mendapat perujuk sementara itu. Tidak ada yang berubah. Jalankan lagi.",
    },
    server: {
      title: "Kesalahan server",
      description: "Gagal mengaitkan pendaftar. Tidak ada yang berubah.",
    },
    network: {
      title: "Kesalahan jaringan",
      description: "Permintaan tidak sampai ke server",
    },
    unknown: {
      title: "Kesalahan tidak dikenal",
      description: "Terjadi kesalahan tak terduga",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Simpan atau buang perubahan terlebih dahulu",
    },
    codeNotFound: "Kode rujukan {{code}} tidak ditemukan",
    hostsOrUndo:
      "Isi alamat halaman atau waktu pengaitan yang ingin dibatalkan",
    transferNotFound: "Kode {{code}} tidak punya pengaitan pada waktu ini",
  },
  success: {
    title: "Selesai",
    description: "Selesai",
  },
};

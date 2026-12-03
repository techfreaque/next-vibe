import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Kirim pesan",
  titleShort: "Kirim pesan",
  description:
    "Kirim pesan melalui saluran mana pun (Email, SMS, WhatsApp, Telegram)",
  category: "Pesan",
  tag: "Kirim",

  container: {
    title: "Kirim pesan",
    description: "Kirim melalui akun messenger yang sudah dikonfigurasi",
  },

  accountId: {
    label: "Akun messenger",
    description: "Akun yang dipakai untuk mengirim",
    placeholder: "Pilih UUID akun",
  },
  to: {
    label: "Penerima",
    description: "Alamat email, nomor telepon, atau ID chat",
    placeholder: "user@example.com atau +12025551234",
  },
  toName: {
    label: "Nama penerima",
    description: "Nama tampilan penerima (opsional)",
    placeholder: "Budi Santoso",
  },
  subject: {
    label: "Subjek",
    description: "Baris subjek (khusus email, opsional untuk saluran lain)",
    placeholder: "Masukkan subjek...",
  },
  text: {
    label: "Pesan",
    description:
      "Isi teks biasa untuk SMS/WhatsApp/Telegram dan cadangan email",
    placeholder: "Tulis pesan Anda...",
  },
  html: {
    label: "Konten HTML",
    description:
      "Isi HTML (khusus email, opsional; memakai teks biasa jika dikosongkan)",
    placeholder: "<p>Masukkan konten email HTML...</p>",
  },
  senderName: {
    label: "Nama pengirim",
    description: "Nama tampilan pengirim (khusus email, opsional)",
    placeholder: "Perusahaan Anda",
  },
  replyTo: {
    label: "Balas ke",
    description: "Alamat balasan (khusus email, opsional)",
    placeholder: "support@example.com",
  },
  leadId: {
    label: "ID prospek",
    description: "Prospek terkait untuk pelacakan (opsional)",
    placeholder: "UUID",
  },
  campaignId: {
    label: "ID kampanye",
    description: "Kampanye terkait untuk pelacakan (opsional)",
    placeholder: "UUID",
  },

  response: {
    title: "Hasil pengiriman",
    description: "Hasil operasi pengiriman pesan",
    messageId: { label: "ID pesan" },
    accountName: { label: "Akun" },
    channel: { label: "Saluran" },
    provider: { label: "Penyedia" },
    sentAt: { label: "Dikirim pada" },
  },

  errors: {
    validation: {
      title: "Kesalahan validasi",
      description: "Periksa kembali data yang dimasukkan lalu coba lagi",
    },
    unauthorized: {
      title: "Perlu masuk",
      description: "Anda tidak memiliki izin untuk mengirim pesan",
    },
    server: {
      title: "Kesalahan server",
      description: "Terjadi kesalahan internal server saat mengirim",
      detail: "Pengiriman gagal: {{error}}",
    },
    unknown: {
      title: "Kesalahan tak dikenal",
      description: "Terjadi kesalahan yang tidak terduga",
    },
    forbidden: {
      title: "Akses ditolak",
      description: "Akses ke sumber daya ini ditolak",
    },
    network: {
      title: "Gangguan jaringan",
      description: "Terjadi gangguan jaringan saat mengirim",
    },
    notFound: {
      title: "Akun tidak ditemukan",
      description: "Akun messenger yang dimaksud tidak ditemukan",
    },
    conflict: {
      title: "Konflik",
      description: "Permintaan bertabrakan dengan data yang sudah ada",
    },
    unsavedChanges: {
      title: "Perubahan belum disimpan",
      description: "Masih ada perubahan yang belum disimpan",
    },
  },

  success: {
    title: "Pesan terkirim",
    description: "Pesan Anda berhasil dikirim",
  },
};

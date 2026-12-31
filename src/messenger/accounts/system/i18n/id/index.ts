import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email keluar",
  description:
    "Dari alamat ini aplikasi mengirim kata sandi baru, faktur, dan pemberitahuan. Datanya ada di pengaturan kotak surat Anda.",
  tag: "email",
  submit: "Kirim email uji dan simpan",
  sending: "Mengirim email uji",
  ready: "Email dikirim dari {{sender}} lewat {{server}}.",
  none: "Belum ada akun email. Sampai saat itu tidak ada yang menerima kata sandi baru atau faktur lewat email.",
  sent: "Email uji sudah dikirim ke {{email}} dan akunnya tersimpan. Periksa kotak masuk dan juga spam.",
  captured:
    "Ini server pengembangan: semua email lain disimpan di .tmp/mail-sink dan tidak dikirim.",
  unavailable: "Ini sedang tidak tersedia.",
  fields: {
    sender: { label: "Alamat pengirim", hint: "Inilah yang dilihat penerima." },
    senderName: {
      label: "Nama pengirim",
      hint: "Misalnya nama perusahaan Anda.",
    },
    host: {
      label: "Server email keluar (SMTP)",
      hint: "Misalnya smtp.example.com",
    },
    port: { label: "Port", hint: "Biasanya 587, kadang 465." },
    username: {
      label: "Nama pengguna",
      hint: "Sering kali alamat email itu sendiri.",
    },
    password: {
      label: "Kata sandi",
      hint: "Beberapa kotak surat meminta kata sandi aplikasi di sini.",
    },
  },
  mail: {
    subject: "Email uji dari {{name}}",
    text: "Berhasil: {{name}} bisa mengirim email.",
  },
  errors: {
    login:
      "{{server}} menolak nama pengguna atau kata sandi. Beberapa kotak surat meminta kata sandi aplikasi. ({{detail}})",
    unreachable:
      "{{server}} tidak bisa dihubungi. Periksa server dan port. ({{detail}})",
    sender: "{{server}} tidak menerima alamat pengirim ini. ({{detail}})",
    other: "Email uji tidak terkirim. Tidak ada yang disimpan. ({{detail}})",
  },
};

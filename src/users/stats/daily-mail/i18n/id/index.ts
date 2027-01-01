import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Email pendaftaran harian",
  titleShort: "Email pendaftaran",
  description:
    "Menampilkan akun baru satu hari menurut sumber dan negara, dan bisa mengirimnya ke tim. Berjalan sendiri setiap malam.",
  day: {
    label: "Hari (UTC)",
    description: "Kosong berarti kemarin.",
  },
  send: {
    label: "Kirim email",
    description: "Tanpa ini Anda hanya melihat angkanya.",
  },
  submit: "Tampilkan hari",
  sent: "Email terkirim",
  notSent: "Email tidak dikirim",
  subject: "{{accounts}} pada {{day}}, {{before}} sehari sebelumnya",
  subjectAutomated:
    "{{accounts}} pada {{day}}, {{automated}} dibuat program, {{before}} sehari sebelumnya",
  accounts: {
    one: "{{count}} akun baru",
    many: "{{count}} akun baru",
  },
  compare:
    "{{before}} sehari sebelumnya, {{average}} per hari pada minggu sebelumnya",
  figures: {
    accounts: "Akun baru",
    automated: "Dibuat oleh program",
    verified: "Email dikonfirmasi",
  },
  sources: "Menurut sumber, tanpa program",
  countries: "Menurut negara, tanpa program",
  columns: {
    name: "Nama",
    before: "Sehari sebelumnya",
    average: "Per hari pada minggu sebelumnya",
  },
  others: "{{count}} lainnya",
  open: "Buka laporan pendaftaran",
  success: {
    title: "Hari dimuat",
    description: "Angka hari ini sudah siap.",
  },
  errors: {
    failed: {
      title: "Tidak berhasil",
      description: "Cek log server untuk penyebabnya.",
    },
  },
};

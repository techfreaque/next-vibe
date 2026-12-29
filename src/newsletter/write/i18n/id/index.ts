import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Tulis buletin",
  description: "Kirim uji coba ke alamat email terverifikasi di akunmu.",
  subject: "Subjek",
  body: "Pesan",
  subjectRequired: "Tulis subjek.",
  subjectTooLong: "Ringkas subjek menjadi paling banyak 180 karakter.",
  bodyRequired: "Tulis pesanmu.",
  bodyTooLong: "Ringkas pesan menjadi paling banyak 20.000 karakter.",
  send: "Kirim uji coba ke saya",
  sending: "Mengirim uji coba…",
  complete: "Uji coba dikirim",
  capturedTitle: "Uji coba tersimpan di peladen ini",
  captured:
    "Uji coba “{{subject}}” untuk {{email}} tersimpan di peladen ini. Tidak ada email yang dikirim keluar.",
  sent: "Uji coba “{{subject}}” telah dikirim ke {{email}}.",
  next: "Pelangganmu belum menerima apa pun. Lihat siapa yang akan menerima buletin.",
  recipients: "Lihat penerima",
  recipient: "Penerima",
  capturedLabel: "Tersimpan di peladen ini",
  failed: "Uji coba gagal dikirim. Coba lagi.",
  missingAddress: "Verifikasi alamat email akunmu sebelum mengirim uji coba.",
  localOnly:
    "Uji coba tetap di lingkungan pengujian ini. Tidak ada email yang dikirim keluar.",
  draftSaved: "Draf tersimpan di tab ini.",
  testSubject: "Uji coba: {{subject}}",
};

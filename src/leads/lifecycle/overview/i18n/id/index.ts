import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Siklus hidup",
  preview: "Pratinjau pendaftaran akun baru",
  settings: "Pengaturan",
  refresh: "Muat ulang ikhtisar",
  loading: "Memuat status siklus hidup…",
  journeys: "Alur email",
  activeHelp:
    "Pendaftaran aktif mencakup kontak yang menunggu langkah berikutnya.",
  activeCount: "{{count}} aktif",
  noJourneys: "Tidak ada alur yang bisa ditampilkan.",
  steps: "Langkah dalam alur",
  enrolled: "Total pendaftaran",
  sent: "Email terkirim",
  sent24h: "Terkirim dalam 24 jam terakhir",
  paid: "Membayar dalam 7 hari setelah email",
  pausedTitle: "Pengiriman terjadwal dijeda",
  runningTitle: "Pengiriman terjadwal aktif",
  pausedBody:
    "Pendaftaran dan pengiriman terjadwal dijeda. Anda masih bisa meninjau atau mendaftarkan akun baru yang memenuhi syarat secara manual.",
  noSendsTitle: "Email rangkaian dimatikan",
  noSendsBody:
    "Batas per proses adalah 0, jadi tidak ada email rangkaian yang dikirim. Kontak tetap didaftarkan dan pemberitahuan pembayaran gagal tetap dikirim.",
  runningBody:
    "Proses terjadwal mendaftarkan kontak yang memenuhi syarat dan memproses email yang waktunya sudah tiba.",
  interval: "Jeda minimum antaremail (jam)",
  sendLimit: "Batas pengiriman per proses",
  window: "Periode pendaftaran otomatis (hari)",
  consent: "Persetujuan pemasaran bagi pemilik akun",
  consentOn: "Wajib",
  consentOff: "Opsional",
  pause: "Jeda pengiriman terjadwal",
  resume: "Lanjutkan pengiriman terjadwal",
  pauseHelp:
    "Proses terjadwal akan berhenti mendaftarkan kontak dan mengirim email. Pendaftaran yang sudah ada tetap tersimpan.",
  resumeHelp:
    "Proses terjadwal dapat kembali mendaftarkan kontak yang memenuhi syarat dan mengirim email yang waktunya sudah tiba.",
  saving: "Menyimpan…",
  saveError: "Pengiriman terjadwal gagal diubah",
};

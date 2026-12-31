import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Konfirmasi buletin dari pendaftaran",
  description:
    "Mengonfirmasi buletin bagi orang yang mencentangnya saat mendaftar dan sudah mengonfirmasi alamatnya, tetapi tidak pernah mengeklik email buletin. Tidak mengirim apa pun.",
  failed:
    "Proses berhenti karena kesalahan. Jalankan lagi: yang sudah selesai tetap selesai.",
  otherRun: "Proses lain masih berjalan. Tunggu sampai selesai.",
  complete: "Selesai.",
  dryRun: "Hanya pratinjau",
  dryRunHelp: "Menghitung orang tanpa mengubah apa pun.",
  undoRun: "Batalkan proses",
  undoRunHelp:
    "Tempel nama proses agar orang di dalamnya kembali belum terkonfirmasi.",
  limit: "Paling banyak",
  limitHelp: "Jumlah orang yang dikonfirmasi proses ini.",
  run: "Proses",
  found: "Orang ditemukan",
  changed: "Orang diubah",
  heldWave: "Dilewati: pendaftaran otomatis",
  heldBanned: "Dilewati: akun diblokir",
  heldSuppressed: "Dilewati: berhenti langganan, keluhan, atau blokir",
  heldUndeliverable: "Dilewati: alamat tidak terkirim",
  heldOtherAddress: "Dilewati: alamat berbeda dari akun",
};

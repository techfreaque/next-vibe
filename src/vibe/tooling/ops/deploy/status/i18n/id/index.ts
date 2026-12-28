import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  displayValue: "{{label}} · {{value}}",
  title: "Status penerapan",
  description:
    "Menampilkan revisi yang aktif, commit yang tertunda, progres penerapan, dan hasil uji dasar peramban yang tersimpan.",
  error: "Status penerapan tidak dapat dibaca.",
  head: "HEAD lokal",
  nodes: "Node produksi",
  activity: "Aktivitas penerapan lokal",
  smoke: "Hasil uji dasar peramban yang tersimpan",
  s1: "S1",
  s2: "S2",
  combined: "Kedua node",
  unavailable: "Tidak tersedia",
  pending: "Commit yang tertunda",
  target: "Revisi target",
  checked: "Waktu pemeriksaan",
  passed: "Lulus",
  failed: "Gagal",
  gate: "Pemeriksaan prapenerapan sedang berlangsung",
  testsRunning: "Menunggu pengujian GitHub",
  testRun: "Pengujian GitHub",
  push: "Pembuatan atau pengiriman image sedang berlangsung",
  running: "Proses penerapan sedang berlangsung",
  idle: "Tidak ditemukan proses penerapan di host ini",
  smokeRunning: "Uji dasar peramban sedang berlangsung",
};

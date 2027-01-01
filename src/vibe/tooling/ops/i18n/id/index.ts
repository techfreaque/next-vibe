import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  title: "Ringkasan operasi",
  description:
    "Periksa tugas proyek terbuka, agen pemrograman, kuota, dan log yang belum diselesaikan.",
  read: "Lihat ringkasan",
  instance: "Instans produksi",
  instanceDescription:
    "Kosongkan untuk menggunakan instans produksi yang sudah dikonfigurasi.",
  refresh: "Perbarui kuota",
  refreshDescription: "Minta pengukuran baru jika data dalam cache sudah lama.",
  snapshot: "Ringkasan",
  tasks: "Tugas proyek terbuka",
  agents: "Agen pemrograman dan hasil terbaru",
  quota: "Kuota langganan",
  errors: "Log belum diselesaikan",
  errorDescription:
    "Hitung kelompok galat dan peringatan yang belum diselesaikan tanpa memuat isinya.",
  open: "Kelompok terbuka",
  recent: "Tercatat dalam satu jam terakhir",
  unavailable: "Tidak tersedia",
  local: "Lokal",
  shown: "Menampilkan {{shown}} dari {{total}}",
  recommendation: "Sumber yang disarankan",
  error: "Data operasi tidak dapat dibaca.",
  deploy: "Revisi di produksi",
  head: "HEAD lokal",
  deployed: "Revisi yang berjalan",
  commitsAhead: "Commit sejak penerapan",
  stale: "Pengukuran lama",
  started: "Mulai berjalan",
  readOnlyQuery: "Kueri hanya baca",
  quotaAge: "Diukur {{hours}} jam lalu",
  hosterWork: "Pemeliharaan penyedia hosting",
  hosterQuiet: "Tidak ada yang diumumkan",
  release: {
    title: "Rilis produksi",
    description:
      "Periksa commit, perbarui kedua node produksi, dan verifikasi rilis dari kedua edge.",
    commit: "Commit",
    mode: "Tindakan",
    modeDescription:
      "Verifikasi rilis aktif, periksa atau rilis commit, lanjutkan rilis atau rollback yang terputus, atau kembali ke image sebelumnya yang tersimpan. Rollback mengosongkan dan memulihkan node satu per satu, lalu memverifikasi keduanya. browserTests menjalankan tes browser yang tidak dijalankan rilis mana pun.",
    commitDescription:
      "Commit yang diperiksa, dirilis, atau diverifikasi. Untuk rollback, biarkan HEAD agar memakai image tersimpan, atau sebutkan rilis tujuan.",
    checked: "Commit lolos pemeriksaan rilis",
    verified: "Kedua node dan edge terverifikasi",
    complete: "Rilis selesai",
    blocked: "Rilis perlu ditinjau",
    includes: "Harus memuat",
    includesDescription:
      "Commit yang harus ada dalam rilis ini, dipisahkan koma. Peluncuran berhenti jika ada yang hilang atau sudah dibatalkan.",
    excludes: "Tidak boleh memuat",
    excludesDescription:
      "Commit yang ditahan, dipisahkan koma. Peluncuran berhenti jika ada yang ikut dan belum dibatalkan.",
    toolCommit: "Commit alat",
    toolCommitDescription:
      "Menjalankan rilis dengan alat dari commit ini dan mengirim image dari commit yang lain. Ditolak jika keduanya berbeda di luar src/vibe/tooling.",
    toolCommitDiffers:
      "Commit alat berbeda dari commit rilis di luar src/vibe/tooling, atau salah satunya tidak ada.",
    newMigrations: "Migrasi baru",
    newMigrationsDescription:
      "Jumlah migrasi yang ditambahkan rilis ini ke database aktif. Jika jumlahnya berbeda, peluncuran berhenti dan menyebutkannya.",
    held: "Rilis sedang ditahan.",
    commitMissing:
      "Commit ini belum memuat perubahan yang wajib ada dalam rilis:",
    heldCommitPresent: "Commit ini memuat perubahan yang ditahan:",
    heldCommitUnknown:
      "Commit yang ditahan ini tidak ada di branch, jadi belum terbukti perubahannya tidak ikut. Berikan ID terbarunya:",
    migrationsMissing:
      "Database aktif memiliki migrasi yang tidak ada di commit ini, diterapkan pada:",
    migrationsUnexpected:
      "Jumlah migrasi baru berbeda dari yang diharapkan. Periksa, lalu sebutkan jumlahnya dengan --newMigrations:",
    nodeMismatch: "Node yang berjalan tidak sesuai dengan commit target.",
    browserFailed: "Pemeriksaan browser gagal pada setidaknya satu edge.",
    edgeReportFailed: "Laporan kegagalan edge tidak dapat dibaca.",
    rollFailed: "Peluncuran gagal. Periksa log image-push.",
    interruptedRoll:
      "Peluncuran sudah dimulai. Periksa kedua node sebelum mencoba lagi.",
    browser: "Pemeriksaan browser lulus · S1 {{s1}} · S2 {{s2}}",
    edge: "Respons ke pengguna · 502 {{user502}} · 503 {{user503}} · 504 {{user504}}",
    pageLimit:
      "{{count}} dari 503 berasal dari batas lonjakan kunjungan tanpa login. Mereka mendapat halaman yang memuat ulang sendiri.",
    site: {
      current: "{{site}}: tidak berubah, versinya tetap",
      shipped: "{{site}}: versi baru berjalan di S2",
      failed: "{{site}}: rilis gagal, versi lama tetap berjalan",
    },
    configMissing: "Konfigurasikan kedua node HA dan perintah verifikasi.",
    locked: "Operasi rilis lain sedang berjalan.",
    noCheckpoint: "Tidak ada rilis atau rollback tersimpan untuk commit ini.",
    duringMaintenance: "Rilis selama pekerjaan penyedia hosting",
    duringMaintenanceDescription:
      "Alasan untuk tetap lanjut meski halaman status penyedia hosting mengumumkan pekerjaan pada server sekarang atau dalam dua jam ke depan. Alasannya dicatat. Jika kosong, rilis berhenti dalam kondisi itu.",
    hosterMaintenance:
      'Penyedia hosting mengerjakan server sekarang atau dalam dua jam ke depan. Mulai lagi setelahnya, atau lanjutkan dengan --duringMaintenance="<alasan>":',
    takeover: "Ambil alih rilis yang mati",
    takeoverDescription:
      "Ambil kunci node dari rilis yang mati tanpa melepasnya. Hanya bisa jika tidak ada tanda aktif selama 2 menit dan tidak ada langkahnya yang masih berjalan di node.",
    rollbackNodes: "Node dalam rollback: {{nodes}}",
    migrationsSince:
      "Database memuat migrasi yang tidak dikenal rilis ini: {{migrations}}. Kode lama berjalan dengan skema baru.",
    migrationsUnknown:
      "Tidak dapat memastikan apakah ada migrasi sejak rilis ini. Periksa skema sebelum mengandalkan kode lama.",
    nodeUnavailable:
      "Container aplikasi di kedua node tidak dapat dibaca. Langkah ini tidak mengubah apa pun.",
    noRollbackImage:
      "Salah satu node tidak punya image rollback tersimpan. Rilis commit yang sudah diperbaiki.",
    rollbackIsRunning: "Image rollback yang tersimpan sudah berjalan.",
    rollbackAmbiguous:
      "Kedua node tidak punya rilis tujuan yang sama. Sebutkan dengan --commit.",
    rollbackChanged:
      "Salah satu node kini menjalankan image di luar rollback ini. Mulai rollback baru atau rilis sebuah commit.",
    rollbackFailed:
      "Rollback terhenti. Periksa log drain, lalu lanjutkan dengan --mode=resume.",
  },
};

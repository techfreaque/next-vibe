import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  cases: {
    wave: {
      subject: "{{count}} pendaftaran otomatis pada {{day}}",
      summary:
        "Sebuah skrip membuat {{count}} akun pada {{day}}. Hari itu ada {{all}} pendaftaran, biasanya {{normal}}.",
      ifNothing:
        "Tidak terjadi apa-apa lagi. Akun-akun itu berbagi satu jatah gratis, dan pembelian tetap bisa.",
    },
    limits: {
      subject: "Batas kredit gratis kena {{count}} kali dalam satu jam",
      summary:
        "Dalam satu jam, {{count}} percobaan dari {{networks}} jaringan terkena batas kredit gratis kita. Batasnya bertahan.",
      ifNothing:
        "Tidak ada yang mati. Semua orang tetap bisa mendaftar dan membeli.",
    },
  },
  cause: {
    unopened:
      "Kode pendaftaran diminta tanpa aplikasi kita pernah berjalan di browser. Hanya skrip yang melakukan itu.",
    pattern:
      "Akun-akun ini dibuat dengan cara yang sama dalam waktu singkat: {{label}}",
    limits: "Paling sering: {{limit}} ({{network}}).",
  },
  limit: {
    accounts: "terlalu banyak akun di satu jaringan",
    signups: "terlalu banyak pendaftaran di satu jaringan",
    hosting: "terlalu banyak akun di satu perusahaan hosting",
    visitors: "terlalu banyak pengunjung di satu alamat",
    related: "pengunjung yang terkait berbagi satu jatah",
  },
  steps: {
    shared: {
      title: "Akun-akun itu berbagi satu jatah gratis",
      effect:
        "Mereka tidak bisa melipatgandakan kredit gratis. Kredit yang dibeli tetap milik tiap akun, dan tidak ada yang diblokir.",
    },
    look: {
      title: "Pastikan tidak ada orang sungguhan di dalamnya",
      effect:
        "Menampilkan gelombang dan berapa akunnya yang benar-benar dipakai. Tidak mengubah apa pun.",
      link: "Buka gelombang",
    },
    undo: {
      title: "Lepaskan gelombang kalau ini orang sungguhan",
      effect:
        "Setiap akun mendapat kembali jatah gratisnya sendiri, dan aturan membiarkan gelombang ini selamanya.",
      link: "Buka pelepasan",
    },
    report: {
      title: "Lihat jaringannya",
      effect:
        "Periksa apakah ada sekolah atau perusahaan di antaranya. Tidak mengubah apa pun.",
      link: "Buka laporan",
    },
  },
  figures: {
    accounts: "Akun",
    credits: "Kredit gratis terpakai",
    cost: "Biaya untuk kita",
    signups: "Pendaftaran hari itu",
    signals: "Percobaan",
    networks: "Jaringan",
    wave: "Gelombang",
  },
  tables: {
    networks: "Jaringan",
    limit: "Batas",
    count: "Percobaan",
  },
  over: {
    subject: "Selesai: {{subject}}",
    wave: "Tidak ada akun baru yang bergabung. Pada akhirnya {{count}} akun memakai {{credits}} kredit gratis, yang menghabiskan biaya {{cost}}.",
    limits: "Percobaan sudah berhenti. Tidak ada lagi yang perlu dilakukan.",
  },
};

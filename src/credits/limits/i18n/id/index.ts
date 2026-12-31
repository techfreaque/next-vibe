import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  own: {
    add: "Tambah orang",
    hint: "Orang dengan jumlah yang berbeda.",
    title: "Batas khusus",
  },
  tag: "Batas",
  enums: {
    window: { day: "Hari", week: "Minggu", month: "Bulan" },
    mode: { buy: "Beli kredit", ask: "Minta ke administrator" },
    source: { default: "Bawaan", own: "Batas sendiri", none: "Tanpa batas" },
    requestStatus: {
      open: "Menunggu",
      approved: "Disetujui",
      declined: "Ditolak",
    },
  },
  refused: {
    day: {
      reached:
        "Batas harianmu sebesar {{limit}} kredit sudah habis. Mulai lagi: {{resetsAt}}.",
      tooLittle:
        "Ini butuh minimal {{needed}} kredit. Dari batas harian {{limit}} kredit, sisamu {{left}}. Mulai lagi: {{resetsAt}}.",
    },
    week: {
      reached:
        "Batas mingguanmu sebesar {{limit}} kredit sudah habis. Mulai lagi: {{resetsAt}}.",
      tooLittle:
        "Ini butuh minimal {{needed}} kredit. Dari batas mingguan {{limit}} kredit, sisamu {{left}}. Mulai lagi: {{resetsAt}}.",
    },
    month: {
      reached:
        "Batas bulananmu sebesar {{limit}} kredit sudah habis. Mulai lagi: {{resetsAt}}.",
      tooLittle:
        "Ini butuh minimal {{needed}} kredit. Dari batas bulanan {{limit}} kredit, sisamu {{left}}. Mulai lagi: {{resetsAt}}.",
    },
    ask: "Butuh lebih sekarang? Minta batas yang lebih tinggi: {{url}}",
    contact: "Administrator bisa menaikkan batasmu.",
    message: "{{reason}} {{next}}",
  },
  errors: {
    validation: "Periksa kolom yang ditandai lalu coba lagi.",
    network: "Tidak ada koneksi. Coba lagi.",
    unauthorized: "Masuk untuk melanjutkan.",
    forbidden: "Hanya administrator yang bisa melakukan ini.",
    notFound: "Orang atau permintaan ini sudah tidak ada.",
    server: "Gagal. Tidak ada yang berubah. Coba lagi.",
    unsaved: "Simpan atau buang dulu perubahanmu.",
    conflict: "Ini sudah berubah. Muat ulang halaman.",
    amountMissing: "Isi jumlah untuk batas sendiri, atau pilih opsi lain.",
    alreadyOpen:
      "Kamu sudah punya permintaan yang menunggu. Kamu akan dapat email begitu diputuskan.",
    alreadyDecided: "Permintaan ini sudah diputuskan.",
    notHigher: "Isi lebih dari batasmu sekarang, {{limit}} kredit.",
    noLimitSet: "Kamu tidak punya batas untuk periode ini.",
    onlyAsk: "Di platform ini kredit dibeli. Tidak ada yang perlu diminta.",
    locked: "Platform ini menjual kredit. Tidak ada batas yang bisa diatur.",
  },
  fields: {
    mode: "Saat seseorang mencapai batasnya",
    timeZone: "Zona waktu",
    day: "Kredit per hari",
    week: "Kredit per minggu",
    month: "Kredit per bulan",
    limits: "Batas",
    locked: "Tetap",
    openRequests: "Permintaan menunggu",
    user: "Orang",
    userId: "Orang",
    userIdHint: "Batas siapa yang ingin kamu lihat",
    daySource: "Batas per hari",
    weekSource: "Batas per minggu",
    monthSource: "Batas per bulan",
    decision: "Keputusan",
    requestId: "Permintaan",
    note: "Jawaban untuk orang ini (opsional)",
    window: "Batas yang mana?",
    amount: "Batas baru dalam kredit",
    reason: "Untuk apa?",
    request: "Permintaan",
    exempt: "Tanpa batas",
    applied: "Diterapkan",
  },
  settings: {
    title: "Batas",
    description:
      "Berapa kredit yang boleh dipakai setiap orang per hari, minggu, dan bulan, dan apa yang terjadi saat batas tercapai.",
    changeTitle: "Ubah batas",
    changeDescription:
      "Atur batas awal untuk semua orang. Jumlah yang tidak diisi tetap sama, null berarti tanpa batas.",
    buyHint:
      "Semua orang melihat harga dan paket lalu membeli kredit sendiri. Batas yang diatur di sini tetap berlaku.",
    askHint:
      "Harga dan paket hilang. Semua orang memakai kredit dari batasnya dan meminta tambahan ke kamu. Kamu dapat email.",
    changeMode: "Ubah di Modul",
    everybody: "Batas untuk semua orang",
    everybodyHint:
      "Atur satu, dua, atau ketiganya. Kolom kosong berarti tanpa batas. Batas yang pertama tercapai menghentikan permintaan berikutnya, jawaban yang sedang berjalan selalu selesai. 1 kredit setara {{creditValue}}.",
    openEnd: "Tanpa batas, siapa pun bisa memakai sepuasnya dengan biayamu.",
    startsDay: "Mulai setiap hari pukul 00:00",
    startsWeek: "Mulai hari Senin pukul 00:00",
    startsMonth: "Mulai tanggal 1 pukul 00:00",
    timeZoneUnset:
      "Sebelum disimpan, UTC berlaku: hari dimulai pukul 00:00 UTC.",
    timeZoneHint:
      "Tengah malam di zona ini memulai hari, minggu, dan bulan baru.",
    save: "Simpan batas",
    saveNext: "Simpan dan lanjutkan",
    back: "Kembali",
    chooseTimeZone: "Pilih zona waktu",
    saved: "Tersimpan. Batas berlaku mulai permintaan berikutnya.",
  },
  user: {
    change: "Ubah batas",
    account: "Buka akun",
    title: "Batas",
    description: "Yang sudah dipakai orang ini dan yang boleh dipakai.",
    changeTitle: "Ubah batas seseorang",
    changeDescription:
      "Beri satu orang batas sendiri per hari, minggu, atau bulan, atau putuskan permintaannya.",
    used: "{{used}} dari {{limit}} kredit terpakai",
    usedNoLimit: "{{used}} kredit terpakai, tanpa batas",
    resets: "Mulai lagi: {{at}}",
    defaultOf: "Bawaan: {{limit}}",
    defaultNone: "Bawaan: tanpa batas",
    exempt: "Administrator tidak dibatasi.",
    save: "Simpan batas",
    saved: "Tersimpan. Batas berlaku mulai permintaan berikutnya.",
  },
  request: {
    asksDay: "{{name}} meminta {{amount}} kredit per hari",
    asksWeek: "{{name}} meminta {{amount}} kredit per minggu",
    asksMonth: "{{name}} meminta {{amount}} kredit per bulan",
    approve: "Tetapkan batas ini",
    decline: "Tolak",
    decided: "Sudah diputuskan. {{name}} dapat email.",
  },
  requests: {
    title: "Permintaan batas",
    description: "Siapa yang meminta batas lebih tinggi. Yang terlama di atas.",
    empty: "Tidak ada permintaan yang menunggu",
    emptyHint: "Permintaan baru muncul di sini dan masuk ke emailmu.",
    open: "Putuskan",
  },
  mine: {
    title: "Batasmu",
    description: "Yang sudah kamu pakai dan kapan mulai lagi.",
    unlimited: "Kamu tidak punya batas.",
    exempt: "Kamu administrator. Tidak ada batas untukmu.",
    notEnough: "Kredit yang tersisa di batasmu tidak cukup untuk ini.",
    formTitle: "Minta batas yang lebih tinggi",
    postDescription: "Minta batas yang lebih tinggi ke administrator.",
    submit: "Kirim permintaan",
    waitingDay:
      "Kamu meminta {{amount}} kredit per hari. Kamu dapat email begitu diputuskan.",
    waitingWeek:
      "Kamu meminta {{amount}} kredit per minggu. Kamu dapat email begitu diputuskan.",
    waitingMonth:
      "Kamu meminta {{amount}} kredit per bulan. Kamu dapat email begitu diputuskan.",
    lastDeclined: "Permintaan terakhirmu ditolak.",
    lastApproved: "Permintaan terakhirmu disetujui.",
    contact: "Administrator bisa menaikkan batasmu.",
  },
  success: {
    title: "Selesai",
    description: "Batas sudah diperbarui.",
    sent: "Permintaan terkirim",
    sentHint: "Kamu dapat email begitu diputuskan.",
  },
  mail: {
    requestSubject: "{{name}} meminta batas yang lebih tinggi",
    reason: "Alasan",
    usage: "Pemakaian dan batas",
    window: "Periode",
    used: "Terpakai",
    limit: "Batas",
    requestButton: "Tetapkan batas atau tolak",
    approvedSubjectDay: "Sekarang kamu punya {{amount}} kredit per hari",
    approvedSubjectWeek: "Sekarang kamu punya {{amount}} kredit per minggu",
    approvedSubjectMonth: "Sekarang kamu punya {{amount}} kredit per bulan",
    approvedNone: "Batasmu sudah dihapus",
    declinedSubject: "Batasmu tetap sama",
    greeting: "Halo {{name}},",
    approvedBody: "batas barumu langsung berlaku.",
    declinedBody: "administrator menolak permintaanmu.",
    noteTitle: "Jawabannya:",
    answerButton: "Lihat batasmu",
  },
};

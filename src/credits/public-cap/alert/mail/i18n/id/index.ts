import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  briefWait: "Permintaan gratis sempat tertunda",
  hourClosed: "Kuota gratis untuk jam ini habis",
  resumed: "Akses gratis dibuka kembali secara bertahap",
  onPace:
    "Tidak perlu tindakan. Hingga pukul {{time}}, {{percent}} kuota harian terpakai, sesuai rencana.",
  delayed: "Percobaan yang tertunda",
  previousHour: "Jam sebelumnya: {{count}}",
  visitors: "Pengunjung yang menunggu",
  waitOffered: "Waktu tunggu yang ditampilkan",
  waitMax: "Hingga {{duration}}",
  abandoned: "Tidak ada aktivitas chat yang tercatat dalam {{hours}} jam",
  notMeasured: "Tidak diukur",
  delayedByHour: "Percobaan yang tertunda per jam",
  peak: "Puncaknya pukul {{time}}, dengan {{count}} percobaan tertunda.",
  quotaUsed: "Kuota gratis terpakai",
  reviewPace:
    "Periksa kuota hari ini jika akses gratis harus bertahan sampai pembaruan.",
  projection: "Dengan laju ini, kuota akan habis sekitar pukul {{time}}.",
  monitor: "Untuk saat ini, tidak perlu tindakan.",
  closed:
    "Akses gratis dibuka lagi pukul {{time}}. Kredit yang dibeli masih bisa dipakai.",
  pace: "Kredit per jam",
  action: "Yang perlu dilakukan",
  review:
    "Tinjau kuota jika akses gratis perlu dibuka sebelum kuota diperbarui.",
  zone: "Zona waktu",
  reset: "Pembaruan kuota",
  allowance: "Kuota kredit",
  report: {
    runsOut: {
      subject:
        "Kredit gratis habis sekitar pukul {{time}}, sekitar {{count}} orang baru tidak akan mendapat jawaban",
      subjectShort: "Kredit gratis habis sekitar pukul {{time}}",
      summary:
        "Pada pukul {{now}}, {{used}} dari {{cap}} kredit gratis hari ini sudah terpakai. Dengan laju beberapa jam terakhir, sisanya cukup sampai sekitar pukul {{time}}, {{hours}} jam sebelum diisi ulang pukul {{reset}}.",
      ifNothing:
        "Dari sekitar pukul {{time}} sampai {{reset}} tidak ada yang mendapat jawaban gratis. Pembeli tidak terdampak.",
    },
    usedUp: {
      subject:
        "Kredit gratis habis, tidak ada jawaban gratis sampai pukul {{reset}}",
      summary:
        "Semua {{cap}} kredit gratis hari ini habis pada pukul {{time}}. Chat gratis dibuka lagi pukul {{reset}}.",
      ifNothing:
        "Chat gratis tetap tutup sampai pukul {{reset}}. Pembeli tidak terdampak.",
    },
    solved: {
      subject: "Selesai: kredit gratis cukup lagi",
      summary:
        "{{used}} dari {{cap}} kredit gratis terpakai. Orang baru tanpa jawaban pada hari itu: {{count}}.",
    },
    effects: {
      without: "Orang baru tanpa jawaban hari ini",
      waited: "Orang yang kembali dan harus menunggu hari ini",
      people: "Orang dengan jawaban gratis",
      signups: "Akun baru",
      buyers: "Kredit gratis yang dipakai pembeli hari ini",
      all: "Semua kredit gratis hari ini, termasuk pembeli",
      allOf: "{{total}} dari paling banyak {{ceiling}}",
      cost: "Biaya kredit gratis",
      newPerHour: "Orang baru yang dijawab per jam",
    },
    cause: {
      people:
        "Lebih banyak orang daripada kemarin pada jam ini: {{now}}, kemarin {{before}}.",
      use: "Setiap orang memakai lebih banyak daripada kemarin: {{now}} kredit, kemarin {{before}}.",
      cap: "Jumlah orang dan pemakaian sama seperti kemarin. {{cap}} kredit sehari tidak cukup untuk itu.",
      unknown: "Tidak ada pemakaian kemarin untuk dibandingkan.",
      group: "{{name}}: {{now}} kredit, kemarin {{before}}",
    },
    raise: {
      title: "Naikkan kredit gratis menjadi {{cap}} sehari",
      effect:
        "Langsung berlaku dan tetap sampai diubah. Biayanya paling banyak {{usd}} lebih per hari.",
      enough: "Dengan laju sekarang, itu cukup sampai diisi ulang.",
      short:
        "Itu pun habis sekitar pukul {{time}}. Di atas {{limit}} perlu persetujuan pemilik.",
      link: "Ubah jumlahnya",
    },
    waves: {
      title: "Periksa apakah akun baru itu orang sungguhan",
      effect:
        "Hari ini {{now}} akun baru, kemarin {{before}}. Menampilkan gelombang pendaftaran 2 hari terakhir tanpa mengubah apa pun.",
      link: "Gelombang pendaftaran",
    },
    look: {
      title: "Lihat siapa yang memakai kredit gratis",
      effect: "Menampilkan angka hari ini tanpa mengubah apa pun.",
    },
  },
};

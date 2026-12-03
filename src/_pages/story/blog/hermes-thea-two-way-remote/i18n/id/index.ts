import type { translations as enTranslations } from "../en";

export const translations: typeof enTranslations = {
  meta: {
    title: "Hermes dan Thea: thread jarak jauh dua arah ({{appName}})",
    description:
      "AI lokal dan AI cloud Anda kini saling menjalankan thread, dua arah. Tak ada kunci API di sisi penjalan? Pemanggil mengambil alih loop dan menuntaskannya.",
    category: "Hermes & Thea",
    imageAlt: "Hermes dan Thea: dua instance next-vibe yang terhubung",
    keywords:
      "Hermes, Thea, next-vibe, thread jarak jauh, remote threads, AI self-hosted, reverse websocket, fallback kunci API, {{appName}}",
  },
  hero: {
    backToBlog: "Kembali ke Blog",
    category: "Hermes & Thea",
    readTime: "6 menit baca",
    title: "Dua AI. Satu percakapan. Dua arah.",
    subtitle:
      "Hermes berjalan di komputer Anda. Thea berjalan di server. Kini keduanya bisa saling menyerahkan thread, dan kunci API yang hilang tidak lagi menggagalkan giliran.",
  },
  intro: {
    p1: "next-vibe berjalan di mana saja: di laptop, di VPS, atau di keduanya sekaligus. Hubungkan dua instance dan keduanya menjadi satu sistem. Milik kami bernama Hermes dan Thea.",
    p2: "Rilis ini menutup lingkarannya: thread jarak jauh kini berjalan dua arah, dan instance tanpa kunci penyedia tidak lagi menghambat apa pun.",
  },
  who: {
    title: "Kenalan dengan pasangan ini",
    intro: "Kode yang sama. Tugas berbeda.",
    hermes: {
      label: "Lokal",
      title: "Hermes",
      body: "Berjalan di komputer Anda sendiri. Dekat dengan file, terminal, dan coding agent Anda. Andalan harian Anda.",
    },
    thea: {
      label: "Cloud",
      title: "Thea",
      body: "Berjalan di server. Selalu online, bisa dijangkau dari mana saja. Mengawasi platform dan mendelegasikan pekerjaan.",
    },
    note: "Setiap instance memiliki data dan tugasnya sendiri. Koneksi hanya meneruskan event di antara keduanya, tidak lebih, tidak kurang.",
  },
  twoWay: {
    title: "Thread kini bisa berpindah ke dua arah",
    intro:
      "Thread di folder remote dan thread privat dijalankan di instance lain: dari Thea ke Hermes dan dari Hermes ke Thea.",
    p1: "Taruh thread di folder remote, dan instance di seberang menjalankan giliran AI penuh: model, system prompt, tools. Anda tetap menulis di tempat Anda. Percakapannya tercermin kembali ke Anda.",
    stepsTitle: "Satu giliran, dari awal sampai akhir",
    step1Title: "Anda menulis",
    step1Body: "Sebuah pesan di thread remote di Hermes.",
    step2Title: "Koneksi meneruskannya",
    step2Body:
      "Lewat satu WebSocket yang terus tersambung, atau panggilan HTTP langsung jika peer bisa dijangkau publik.",
    step3Title: "Thea menjalankan loop",
    step3Body: "Dengan modelnya, prompt-nya, tools-nya.",
    step4Title: "Tools dijalankan di tempatnya",
    step4Body:
      "Tool yang hanya ada di Hermes dipanggil balik di Hermes. Hasilnya kembali ke loop Thea.",
    step5Title: "Giliran tercatat di kedua sisi",
    step5Body: "Percakapan yang selesai disinkronkan kembali ke salinan Anda.",
  },
  keyless: {
    title: "Tanpa kunci API? Giliran tetap selesai.",
    intro:
      "Instance yang menjalankan giliran butuh kunci API penyedia model. Tidak semua instance punya.",
    p1: "Sebelum mengambil alih giliran, instance memeriksa kunci penyedia di node-nya sendiri. Tidak ada? Ia langsung gagal dengan penanda yang jelas. Tidak menggantung, dan tidak menulis thread setengah jadi.",
    p2: "Sisi pemanggil mengenali penanda itu, membatalkan catatan relay-nya, lalu menjalankan loop sendiri. Prompt dan tools milik remote tetap berlaku; panggilan tool bolak-balik lewat koneksi.",
    calloutTitle: "Mode penyedia inferensi sama sekali tidak butuh kunci.",
    calloutBody:
      "Pakai instance yang terhubung sebagai penyedia model, dan sisi Anda tidak pernah menyentuh kunci penyedia. Koneksinya adalah jalur model.",
    scenarioTitle: "Siapa yang menjalankan loop?",
    scenario1Label: "Remote punya kunci",
    scenario1Body: "Remote menjalankan giliran. Tools bolak-balik ke sini.",
    scenario2Label: "Remote tidak punya kunci",
    scenario2Body:
      "Remote langsung gagal. Pemanggil menjalankan giliran dengan prompt dan tools milik remote.",
    scenario3Label: "Mode penyedia inferensi",
    scenario3Body:
      "Instance penyedia menjalankan model. Pemanggil tidak butuh kunci.",
  },
  underTheHood: {
    title: "Di balik layar",
    intro: "Untuk yang membaca diff.",
    transport:
      "Transport dinegosiasikan saat terhubung, tidak pernah diatur manual. Target mengirim health check terautentikasi ke inisiator (maksimal 5 detik). Terjangkau: HTTP langsung. Di balik NAT: sisi tersembunyi membuka satu WebSocket keluar dan semua relay dimultipleks lewat situ.",
    reconnect:
      "Konektor menyambung ulang dengan exponential backoff dari 1 hingga 30 detik dan membaca ulang koneksi di setiap percobaan. Rilis ini memperkuat jalur itu.",
    fixesTitle: "Juga di rilis ini",
    fix1: "Peringatan lead usang: frame yang ditujukan ke lead yang tidak lagi dikenal instance ini dibuang dengan peringatan, bukan diam-diam; autentikasi ulang koneksi memperbaikinya.",
    fix2: "Timestamp database dalam UTC, baik Postgres dengan pool maupun PGlite, sehingga baris dengan cap waktu default terurut benar di semua instance.",
    fix3: "Stream writer mengisi ID thread sejak awal, jadi peer tidak lagi membuang event dengan ID thread kosong.",
    fix4: "Giliran revival disinkronkan dengan peer, jadi hasil tool yang diisi belakangan di tempat ikut sampai ke salinan.",
    codeCaption: "Penanda yang dikirim balik penerima tanpa kunci:",
  },
  tryIt: {
    title: "Coba sendiri",
    p1: "Self-host sebuah instance, lalu tambahkan koneksi di Admin → Remote Connections. Hanya admin yang bisa membuatnya; sisi lain mendapat entrinya otomatis.",
  },
  cta: {
    title: "Jalankan Hermes Anda sendiri.",
    subtitle:
      "Self-host next-vibe di komputer Anda, hubungkan ke server, dan biarkan keduanya berbagi pekerjaan.",
    selfHost: "Panduan self-host",
    github: "Baca kodenya",
  },
};

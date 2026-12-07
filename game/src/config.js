// config.js — the world of Pasar Senja: one night-market scene, its people,
// its hotspots and every line of dialogue. All names, art and story are original.
export const VIEW = { w: 1280, h: 800 };

export const TITLE = 'LENTERA TERAKHIR DI PASAR SENJA';
export const HOOK_LINE =
  'HOOK: LANTERN ECHO — pakai Lentera pada sebuah benda untuk melihat ingatannya, lalu ubah nasibnya.';

// Hotspot rectangles in canvas space (x, y, w, h) plus their label and verb.
export const HOTSPOTS = {
  shutter: { x: 96,  y: 300, w: 240, h: 268, label: 'Pintu Kios',  verb: 'Lihat' },
  mat:     { x: 150, y: 566, w: 150, h: 34,  label: 'Tikar Usang', verb: 'Angkat' },
  mina:    { x: 640, y: 300, w: 190, h: 330, label: 'Bu Mina',     verb: 'Bicara' },
  cat:     { x: 872, y: 540, w: 130, h: 96,  label: 'Si Oren',     verb: 'Lihat' },
  shelf:   { x: 1020, y: 296, w: 196, h: 210, label: 'Rak Minyak', verb: 'Lihat' },
  stall:   { x: 120, y: 330, w: 200, h: 200, label: 'Dalam Kios',  verb: 'Ambil' },
  lentera: { x: 516, y: 320, w: 90,  h: 90,  label: 'Lentera Pasar', verb: 'Lihat' },
};

// Inventory items: id, display name, short icon drawn as a glyph, description.
export const ITEMS = {
  lentera: { name: 'Lentera',      glyph: '🏮', blurb: 'Lentera Raka — kosong, butuh minyak dan api.' },
  ikan:    { name: 'Ikan Goreng', glyph: '🐟', blurb: 'Ikan goreng untuk Si Oren yang lapar.' },
  kunci:   { name: 'Kunci Kuningan', glyph: '🗝️', blurb: 'Kunci kios, ditemukan di bawah tikar.' },
  minyak:  { name: 'Minyak Tanah', glyph: '🛢️', blurb: 'Minyak untuk lentera.' },
  korek:   { name: 'Korek Api',   glyph: '🔥', blurb: 'Korek api dari dalam kios.' },
};

export const OBJECTIVES = [
  'Buka kios yang terkunci',
  'Bujuk Si Oren pergi dari rak',
  'Nyalakan lentera pasar',
];

export const DIALOGUE = {
  intro: [
    { who: 'Raka', text: 'Pasar senja gelap gulita… lentera besarnya padam. Aku harus menyalakannya lagi.' },
    { who: 'Bu Mina', text: 'Nak Raka! Kiosku terkunci, Si Oren menguasai rak minyak. Pasar ini butuh cahayamu.' },
  ],
  shutterLocked: [
    { who: 'Raka', text: 'Pintu kios terkunci rapat. Kuncinya entah ke mana.' },
  ],
  shutterEcho: [
    { who: 'Lentera', text: 'Ingatan pintu ini: Bu Mina menyelipkan kunci di bawah tikar, bertahun-tahun lalu.' },
  ],
  matKey: [
    { who: 'Raka', text: 'Di bawah tikar — Kunci Kuningan! Bu Mina memang pelupa, tapi tikarnya jujur.' },
  ],
  shutterOpen: [
    { who: 'Raka', text: 'KLIK! Pintu kios terbuka. Di dalam ada korek api — dan bau kayu manis.' },
    { who: 'Bu Mina', text: 'Kau ingat caranya, Nak. Satu teka-teki selesai — pasar mulai bernapas lagi.' },
  ],
  stallMatch: [
    { who: 'Raka', text: 'Korek api! Masih kering, masih bisa menyala.' },
  ],
  minaIdle: [
    { who: 'Bu Mina', text: 'Dulu pasar ini terang sampai tengah malam. Lentera itu yang menjaga malam kami.' },
  ],
  minaEcho: [
    { who: 'Lentera', text: 'Ingatan Bu Mina: ia pernah memberi ikan pada kucing oren itu, tiap senja, sebelum ia pergi.' },
  ],
  minaAfterOne: [
    { who: 'Bu Mina', text: 'Kios terbuka! Sekarang Si Oren itu — ia lapar, Nak. Kucing lapar tidak mau pindah.' },
  ],
  minaAfterTwo: [
    { who: 'Bu Mina', text: 'Rak minyak sudah bebas! Isi lenteramu, nyalakan — dan pasar ini pulang.' },
  ],
  catHungry: [
    { who: 'Si Oren', text: 'Meong. (Si Oren menatapmu, lalu menatap rak minyak. Ia tidak akan pindah.)' },
  ],
  catEcho: [
    { who: 'Lentera', text: 'Ingatan kucing ini: bau ikan goreng — satu-satunya hal yang bisa memindahkannya.' },
  ],
  catFed: [
    { who: 'Si Oren', text: 'Meong! (Si Oren melahap ikan itu dan melompat pergi. Rak minyak bebas!)' },
    { who: 'Raka', text: 'Akhirnya. Minyak tanah itu milik kita sekarang.' },
  ],
  shelfBlocked: [
    { who: 'Raka', text: 'Minyak tanah ada di rak — tapi Si Oren tidur tepat di depannya.' },
  ],
  shelfTaken: [
    { who: 'Raka', text: 'Minyak Tanah didapat! Tinggal isi lentera, lalu nyalakan.' },
  ],
  lanternEmpty: [
    { who: 'Raka', text: 'Lenteraku kosong. Minyak dulu, baru api.' },
  ],
  lanternFueled: [
    { who: 'Raka', text: 'Minyak mengalir ke lentera. Sekarang apinya — korek api!' },
  ],
  lanternLit: [
    { who: 'Raka', text: 'Nyala! Cahaya hangat menyebar ke seluruh pasar…' },
    { who: 'Bu Mina', text: 'Terang lagi… Terima kasih, Nak Raka. Pasar Senja pulang.' },
  ],
  wrongUse: [
    { who: 'Raka', text: 'Itu tidak berhasil di sini. Pikirkan lagi — apa yang diingat benda ini?' },
  ],
  ending: [
    { who: '—', text: 'THE END — Pasar Senja menyala lagi. Tiga teka-teki, satu lentera, dan malam yang pulang.' },
  ],
};

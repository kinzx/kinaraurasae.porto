export interface ShowcaseProject {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  tags: string[];
  x: number;
  y: number;
  z: number;
  sizeClass: string;
  primaryLink?: { label: string; href: string };
  secondaryLink?: { label: string; href: string };
}

export const SIZE_PRESETS = [
  { label: 'Portrait', value: 'h-[250px] w-[200px] sm:h-[290px] sm:w-[230px]' },
  { label: 'Tall Portrait', value: 'h-[270px] w-[210px] sm:h-[310px] sm:w-[240px]' },
  { label: 'Square', value: 'h-[225px] w-[225px] sm:h-[250px] sm:w-[250px]' },
  { label: 'Landscape', value: 'h-[185px] w-[290px] sm:h-[205px] sm:w-[330px]' },
  { label: 'Wide Panoramic', value: 'h-[155px] w-[300px] sm:h-[175px] sm:w-[350px]' },
] as const;

export const INITIAL_PROJECTS: ShowcaseProject[] = [
  {
    id: 'dont-blink',
    title: "DON'T BLINK.",
    subtitle: 'Editorial Poster & Visual Direction',
    description:
      'Eksplorasi tipografi ekspresif, kolase patung klasik, dan komposisi warna kontras tinggi (merah, hitam, putih) bertajuk "Angels are watching you" (03-04-2026).',
    image: '/asset/projects/dont-blink.png',
    tags: ['Art Direction', 'Poster Design', 'FigCraft'],
    x: -40,
    y: -30,
    z: 220,
    sizeClass: 'h-[270px] w-[210px] sm:h-[310px] sm:w-[240px]',
  },
  {
    id: 'hydrant-where',
    title: 'HYDRANT.',
    subtitle: 'Geo-Tagged Editorial Poster — 26.NOV.2026',
    description:
      'Poster editorial berbasis foto cut-out hydrant merah di atas kanvas vermilion dengan koordinat Yogyakarta (-7.767775, 110.332884), stempel tanggal 26.NOV.2026, dan komposisi geometris kontras tinggi.',
    image: '/asset/projects/hydrant-where.png',
    tags: ['Poster Design', 'FigCraft', 'Visual Direction'],
    x: 280,
    y: -150,
    z: 160,
    sizeClass: 'h-[250px] w-[200px] sm:h-[290px] sm:w-[230px]',
  },
  {
    id: 'hydrant-negative',
    title: 'HYDRANT II.',
    subtitle: 'Negative Space & Cutout Study — 26.NOV.2026',
    description:
      'Versi ruang negatif dari seri HYDRANT: membalik figur hydrant menjadi siluet vermilion murni di atas latar rumput dan tekstur beton dengan koordinat Yogyakarta (-7.767775, 110.332884).',
    image: '/asset/projects/hydrant-negative.png',
    tags: ['Negative Space', 'Poster Design', 'FigCraft'],
    x: -360,
    y: -140,
    z: 100,
    sizeClass: 'h-[250px] w-[200px] sm:h-[280px] sm:w-[225px]',
  },
  {
    id: 'birds-perch',
    title: 'PERCH.',
    subtitle: 'Duality Cutout Poster — 26.NOV.2026',
    description:
      'Eksplorasi dualitas fotografi burung monokrom dan bidang vermilion melalui masking lingkaran berulang dan stempel tanggal 26.NOV.2026.',
    image: '/asset/projects/birds-perch.png',
    tags: ['Editorial', 'Masking Study', 'FigCraft'],
    x: 340,
    y: 150,
    z: 185,
    sizeClass: 'h-[225px] w-[225px] sm:h-[250px] sm:w-[250px]',
  },
  {
    id: 'botanical-terrace',
    title: 'TERRACE.',
    subtitle: 'Botanical Annotation Poster — 20.NOV.2026',
    description:
      'Poster botani bernuansa kuning-hijau dengan anotasi twig, leaf, dan flower serta detail bunga kuning dalam bingkai garis merah dan label Jepang.',
    image: '/asset/projects/botanical-terrace.png',
    tags: ['Botanical', 'Poster Design', 'FigCraft'],
    x: -310,
    y: 170,
    z: 140,
    sizeClass: 'h-[235px] w-[195px] sm:h-[270px] sm:w-[220px]',
  },
  {
    id: 'nocturnal-symphony',
    title: 'NOCTURNAL.',
    subtitle: 'Color-Blocked Editorial Collage — Aug 2026',
    description:
      'Komposisi kolase editorial yang memadukan patung bersayap klasik, tipografi naratif nokturnal, dan blok warna kontras tinggi dalam grid geometris modern.',
    image: '/asset/image 150.png',
    tags: ['Editorial Collage', 'Color Blocking', 'Typography'],
    x: 110,
    y: 230,
    z: 70,
    sizeClass: 'h-[210px] w-[210px] sm:h-[240px] sm:w-[240px]',
  },
  {
    id: 'kurasu',
    title: 'CLASS.',
    subtitle: 'Atmospheric Poster & Bilingual Typography',
    description:
      'Poster eksperimental bernuansa ruang kelas monokrom biru dengan tipografi vertikal Jepang (クラス) dan teks refleksi tentang ruang tumbuh kreatif.',
    image: '/asset/image 151.png',
    tags: ['Poster Design', 'Bilingual Type', 'Visual Story'],
    x: -610,
    y: 20,
    z: 40,
    sizeClass: 'h-[255px] w-[200px] sm:h-[285px] sm:w-[220px]',
  },
  {
    id: 'ascent-ascii',
    title: 'ASCENT 30.07',
    subtitle: 'ASCII Art & Mixed-Media Poster',
    description:
      'Eksplorasi mixed-media yang menggabungkan tekstur ASCII art, fotografi arsitektur, siluet figur, dan bidang diagonal merah-putih berkarakter editorial.',
    image: '/asset/image 152.png',
    tags: ['Mixed Media', 'ASCII Art', 'Art Direction'],
    x: 590,
    y: -10,
    z: 55,
    sizeClass: 'h-[250px] w-[200px] sm:h-[285px] sm:w-[225px]',
  },
  {
    id: 'optic-pulse',
    title: 'OPTIC PULSE',
    subtitle: 'Neo-Brutalist Geometric Study — Jul 2026',
    description:
      'Studi bentuk geometris minimalis dengan palet magenta-violet berintensitas tinggi, menyorot fokus visual berbentuk mata dan bilah progresif tipis.',
    image: '/asset/image 154.png',
    tags: ['Geometric', 'Minimalist', 'Color Study'],
    x: -110,
    y: -290,
    z: 30,
    sizeClass: 'h-[240px] w-[190px] sm:h-[270px] sm:w-[215px]',
  },
  {
    id: 'just-fish',
    title: "JUS'T FISH",
    subtitle: 'Swiss Typographic Poster — Mar 2026',
    description:
      'Poster bergaya Swiss editorial bersih dengan judul grotesque tegas, studi fotografi subjek tunggal, aksen kotak merah, dan detail mikro-tipografi.',
    image: '/asset/image 155.png',
    tags: ['Swiss Style', 'Editorial', 'Typography'],
    x: 520,
    y: -290,
    z: 10,
    sizeClass: 'h-[245px] w-[195px] sm:h-[275px] sm:w-[220px]',
  },
  {
    id: 'ena-boss',
    title: 'THE BOSS!',
    subtitle: 'ENA Dream BBQ Fan Poster — Mar 2026',
    description:
      'Poster ilustrasi dan layout dinamis dengan efek kertas robek, tipografi megafon ekspresif, serta garis kontur topografi yang terinspirasi dari ENA Dream BBQ.',
    image: '/asset/image 156.png',
    tags: ['Layout Design', 'Expressive Type', 'Illustration'],
    x: -540,
    y: -270,
    z: 20,
    sizeClass: 'h-[185px] w-[290px] sm:h-[205px] sm:w-[330px]',
  },
  {
    id: 'abduction-02',
    title: 'PLATE [02]',
    subtitle: 'Panoramic Surrealist Collage',
    description:
      'Kolase panoramik bergaya surealis yang memadukan elemen fotografi UFO, awan halftone merah, dan goresan krayon ekspresif di atas kanvas terang.',
    image: '/asset/image 159.png',
    tags: ['Surrealism', 'Collage', 'Visual Direction'],
    x: -220,
    y: 340,
    z: 35,
    sizeClass: 'h-[155px] w-[300px] sm:h-[175px] sm:w-[350px]',
  },
  {
    id: 'desa-dolar',
    title: 'DI DESA NGGAK PAKAI DOLAR*',
    subtitle: 'Social Commentary Poster — 19.MEI.2026',
    description:
      'Poster editorial kritik sosial dengan kolase bangku merah "BUTUH MAKAN DIJUAL MURAH LINCAK: 150.000", anotasi kurs Rp 17.739,75, dan tata letak koran arsip.',
    image: '/asset/projects/desa-dolar.jpg',
    tags: ['Editorial Poster', 'Social Commentary', 'Typography'],
    x: 240,
    y: 420,
    z: 120,
    sizeClass: 'h-[265px] w-[210px] sm:h-[300px] sm:w-[240px]',
  },
  {
    id: 'there-is-no-other',
    title: 'THERE IS NO OTHER.',
    subtitle: 'Miku x Teto Collage — 28.March.2026',
    description:
      'Poster kolase Miku x Teto dengan mawar merah, perspektif garis silang, stempel tanggal 28.March.2026, serta pesan vertikal Jepang "Stay focused and never give up."',
    image: '/asset/projects/there-is-no-other.jpg',
    tags: ['Collage', 'Poster Design', 'Illustration'],
    x: -660,
    y: 310,
    z: 90,
    sizeClass: 'h-[260px] w-[205px] sm:h-[295px] sm:w-[235px]',
  },
  {
    id: 'coffee-wae-close',
    title: 'WE ARE CLOSE.',
    subtitle: 'Coffee Wae Eid Mubarak — 19–22 March.2026',
    description:
      'Pengumuman visual Coffee Wae untuk libur Eid Mubarak 1447 H dengan diagram alur blok putih, fotografi monokrom, dan aksen asterisk merah.',
    image: '/asset/projects/coffee-wae-close.jpg',
    tags: ['Brand Visual', 'Instagram Story', 'Typography'],
    x: 680,
    y: 260,
    z: 110,
    sizeClass: 'h-[290px] w-[165px] sm:h-[330px] sm:w-[190px]',
  },
  {
    id: 'wayang-purwa',
    title: 'WAYANG PURWA.',
    subtitle: 'Cultural Editorial Illustration — 24.03.2026',
    description:
      'Eksplorasi ilustrasi wayang purwa Ponorogo dengan awan tipografi melingkar "Cloud always see.", stempel 24.03.2026, dan kontras garis merah-cokelat.',
    image: '/asset/projects/wayang-purwa.png',
    tags: ['Illustration', 'Cultural Study', 'Poster Design'],
    x: -880,
    y: -90,
    z: 65,
    sizeClass: 'h-[275px] w-[195px] sm:h-[310px] sm:w-[220px]',
  },
  {
    id: 'ig-post-13',
    title: 'FEED ARCHIVE 13',
    subtitle: 'Instagram Editorial Series — Post 13',
    description:
      'Karya eksplorasi visual dan layout tipografi dari arsip desain Figma (Instagram Post 13).',
    image: '/asset/projects/ig-post-13.png',
    tags: ['Figma', 'Editorial', 'Social Design'],
    x: 860,
    y: -130,
    z: 75,
    sizeClass: 'h-[235px] w-[200px] sm:h-[265px] sm:w-[225px]',
  },
  {
    id: 'ig-post-31',
    title: 'FEED ARCHIVE 31',
    subtitle: 'Instagram Editorial Series — Post 31',
    description:
      'Karya desain grafis dan komposisi visual dari arsip Figma (Instagram Post 31).',
    image: '/asset/projects/ig-post-31.png',
    tags: ['Figma', 'Graphic Design', 'Visual Direction'],
    x: 160,
    y: -480,
    z: 85,
    sizeClass: 'h-[235px] w-[200px] sm:h-[265px] sm:w-[225px]',
  },
  {
    id: 'ig-story-15',
    title: 'STORY PLATE 15',
    subtitle: 'Vertical Editorial Study — Story 15',
    description:
      'Eksplorasi format vertikal 9:16 untuk seri cerita visual di Figma (Instagram Story 15).',
    image: '/asset/projects/ig-story-15.png',
    tags: ['Figma', 'Vertical Layout', 'Story'],
    x: -430,
    y: -520,
    z: 50,
    sizeClass: 'h-[280px] w-[160px] sm:h-[320px] sm:w-[180px]',
  },
  {
    id: 'ig-story-17',
    title: 'STORY PLATE 17',
    subtitle: 'Vertical Editorial Study — Story 17',
    description:
      'Eksplorasi format vertikal 9:16 untuk seri cerita visual di Figma (Instagram Story 17).',
    image: '/asset/projects/ig-story-17.png',
    tags: ['Figma', 'Vertical Layout', 'Story'],
    x: 470,
    y: -530,
    z: 45,
    sizeClass: 'h-[280px] w-[160px] sm:h-[320px] sm:w-[180px]',
  },
  {
    id: 'ig-story-19',
    title: 'STORY PLATE 19',
    subtitle: 'Vertical Editorial Study — Story 19',
    description:
      'Eksplorasi format vertikal 9:16 untuk seri cerita visual di Figma (Instagram Story 19).',
    image: '/asset/projects/ig-story-19.png',
    tags: ['Figma', 'Vertical Layout', 'Story'],
    x: -880,
    y: 250,
    z: 55,
    sizeClass: 'h-[280px] w-[160px] sm:h-[320px] sm:w-[180px]',
  },
  {
    id: 'frame-80',
    title: 'FRAME 80',
    subtitle: 'Visual Composition Study — Figma',
    description:
      'Komposisi visual dan eksplorasi layout eksperimental dari arsip Figma (Frame 80).',
    image: '/asset/projects/frame-80.png',
    tags: ['Figma', 'Visual Study', 'Composition'],
    x: 900,
    y: 120,
    z: 30,
    sizeClass: 'h-[220px] w-[260px] sm:h-[245px] sm:w-[290px]',
  },
  {
    id: 'frame-83',
    title: 'FRAME 83',
    subtitle: 'Visual Composition Study — Figma',
    description:
      'Komposisi visual dan eksplorasi layout eksperimental dari arsip Figma (Frame 83).',
    image: '/asset/projects/frame-83.png',
    tags: ['Figma', 'Visual Study', 'Composition'],
    x: -830,
    y: -410,
    z: 25,
    sizeClass: 'h-[220px] w-[260px] sm:h-[245px] sm:w-[290px]',
  },
  {
    id: 'all-of-end-1',
    title: 'ALL OF END I',
    subtitle: 'Trilogy Visual Series — Part I',
    description:
      'Bagian pertama dari seri visual ALL OF END yang mengeksplorasi atmosfer, tipografi, dan komposisi sinematik.',
    image: '/asset/projects/all-of-end-1.png',
    tags: ['Series', 'Art Direction', 'Poster Design'],
    x: -440,
    y: 520,
    z: 80,
    sizeClass: 'h-[240px] w-[200px] sm:h-[275px] sm:w-[230px]',
  },
  {
    id: 'all-of-end-2',
    title: 'ALL OF END II',
    subtitle: 'Trilogy Visual Series — Part II',
    description:
      'Bagian kedua dari seri visual ALL OF END dengan pendalaman kontras, tekstur, dan narasi visual.',
    image: '/asset/projects/all-of-end-2.png',
    tags: ['Series', 'Art Direction', 'Poster Design'],
    x: 10,
    y: 560,
    z: 95,
    sizeClass: 'h-[240px] w-[200px] sm:h-[275px] sm:w-[230px]',
  },
  {
    id: 'all-of-end-3',
    title: 'ALL OF END III',
    subtitle: 'Trilogy Visual Series — Part III',
    description:
      'Bagian penutup dari seri visual ALL OF END sebagai rangkuman eksplorasi tipografi dan arah seni.',
    image: '/asset/projects/all-of-end-3.png',
    tags: ['Series', 'Art Direction', 'Poster Design'],
    x: 560,
    y: 500,
    z: 60,
    sizeClass: 'h-[240px] w-[200px] sm:h-[275px] sm:w-[230px]',
  },
];

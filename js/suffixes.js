// Türkçe ek bilgisi: ekleri köke takma (uret) ve bir kelimeyi kök + eklere ayırma (coz).
// Çözümleme de üretimle yapılır: aday ekler köke takılır, kelimeyi tutturan dizi aranır.
// Böylece ses kuralları tek yerde durur.
//
// Ek şablonları: A = a/e, I = ı/i/u/ü, D = d/t, C = c/ç, K = k/ğ
// (x) = kaynaştırma: ünsüz ise ünlüden sonra, ünlü ise ünsüzden sonra gelir.

const UNLU = /[aeıioöuüâîû]/;
const SERT = /[fstkçşhp]/;

const EK = {
  PL: 'lAr', LI: 'lI', SIZ: 'sIz', LIK: 'lIK', CA: 'CA',
  P1T: '(I)m', P2T: '(I)n', P3: '(s)I', P1C: '(I)mIz', P2C: '(I)nIz',
  ACC: '(y)I', DAT: '(y)A', LOC: 'DA', ABL: 'DAn', GEN: '(n)In', INS: '(y)lA', KI: 'ki',
  K1T: '(y)Im', K2T: 'sIn', K1C: '(y)Iz', K2C: 'sInIz', K3C: 'lAr',
  DIR: 'DIr', HDI: '(y)DI', HMIS: '(y)mIş', HSA: '(y)sA', KEN: '(y)ken',
  k1T: 'm', k2T: 'n', k1C: 'k', k2C: 'nIz', k3C: 'lAr',
  ABIL: '(y)Abil', NEG: 'mA', YETNEG: '(y)AmA',
  DI: 'DI', MIS: 'mIş', YOR: 'Iyor', FUT: '(y)AcAK', NEC: 'mAlI', SA: 'sA', MAKTA: 'mAktA',
  AOR: null, // kökün istisnasına göre: r / Ar / Ir
  NAOR: 'z', NA1T: 'm', NA1C: '(y)Iz',
  E2T: '', E3T: 'sIn', E2C: '(y)In', E2CC: '(y)InIz', E3C: 'sInlAr', IST1T: '(y)AyIm', IST1C: '(y)AlIm', SANA: 'sAnA', SANIZA: 'sAnIzA',
  DIK: 'DIK', AN: '(y)An', MAK: 'mAk', MA: 'mA',
  IP: '(y)Ip', ARAK: '(y)ArAk', INCA: '(y)IncA', DIKCA: 'DIkçA', MADAN: 'mAdAn', ALI: '(y)AlI',
  OPT: '(y)A', IS: '(y)Iş', ICI: '(y)IcI', ASI: '(y)AsI', MAKSIZIN: 'mAksIzIn', CASINA: 'CAsInA',
  IVER: '(y)Iver', ADUR: '(y)Adur', AKAL: '(y)Akal', AGEL: '(y)Agel', AYAZ: '(y)Ayaz', // yapıver, bakakal, düşeyaz
  CI: 'CI', CIK: 'CIK', CAGIZ: 'CAğIz', GIL: 'gil', SI: 'sI', MSI: '(I)msI', MTRAK: '(I)mtrak', VARI: 'vârî',
  LAS: 'lAş', LAN: 'lAn', ETTIR: 'DIr', EDIL: 'Il',
};
// 3. tekil iyelikten ve -ki'den sonra zamir n'si
const EK_N = { ACC: 'nI', DAT: 'nA', LOC: 'nDA', ABL: 'nDAn', GEN: 'nIn', CA: 'ncA' };

const git = (d, ...ekler) => ekler.map((e) => [e, d]);
const IYELIK = git('iyelik', 'P1T', 'P2T', 'P3', 'P1C', 'P2C');
const DURUM = [...git('kiOncesi', 'LOC', 'GEN'), ...git('kopula', 'ABL'), ['ACC', 'son'], ...git('ekfiil', 'DAT', 'INS', 'CA')];
const KISI2 = [...git('kisiSonu', 'K1T', 'K2T', 'K1C', 'K2C')];
const KOPULA = [...KISI2, ['DIR', 'dir'], ['HDI', 'kisi1'], ['HMIS', 'kisi2'], ['HSA', 'kisi1'], ['KEN', 'son']];
const EKFIIL = [['HDI', 'kisi1'], ['HMIS', 'kisi2son'], ['HSA', 'kisi1'], ['KEN', 'son'], ['DIR', 'dir']];
const KISI1 = git('son', 'k1T', 'k2T', 'k1C', 'k2C', 'k3C');
const TASVIR = git('fiil', 'IVER', 'ADUR', 'AKAL', 'AGEL', 'AYAZ');
const ISIMDEN = [['LIK', 'isim2'], ['CI', 'isim3'], ['CIK', 'isim2'], ['CAGIZ', 'isim2'], ['GIL', 'cogul'], ['SI', 'isim2'], ['CASINA', 'son']];
const ZAMAN = [
  ['E2T', 'son'], ['E3T', 'son'], ['E2C', 'son'], ['E2CC', 'son'], ['E3C', 'son'], ['IST1T', 'son'], ['IST1C', 'son'], ['SANA', 'son'], ['SANIZA', 'son'],
  ['DI', 'gecmis'], ['MIS', 'kisi2'], ['YOR', 'kisi2'], ['FUT', 'gelecek'], ['NEC', 'kisi2'], ['SA', 'dilek'], ['MAKTA', 'kisi2'],
  ['DIK', 'dik'], ['AN', 'isim2'], ['MAK', 'mak'], ['MA', 'ma'],
  ...git('son', 'IP', 'ARAK', 'DIKCA', 'MADAN', 'ALI', 'MAKSIZIN'), ['INCA', 'inca'],
  ['OPT', 'istek'], ['IS', 'is'], ['ICI', 'isim2'], ['ASI', 'asi'],
];
const GECIS = {
  isim: [['PL', 'cogul'], ['LI', 'isim3'], ['SIZ', 'isim3'], ...IYELIK, ...DURUM, ...KOPULA, ...ISIMDEN],
  isim3: [['LIK', 'isim2'], ['PL', 'cogul'], ...IYELIK, ...DURUM, ...KOPULA, ['CASINA', 'son']],
  isim2: [['PL', 'cogul'], ...IYELIK, ...DURUM, ...KOPULA],
  cogul: [...IYELIK, ...DURUM, ...KOPULA],
  iyelik: [...DURUM, ...KOPULA, ['GIL', 'cogul']],
  kiOncesi: [['KI', 'ki'], ...KOPULA],
  ki: [['PL', 'cogul'], ...DURUM, ...KOPULA],
  kopula: KOPULA,
  ekfiil: [['DIR', 'dir'], ['HDI', 'kisi1'], ['HMIS', 'kisi2'], ['HSA', 'kisi1']],
  kisiSonu: [['DIR', 'son']],
  dir: [['K3C', 'son']],
  fiil: [['ABIL', 'yeterlik'], ['NEG', 'olumsuz'], ['YETNEG', 'olumsuz'], ['AOR', 'kisi2'], ...ZAMAN, ...TASVIR],
  yeterlik: [['NEG', 'olumsuz'], ['AOR', 'kisi2'], ...ZAMAN],
  olumsuz: [['NAOR', 'kisi2'], ['NA1T', 'son'], ['NA1C', 'son'], ...ZAMAN, ['ABIL', 'yeterlik']],
  dilek: [...KISI1, ['HDI', 'kisi1'], ['HMIS', 'kisi2']],
  istek: [...git('son', 'K2T', 'K2C', 'K3C'), ['HDI', 'kisi1'], ['HMIS', 'kisi2']],
  is: [['PL', 'cogul'], ...IYELIK, ...DURUM],
  asi: IYELIK,
  ma: [['PL', 'cogul'], ...IYELIK, ...DURUM.filter(([e]) => e !== 'CA'), ...KOPULA], // kurmaca, bulmaca ayrı kelimelerdir
  inca: [['DAT', 'son']],
  kisi1: KISI1,
  gecmis: [...git('sartli', 'k1T', 'k2T', 'k1C', 'k2C', 'k3C'), ['HSA', 'kisi1'], ['HDI', 'son']],
  sartli: [['HSA', 'son']],
  kisi2: [...KISI2, ['K3C', 'cogulKisi'], ...EKFIIL, ['CASINA', 'son']],
  kisi2son: [...KISI2, ['K3C', 'son']],
  cogulKisi: EKFIIL,
  gelecek: [...KISI2, ['K3C', 'cogulKisi'], ...EKFIIL, ...IYELIK, ['PL', 'ortacCogul']],
  dik: [...IYELIK, ['PL', 'ortacCogul'], ['ABL', 'son']],
  ortacCogul: [...IYELIK, ...DURUM], // yaptıklarım, yapacaklarını
  mak: [...git('kopula', 'LOC', 'ABL'), ['INS', 'son'], ['DIR', 'son'], ['HDI', 'kisi1'], ['HMIS', 'kisi2'], ['HSA', 'kisi1']],
  son: [],
};
GECIS.olumsuz = GECIS.olumsuz.map(([e, d]) => [e, e === 'NAOR' ? 'naor' : d]);
GECIS.naor = [...GECIS.kisi2, ['LIK', 'isim2']]; // anlamazlıktan
GECIS.lasFiil = [['ETTIR', 'lasEttir'], ...GECIS.fiil]; // güzelleş-tir-il
GECIS.lasEttir = [['EDIL', 'fiil'], ...GECIS.fiil];
GECIS['sıfat'] = [...GECIS.isim, ['LAS', 'lasFiil'], ['LAN', 'fiil'], ['MSI', 'isim2'], ['MTRAK', 'isim2']];
const DURAMAZ = new Set(['fiil', 'yeterlik', 'olumsuz', 'dik', 'ortacCogul']);
const YALNIZ_UNSUZE = new Set(['SI', 'EDIL']); // çocuk-su; "annesi" iyeliktir

const sonUnlu = (s) => { for (let i = s.length - 1; i >= 0; i--) if (UNLU.test(s[i])) return s[i]; return ''; };
const heceSayisi = (s) => [...s].filter((c) => UNLU.test(c)).length;

/** Son ünlüye göre dar ünlü (ı/i/u/ü). ince: hâl, saat gibi uyuma uymayan kökler. */
export function darUnlu(s, ince) {
  const u = sonUnlu(s);
  if (ince) return 'oöuüû'.includes(u) && u ? 'ü' : 'i';
  if ('aıâ'.includes(u) && u) return 'ı';
  if ('ouû'.includes(u) && u) return 'u';
  if ('öü'.includes(u) && u) return 'ü';
  return 'i';
}
const genisUnlu = (s, ince) => ('ıu'.includes(darUnlu(s, ince)) ? 'a' : 'e');

export const baslangic = (kok, oz = {}) => ({ s: kok, oz, kokte: true, k: false, n: false });

/** Kök, ünlüyle başlayan bir ek alınca nasıl değişir? */
function unluOncesi(d, isimMi) {
  let { s, oz } = d;
  if (d.k) return s.slice(0, -1) + 'ğ';
  if (!d.kokte) return s;
  if (oz.dusme) s = s.replace(/[ıiuü]([^aeıioöuüâîû])$/, '$1');
  if (oz.ikiz) s += s.at(-1);
  const yumusar = oz.yumusak ?? (isimMi && heceSayisi(d.s) > 1 && /[pçk]$/.test(s));
  if (!yumusar) return s;
  return s.replace(/nk$/, 'ng').replace(/[pçtk]$/, (c) => ({ p: 'b', ç: 'c', t: 'd', k: 'ğ' }[c]));
}

/** Edilgen gövde: yap-ıl, sil-in, dene-n */
export const edilgen = (kok) => kok + (UNLU.test(kok.at(-1)) ? 'n' : darUnlu(kok) + (kok.endsWith('l') ? 'n' : 'l'));
/** Ettirgen gövde: yap-tır, dene-t, otur-t */
export const ettirgen = (kok) => kok + (UNLU.test(kok.at(-1)) || (heceSayisi(kok) > 1 && /[lr]$/.test(kok)) ? 't'
  : (SERT.test(kok.at(-1)) ? 't' : 'd') + darUnlu(kok) + 'r');

export function tak(d, id, isimMi) {
  let { s } = d;
  const ince = d.kokte && d.oz.ince;
  let sablon = (d.n && EK_N[id]) || EK[id];
  if (id === 'AOR') {
    const tek = d.kokte && heceSayisi(s) === 1;
    sablon = UNLU.test(s.at(-1)) ? 'r' : ((d.kokte && d.oz.genis) || (tek ? 'Ar' : 'Ir'));
  }
  if (sablon === '') return { ...d, kokte: false };

  if (id === 'YOR' && /[ae]$/.test(s)) {
    // başla-yor → başlıyor, etme-yor → etmiyor, ye-yor → yiyor
    const kalan = s.slice(0, -1);
    return { ...d, s: kalan + darUnlu(sonUnlu(kalan) ? kalan : s) + 'yor', kokte: false, k: false };
  }
  if (id === 'YOR' && UNLU.test(s.at(-1))) sablon = 'yor';

  const m = sablon.match(/^\((.)\)(.*)$/);
  if (m) {
    const kaynasmaUnlu = m[1] === 'I';
    sablon = kaynasmaUnlu !== UNLU.test(s.at(-1)) ? m[1] + m[2] : m[2];
  }
  const uyum = s; // uyum, ünlü düşmesinden önceki köke bakar (vakit → vakti)
  if (/^[AIaeıi]/.test(sablon)) s = unluOncesi(d, isimMi);
  else if (d.kokte && d.oz.daral && sablon[0] === 'y') s = s.replace(/e$/, 'i'); // ye-ecek → yiyecek

  let ek = '';
  for (const c of sablon) {
    const inceMi = ince && !sonUnlu(ek);
    const son = (s + ek).at(-1);
    if (c === 'A') ek += genisUnlu(uyum + ek, inceMi);
    else if (c === 'I') ek += darUnlu(uyum + ek, inceMi);
    else if (c === 'D') ek += SERT.test(son) ? 't' : 'd';
    else if (c === 'C') ek += SERT.test(son) ? 'ç' : 'c';
    else if (c === 'K') ek += 'k';
    else ek += c;
  }
  return { ...d, s: s + ek, kokte: false, k: sablon.endsWith('K'), n: id === 'P3' || id === 'KI' };
}

/** kök + ek dizisi → kelime */
export function uret(kok, oz, tur, ekler) {
  let d = baslangic(kok, oz);
  for (const id of ekler) d = tak(d, id, tur !== 'fiil');
  return d.s;
}

/** kelime = kok + ? : mümkün olan bütün ek dizilerini döndürür. */
export function coz(kelime, kok, oz, tur) {
  const sonuc = [];
  const kisa = kok.slice(0, Math.max(1, kok.length - 2));
  if (!kelime.startsWith(kisa)) return sonuc;
  const ara = (d, dugum, ekler) => {
    if (d.s === kelime && !DURAMAZ.has(dugum)) sonuc.push(ekler);
    if (ekler.length > 9) return;
    for (const [id, sonraki] of GECIS[dugum]) {
      if (YALNIZ_UNSUZE.has(id) && UNLU.test(d.s.at(-1))) continue;
      const y = tak(d, id, tur !== 'fiil');
      if (y.s.length > kelime.length || !kelime.startsWith(y.s.slice(0, -1))) continue;
      ara(y, sonraki, [...ekler, id]);
    }
  };
  ara(baslangic(kok, oz), tur, []);
  return sonuc;
}

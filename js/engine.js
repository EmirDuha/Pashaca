// Paşa modu çeviri motoru. Arayüzden bağımsızdır: sözlük nesnesini alır, metin alıp metin verir.
//   const motor = motorOlustur(sozluk); motor.cevir('Eve geldim');
import { coz, uret, darUnlu } from './suffixes.js';

const kucuk = (s) => s.normalize('NFC').toLocaleLowerCase('tr');
const buyuk = (s) => s.toLocaleUpperCase('tr');
const PARCA = /(https?:\/\/\S+|www\.\S+|[^\s@]+@[^\s@]+\.[^\s@]+|[@#][\p{L}\p{N}_.]+)|(\p{L}[\p{L}\p{M}]*(?:['’]\p{L}+)?)|([\s\S])/gu;
const NOKTA = /[.,!?;:…\n()"“”]/;
const PEKISTIREN = new Set(['çok', 'en', 'daha', 'bu', 'o', 'da', 'de', 'gerçekten', 'biraz']);
const SAYI = new Set('bir iki üç dört beş altı yedi sekiz dokuz on yirmi otuz kırk elli altmış yetmiş seksen doksan yüz bin milyon milyar buçuk yarım'.split(' '));
const BAGLAC = new Set(['ve', 'ama', 'fakat', 'çünkü', 'ancak', 'veya']);
const FIIL_GORUNUMU = /(yor|[dt][ıiuü]|m[ıiuü]ş|[ae]c[ae][kğ]|m[ae]l[ıi]|m[ae]z)(\p{L}{0,4})$/u;
const TAMLAYAN = /[ıiuü]n$/;
const TAMLANAN = /([ıiuü]|[ıiuü]n[ıiuüae]|[ıiuü]nd[ae]n?)$/;
const SORU = /^m[ıiuü](y[ıiuü]m|s[ıiuü]n|y[ıiuü]z|s[ıiuü]n[ıiuü]z|yd[ıiuü][mnk]?|ym[ıiuü]ş|d[ıiuü]r)?$/;
const IKINCI_SAHIS = new Set(['E2T', 'E2C', 'E2CC', 'K2T', 'K2C', 'k2T', 'k2C']);
const TAMLAYAN_DEGIL = new Set(['bugün', 'gün', 'uzun', 'bütün', 'düğün', 'yarın', 'yakın', 'kadın', 'son', 'için']);
const NESNE = new Set(['beni', 'seni', 'onu', 'bizi', 'sizi', 'onları', 'bunu', 'şunu', 'kimi', 'neyi']);

const tamlayanGibi = (k) => TAMLAYAN.test(k) && !TAMLAYAN_DEGIL.has(k);

/** Konuşma dili yazımının olası düzgün hâlleri: okuyum → okuyayım, gelcem → geleceğim, yapıyom → yapıyorum */
function konusmaDili(k) {
  const y = k.match(/^(.+[ıiuü]yo)(m|n|z|sun|sunuz|lar|)$/);
  if (y) return [y[1] + { m: 'rum', n: 'rsun', z: 'ruz', sun: 'rsun', sunuz: 'rsunuz', lar: 'rlar', '': 'r' }[y[2]]];
  const g = k.match(/^(.+?)c([ae])(m|z|n|k.*)$/);
  const i = k.match(/^(.+?)y[ıiuü]m$/);
  if (!g && !i) return [];
  const govde = (g ?? i)[1];
  const son = (a, dar) => (i ? `y${dar}m` : `c${a}${{ m: `ğ${dar}m`, z: `ğ${dar}z`, n: `ks${dar}n` }[g[3]] ?? g[3]}`);
  const adaylar = [];
  for (const kok of [govde, govde.replace(/[aeıiuü]$/, ''), govde.replace(/t$/, 'd')]) {
    for (const [a, dar] of [['a', 'ı'], ['e', 'i']]) {
      adaylar.push(kok + a + son(a, dar), `${kok}y${a}${son(a, dar)}`);
      // başl-ıcam → başlayacağım; kısa parçada (sı-cak) yanlış fiil bulmasın
      if (kok.length > 2) adaylar.push(`${kok}${a}y${a}${son(a, dar)}`);
    }
  }
  return adaylar;
}

export function motorOlustur(sozluk) {
  const oz = (kok) => sozluk.istisnalar[kok] ?? {};
  const dokunma = new Set(sozluk.dokunma);
  const sesteş = new Set(sozluk.sestes);

  // girdi listesi: kaynak kelimeler ve hedef (ön kısım + çekilen son kelime)
  const hedefBol = (h) => {
    const i = Math.max(h.lastIndexOf(' '), h.lastIndexOf('-')) + 1;
    return { on: h.slice(0, i), son: h.slice(i) };
  };
  const girdiler = [...sozluk.kaliplar, ...sozluk.tamlamalar, ...sozluk.kelimeler].map((g) => {
    const kelimeler = g.kok.split(' ');
    return { ...g, kelimeler, son: kelimeler.at(-1), n: kelimeler.length };
  });
  // önce en çok kelimeli kalıp, sonra en uzun kök; eşitlikte sözlük sırası
  girdiler.sort((a, b) => b.n - a.n || b.son.length - a.son.length);
  const dizin = new Map();
  for (const g of girdiler) {
    const anahtar = g.kelimeler[0].slice(0, g.n > 1 ? undefined : 1);
    if (!dizin.has(anahtar)) dizin.set(anahtar, []);
    dizin.get(anahtar).push(g);
  }

  const bellek = new Map();
  function cozumle(kelime, g) {
    if (g.tur === 'sabit') return kelime === g.son ? [[]] : [];
    const k = `${kelime}|${g.son}|${g.tur}`;
    if (!bellek.has(k)) {
      if (bellek.size > 20000) bellek.clear();
      bellek.set(k, coz(kelime, g.son, oz(g.son), g.tur));
    }
    return bellek.get(k);
  }

  /** gül, yüz, yaz gibi köklerde kelimenin tek bir türe ait olduğu kesin mi? */
  function sestesUygun(kelime, g) {
    if (!sesteş.has(g.son)) return true;
    const fiil = coz(kelime, g.son, oz(g.son), 'fiil');
    let isim = coz(kelime, g.son, oz(g.son), 'isim');
    if (fiil.length) isim = isim.filter((a) => !a.some((e) => /^(H|DIR)/.test(e))); // "güldüm": gül idim değil
    if (fiil.length && isim.length) return false;
    return (g.tur === 'fiil') === fiil.length > 0;
  }

  // Yalnızca sözlükteki bir fiile oturan yazım düzeltilir; gerisine dokunulmaz.
  const fiilKokleri = [...new Map(girdiler.filter((g) => g.tur === 'fiil').map((g) => [g.son, g])).values()];
  const cozulur = (k, liste) => liste.some((g) => g.son[0] === k[0] && cozumle(k, g).length);
  function duzelt(k) {
    if (!/(yo(m|n|z|sun|sunuz|lar)?|c[ae]([mzn]|k\p{L}*)|y[ıiuü]m)$/u.test(k) || dokunma.has(k)) return k;
    if (cozulur(k, fiilKokleri) || cozulur(k, (dizin.get(k[0]) ?? []).filter((g) => g.n === 1))) return k;
    return konusmaDili(k).find((a) => cozulur(a, fiilKokleri)) ?? k;
  }

  function parcala(metin) {
    const p = [];
    for (const [, atla, kelime, diger] of metin.matchAll(PARCA)) {
      if (kelime && !/['’]/.test(kelime)) p.push({ kelime: true, s: kelime, k: duzelt(kucuk(kelime)) });
      else if (kelime || atla) p.push({ s: kelime ?? atla, ozel: true });
      else if (p.length && !p.at(-1).kelime && !p.at(-1).ozel) p.at(-1).s += diger;
      else p.push({ s: diger });
    }
    return p;
  }

  // Cümle içinde komşu kelime (noktalama aşılmaz)
  function komsu(p, i, yon) {
    for (let j = i + yon; p[j]; j += yon) {
      if (p[j].kelime) return j;
      if (p[j].ozel || NOKTA.test(p[j].s)) return -1;
    }
    return -1;
  }
  const kelimeTuru = (k) => {
    if (!k || dokunma.has(k)) return undefined;
    for (const g of dizin.get(k[0]) ?? []) {
      if (g.n === 1 && cozumle(k, g).length && sestesUygun(k, g)) return g.tur === 'sabit' ? 'zarf' : g.tur;
    }
    if (sozluk.sifatlar.includes(k)) return 'sıfat';
    return FIIL_GORUNUMU.test(k) ? 'fiil' : undefined;
  };

  /** Cümlenin fiili ikinci şahıs mı? ("ödevini yap" → vazîfeni, "ödevini yaptı" → vazîfesini) */
  const ikinciSahisFiil = (k) => /(yorsun|[ae]c[ae]ks[ıi]n|[dt][ıiuü]n|m[ıiuü]ş?s[ıiuü]n)$/.test(k)
    || (dizin.get(k[0]) ?? []).some((g) => g.n === 1 && g.tur === 'fiil' && cozumle(k, g).some((a) => a.some((e) => IKINCI_SAHIS.has(e))));

  /** "Hava soğuk." → "Hava bâriddir." Tek başına ya da "ne güzel!" gibi ünlemlerde eklenmez. */
  function bildirmeEki(p, i, j) {
    const s = p[j + 1];
    const b = p[komsu(p, j, 1)];
    const cumleBitti = !s || /^[ \t]*[.!?\n]/.test(s.s) || (j + 2 >= p.length && /^\s*$/.test(s.s));
    if (!cumleBitti && !(b && BAGLAC.has(b.k))) return false;
    for (let x = komsu(p, i, -1); x !== -1; x = komsu(p, x, -1)) {
      if (['ne', 'sen', 'ben', 'biz', 'siz'].includes(p[x].k)) return false;
      if (!PEKISTIREN.has(p[x].k) && !BAGLAC.has(p[x].k)) return true;
    }
    return false;
  }

  function kosulUygun(g, p, i, j, a) {
    const k = g.kosul;
    if (!k) return true;
    const once = komsu(p, i, -1), sonra = komsu(p, j, 1);
    if (k.yalin && a.length) return false;
    if (k.cumleBasi && once !== -1 && !BAGLAC.has(p[once].k)) return false;
    if (k.cumleSonu && sonra !== -1 && !BAGLAC.has(p[sonra].k)) return false;
    if (k.sonraki && !k.sonraki.includes(kelimeTuru(p[sonra]?.k))) return false;
    if (k.sonrakiDegil?.includes(p[sonra]?.k)) return false;
    // "100 puan" → "yüz numara" olmasın
    if (k.sayidanSonraDegil && (/\d\s*$/.test(p[i - 1]?.s ?? '') || SAYI.has(p[once]?.k))) return false;
    if (k.nesnesiz && once !== -1) {
      const o = p[once].k;
      if (NESNE.has(o) || p[once].hal === 'ACC' || (p[once].hal === undefined && /[ıiuü]$/.test(o))) return false;
    }
    return true;
  }

  /** Aynı kelimenin birden çok çözümü varsa bağlama göre birini seç (evi: hâneyi / hânesi). */
  function sec(analizler, g, p, i, j) {
    if (analizler.length === 1) return analizler[0];
    if (g.tur === 'fiil') return analizler.find((a) => a.at(-1) === 'E2T') ?? analizler[0];
    const oncekiler = [], sonrakiler = [];
    for (let x = komsu(p, i, -1); x !== -1 && oncekiler.length < 3; x = komsu(p, x, -1)) oncekiler.push(p[x]);
    for (let x = komsu(p, j, 1); x !== -1; x = komsu(p, x, 1)) sonrakiler.push(p[x].k);
    const onceki = oncekiler[0];
    const senin = oncekiler.some((o) => o.k === 'senin');
    const benim = oncekiler.some((o) => o.k === 'benim' || o.k === 'bizim');
    const senFiili = senin || (onceki?.hal !== 'GEN' && !(onceki?.hal === undefined && onceki && tamlayanGibi(onceki.k))
      && sonrakiler.some(ikinciSahisFiil));
    const fiilVar = sonrakiler.some((k) => kelimeTuru(k) === 'fiil');
    const tamlayanVar = onceki && (onceki.hal === 'GEN' || onceki.yalinIsim || onceki.k === 'kendi'
      || (onceki.hal === undefined && tamlayanGibi(onceki.k) && !senin));
    const tamlananVar = sonrakiler.slice(0, 3).some((k) => TAMLANAN.test(k) && !SORU.test(k) && kelimeTuru(k) !== 'fiil');
    const puan = (a) => {
      let x = 0;
      const kopula = a.some((e) => /^(K\d|H|DIR|KEN)/.test(e));
      if (g.tur === 'sıfat') x += kopula ? 2 : 0; else x -= kopula ? 2 : 0;
      if (benim) x += kopula ? -3 : 0;
      if (a.includes('P2T')) x += senFiili ? 5 : a.at(-1) === 'P2T' ? 0.5 : -1;
      if (a.at(-1) === 'GEN' && !a.some((e) => e[0] === 'P')) x += tamlananVar ? 1 : 0;
      if (a.at(-1) === 'P3') x += tamlayanVar || !fiilVar ? 1 : -1;
      return x;
    };
    return analizler.reduce((iyi, a) => (puan(a) > puan(iyi) ? a : iyi));
  }

  /** Paşa üslubu: şimdiki zaman → -mekte(dir); isteyip bilenler → geniş zaman. */
  function uslup(ekler, g, soruVar) {
    let e = [...ekler];
    if (g.kisi && ['DI', 'SA', 'HDI', 'HSA'].includes(e.at(-1))) e.push('k1T');
    else if (g.kisi && e.at(-1) === 'P3') e[e.length - 1] = 'P1T';
    else if (g.kisi && ['YOR', 'MIS', 'FUT', 'AOR'].includes(e.at(-1))) e.push('K1T');
    const i = e.indexOf('YOR');
    if (i === -1) return e;
    if (g.yor === 'geniş') {
      const olumsuz = ['NEG', 'YETNEG'].includes(e[i - 1]);
      if (olumsuz && e[i + 1] === 'K1T') e.splice(i, 2, 'NA1T');
      else if (olumsuz && e[i + 1] === 'K1C') e.splice(i, 2, 'NA1C');
      else e[i] = olumsuz ? 'NAOR' : 'AOR';
      return e;
    }
    e[i] = 'MAKTA';
    if (!soruVar && i === e.length - 1) e.push('DIR');
    else if (!soruVar && e[i + 1] === 'K3C' && e.length === i + 2) e.splice(i + 1, 0, 'DIR');
    return e;
  }

  function harfDuzeni(asil, sonuc) {
    const harfler = asil.replace(/\P{L}/gu, '');
    if (harfler.length > 1 && harfler === buyuk(harfler)) return buyuk(sonuc);
    if (harfler[0] !== kucuk(harfler[0])) return buyuk(sonuc[0]) + sonuc.slice(1);
    return sonuc;
  }

  /** i. kelimeden başlayan en uzun eşleşme */
  function esle(p, i) {
    const k = p[i].k;
    for (const g of [...(dizin.get(k) ?? []).filter((x) => x.n > 1), ...(dizin.get(k[0]) ?? []).filter((x) => x.n === 1)]) {
      let j = i, uydu = true;
      for (let t = 1; t < g.n; t++) {
        // kalıbın kelimeleri arasında yalnızca boşluk olabilir
        if (!p[j + 2]?.kelime || p[j + 1].ozel || !/^[ \t]+$/.test(p[j + 1].s)) { uydu = false; break; }
        j += 2;
        if (t < g.n - 1 && p[j].k !== g.kelimeler[t]) { uydu = false; break; }
      }
      if (!uydu) continue;
      if (g.n === 1 && dokunma.has(k)) continue;
      const analizler = cozumle(p[j].k, g);
      if (!analizler.length || (g.n === 1 && !sestesUygun(k, g))) continue;
      const a = sec(analizler, g, p, i, j);
      if (kosulUygun(g, p, i, j, a)) return { g, j, a };
    }
    return null;
  }

  function cevir(metin) {
    const p = parcala(metin);
    let cikti = '';
    let degisti = null; // hemen önceki kelime değiştiyse: { son, ince }
    for (let i = 0; i < p.length; i++) {
      if (!p[i].kelime) {
        cikti += p[i].s;
        if (p[i].ozel || !/^[ \t]+$/.test(p[i].s)) degisti = null;
        continue;
      }
      // mı/mi ve da/de değişen kelimenin yeni ünlüsüne uyar
      if (degisti && (SORU.test(p[i].k) || /^d[ae]$/.test(p[i].k))) {
        const u = darUnlu(degisti.son, degisti.ince);
        const yeni = p[i].k.replace(/[ıiuü]/g, u).replace(/[ae]$/, 'ıu'.includes(u) ? 'a' : 'e');
        cikti += harfDuzeni(p[i].s, yeni);
        degisti = SORU.test(p[i].k) ? { son: yeni } : null;
        continue;
      }
      const e = esle(p, i);
      if (!e) { cikti += p[i].s; degisti = null; continue; }

      const { g, j } = e;
      let ekler = e.a;
      const sonraki = komsu(p, j, 1);
      const soru = sonraki !== -1 && SORU.test(p[sonraki].k) ? p[sonraki].k : '';
      // "bakış açısı" → nokta-i nazar: tamlamanın kendi iyelik eki düşer, "onun bakış açısı"nda kalır
      if (g.izafet && ekler[0] === 'P3') {
        const o = p[komsu(p, i, -1)];
        if (!(o && (o.hal === 'GEN' || (o.hal === undefined && tamlayanGibi(o.k))))) ekler = ekler.slice(1);
      }
      p[j].hal = ekler.findLast((x) => ['ACC', 'DAT', 'LOC', 'ABL', 'GEN', 'INS'].includes(x)) ?? null;
      p[j].yalinIsim = g.tur === 'isim' && ekler.length === 0;

      let sonuc = g.hedef;
      if (g.tur !== 'sabit') {
        const ikinci = ekler.some((x) => IKINCI_SAHIS.has(x)) || /^m[ıiuü]s/.test(soru);
        const { on, son } = hedefBol(g.hitap && ikinci ? g.hitap : g.hedef);
        ekler = uslup(ekler, g, !!soru);
        if (g.tur === 'sıfat' && !ekler.length && bildirmeEki(p, i, j)) ekler = ['DIR'];
        sonuc = on + uret(son, oz(son), g.tur, ekler);
        degisti = { son: sonuc, ince: !ekler.length && oz(son).ince };
      } else {
        const { son } = hedefBol(g.hedef);
        degisti = { son, ince: oz(son).ince };
      }
      cikti += harfDuzeni(p.slice(i, j + 1).map((x) => x.s).join(''), sonuc);
      i = j;
    }
    return cikti;
  }

  return { cevir };
}

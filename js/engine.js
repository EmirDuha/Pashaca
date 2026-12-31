// Paşa modu çeviri motoru. Arayüzden bağımsızdır: sözlük nesnesini alır, metin alıp metin verir.
//   const motor = motorOlustur(sozluk); motor.cevir('Eve geldim');
import { coz, uret, darUnlu, edilgen, ettirgen } from './suffixes.js';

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
const ORTAC = /([dt][ıiuü]|[ae]c[ae])ğ[ıiuü](n?[ıiuüae]|nd[ae]n?)?$/; // satıldığını, açılacağını
const SORU = /^m[ıiuü](y[ıiuü]m|s[ıiuü]n|y[ıiuü]z|s[ıiuü]n[ıiuü]z|yd[ıiuü]([mnk]|n[ıiuü]z|l[ae]r)?|ym[ıiuü]ş([ıiuü][mz]|s[ıiuü]n([ıiuü]z)?|l[ae]r)?|ys[ae]([mnk]|n[ıiuü]z)?|d[ıiuü]r(l[ae]r)?)?$/;
const IKINCI_SAHIS = new Set(['SANA', 'SANIZA', 'E2T', 'E2C', 'E2CC', 'K2T', 'K2C', 'k2T', 'k2C']);
const TAMLAYAN_DEGIL = new Set(['bugün', 'gün', 'uzun', 'bütün', 'düğün', 'yarın', 'yakın', 'kadın', 'son', 'için']);
const NESNE = new Set(['beni', 'seni', 'onu', 'bizi', 'sizi', 'onları', 'bunu', 'şunu', 'kimi', 'neyi']);

// "beklemek" yükleme, "intizâr etmek" yönelme ister: seni bekle- → zât-ı âlînize intizâr et-
const YONELMELI = { beni: 'bana', seni: 'sana', sizi: 'size', onu: 'ona', bizi: 'bize', onları: 'onlara', bunu: 'buna', şunu: 'şuna', kimi: 'kime', neyi: 'neye' };
const BILINMEYEN_NESNE = /([aeıioöuü]y|m[ae](m|n|s[ıi]n|m[ıi]z|n[ıi]z|l[ae]r))[ıiuü]$/; // arabayı, susmamı
const NESNE_DEGIL = new Set(['şimdi', 'kendi', 'yeni', 'eski', 'belki', 'hangi', 'dahi', 'yarı', 'dışarı', 'içeri', 'ileri', 'geri', 'aynı', 'hani']);
const HITAP_IZI = /[ıiuüâîea]n[ıiuü]z/; // hedefte "-iniz" varsa Paşa muhatabına siz diyor
const SEN_SIZ = { sen: 'siz', senin: 'sizin', sence: 'sizce', sensin: 'sizsiniz' };
const SIZLI = { P2T: 'P2C', E2T: 'E2C', K2T: 'K2C', k2T: 'k2C', SANA: 'SANIZA' };
const SEN_FIILI = /(yors[ae]?|m[ıiuü]şs|[ae]c[ae]ks|[ıiuüae]rs|m[ae]zs|m[ae]l[ıi]s)[ıiuü]?n$/; // geliyorsun, olursan
const SEN_GECMIS = /[dt][ıiuü]n$/;
const EMIR = 'kal aç yaz al dur otur tut ara çal çık'.split(' '); // karşılığı olmayan ya da iki anlamlı emirler
const GECMIS_DEGIL = new Set(['kadın', 'altın', 'aydın', 'odun', 'satın', 'bütün', 'dün', 'üstün', 'metin', 'çetin']);
// "önlemi hemen aldı": deyimin ismi ile fiili arasına girebilen kelimeler (isim yalınken yalnızca bunlar)
const ARAYA_GIREN = new Set('hemen dün bugün yarın hiç henüz sonunda nihayet artık asla mutlaka çabucak hızlıca bile da de çok zor kolay yine hâlâ hala bana sana ona bize size onlara'.split(' '));
const ULAC = /([ıiuü]p|[ae]r[ae]k|[ıiuü]nc[ae]|ken|m[ae]d[ae]n)$/; // bitirip, giderek: araya başka fiil girmiş
// kelimeler ayrılınca düz anlam öne çıkar: "dersi dün aldım" ibret değil, "meyveyi bana ver" deyim değil
const AYRILMAZ = new Set(['ders al', 'meyve ver']);
const TATLI_FIILI = /^(ye|yi|çek|iste|yap|al|ısmarla|pişir|sipariş|söyle|ikram)/; // tatlı yedik, canım tatlı çekti
const UNVAN = new Set(['hanım', 'bey', 'efendi', 'hoca', 'usta', 'abi', 'abla', 'teyze', 'amca', 'dayı', 'hala']);
const ADLAR = new Set(`ahmet mehmet mustafa ali hüseyin hasan ibrahim ismail osman yusuf murat ömer ramazan halil süleyman abdullah
  mahmut recep salih fatih kadir emre hakan serkan burak furkan enes kerem mert can cem kemal orhan selim tolga volkan uğur eren arda
  fatma ayşe emine hatice zeynep elif meryem şerife zehra sultan hanife merve büşra kübra esra tuğba özlem selin ebru seda pınar
  derya burcu gamze ceren irem ece melisa nur leyla sevgi aslı`.split(/\s+/));
const AD_HALI = [['DAT', /^[yn]?[ae]$/], ['ABL', /^n?[dt][ae]n$/], ['LOC', /^n?[dt][ae]$/], ['GEN', /^n?[ıiuü]n$/], ['ACC', /^[yn]?[ıiuü]$/], ['INS', /^y?l[ae]$/]];
const sonDar = (s) => { const u = darUnlu(s); return `${s}${u}z`; };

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

/** Sözlükteki "… et" / "… ol" fiillerinin edilgen ve ettirgenleri: yaptır → icrâ ettir, yaptırıl → icrâ ettiril */
function catilar({ kelimeler, catisiz }) {
  const var_ = new Set(kelimeler.map((g) => g.kok));
  const yeni = [];
  const ekle = (kok, hedef) => {
    if (var_.has(kok) || catisiz.includes(kok)) return;
    var_.add(kok);
    yeni.push({ kok, tur: 'fiil', hedef });
  };
  const fiiller = kelimeler.filter((g) => g.tur === 'fiil' && !catisiz.includes(g.kok))
    .map(({ kok, hedef }) => ({ kok, on: hedef.replace(/ (et|ol|ettir)$/, ''), yar: hedef.match(/ (et|ol|ettir)$/)?.[1] })).filter((g) => g.yar);
  // önce edilgenler: "değiştiril" değiş-tir-il değil, sözlükteki değiştir-il olsun
  for (const { kok, on, yar } of fiiller) if (yar !== 'ol') ekle(edilgen(kok), on + (yar === 'et' ? ' olun' : ' ettiril'));
  for (const { kok, on, yar } of fiiller) {
    if (yar === 'ettir') continue;
    const e = ettirgen(kok);
    ekle(e, on + (yar === 'et' ? ' ettir' : ' et'));
    ekle(edilgen(e), on + (yar === 'et' ? ' ettiril' : ' olun'));
    if (e.endsWith('t')) ekle(ettirgen(e), on + (yar === 'et' ? ' ettir' : ' et')); // izlettir
  }
  return yeni;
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
  const girdiler = [...sozluk.kaliplar, ...sozluk.tamlamalar, ...sozluk.kelimeler, ...catilar(sozluk)].map((g) => {
    const kelimeler = g.kok.split(' ');
    return { ...g, kelimeler, son: kelimeler.at(-1), n: kelimeler.length };
  });
  // önce en çok kelimeli kalıp, sonra en uzun kök; eşitlikte koşullu olan, sonra sözlük sırası
  girdiler.sort((a, b) => b.n - a.n || b.son.length - a.son.length || !!b.kosul - !!a.kosul);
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

  /** İstanbul'da → Dersaâdet'te: kesme işaretli adlardan yalnızca sözlükte "yer" olanlar çevrilir. */
  const yerler = new Map(girdiler.filter((g) => g.yer).map((g) => [g.kok, g]));
  function yerAdi(kelime) {
    const [ad, ek] = kucuk(kelime).split(/['’]/);
    const g = yerler.get(ad);
    const a = g && coz(ad + ek, ad, oz(ad), 'isim').sort((x, y) => x.length - y.length)[0]; // iyelik değil, yalın ek
    if (!a) return kelime;
    const { on, son } = hedefBol(g.hedef);
    const tam = on + uret(son, oz(son), 'isim', a);
    return harfDuzeni(kelime, `${g.hedef}'${tam.slice(g.hedef.length)}`);
  }

  function parcala(metin) {
    const p = [];
    for (const [, atla, kelime, diger] of metin.matchAll(PARCA)) {
      if (kelime && !/['’]/.test(kelime)) p.push({ kelime: true, s: kelime, k: duzelt(kucuk(kelime)) });
      else if (kelime || atla) p.push({ s: kelime ? yerAdi(kelime) : atla, ozel: true });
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
  /** Hemen önceki kesme işaretli adın hâli: İzmir'e → DAT, Ali'nin → GEN */
  function oncekiAdHali(p, i) {
    if (!/^[ \t]+$/.test(p[i - 1]?.s ?? '') || !p[i - 2]?.ozel) return undefined;
    const ek = kucuk(p[i - 2].s).match(/^\p{L}+['’](\p{L}+)$/u)?.[1];
    return ek && AD_HALI.find(([, r]) => r.test(ek))?.[0];
  }
  /** komsu gibi, ama kesme işaretli adları atlar: eğitimi Ankara'da aldı */
  function sonrakiKelime(p, i) {
    for (let j = i + 1; p[j]; j++) {
      if (p[j].kelime) return j;
      if (p[j].ozel ? !/^\p{L}+['’]\p{L}+$/u.test(p[j].s) : NOKTA.test(p[j].s)) return -1;
    }
    return -1;
  }
  /** "müdür" hem isim hem soru eki: "kararı müdür verdi" ile "gördüğü müdür?" ayrımı ünlü uyumundan */
  const soruMu = (p, i) => SORU.test(p[i].k) && (p[i].k !== 'müdür' || darUnlu(p[komsu(p, i, -1)]?.k ?? 'a') === 'ü');
  const kelimeTuru = (k) => {
    if (!k || dokunma.has(k)) return undefined;
    for (const g of dizin.get(k[0]) ?? []) {
      const a = g.n === 1 ? cozumle(k, g) : [];
      if (!a.length || !sestesUygun(k, g)) continue;
      if (g.tur === 'isim' && ['LI', 'SIZ'].includes(a[0].at(-1))) return 'sıfat'; // başarılı, akılsız
      return g.tur === 'sabit' ? 'zarf' : g.tur;
    }
    if (sozluk.sifatlar.includes(k)) return 'sıfat';
    return FIIL_GORUNUMU.test(k) ? 'fiil' : undefined;
  };

  /** Nesne almayan fiil mi? ("evi yandı" → hânesi, hâneyi değil) */
  const gecissizMi = (k) => (dizin.get(k[0]) ?? []).some((g) => g.n === 1 && g.tur === 'fiil' && !g.yonelme
    && (sozluk.gecissiz.includes(g.kok) || / (ol|olun|bul|düş)$/.test(g.hedef)) && cozumle(k, g).length);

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

  const ZAMIR = new Set(['ben', 'sen', 'o', 'biz', 'siz', 'onlar', 'herkes']);
  const ARADA = new Set(['bu', 'kadar', 'bugün', 'dün', 'yine', 'hep', 'hiç', 'hâlâ', 'hala', 'neden', 'niye', 'ne', 'bana', 'sana', 'bize', 'size']);
  const insanMi = (k) => sozluk.insanlar.some((x) => coz(k, x, oz(x), 'isim').length);

  /** Sıfatın insandan söz ettiği belli mi? (kaba adam, çok kabasın, bana kaba davrandı; kaba kumaş değil) */
  function insanIcin(p, i, j, a) {
    if (a.some((e) => /^([Kk][12]|LIK)/.test(e))) return true;
    let s = komsu(p, j, 1);
    if (p[s]?.k === 'bir') s = komsu(p, s, 1);
    const sk = p[s]?.k;
    if (sk && (insanMi(sk) || /^(davran|konuş)/.test(sk) || /^olma(y[ıi]n|sana|)$/.test(sk))) return true;
    // yüklem: "komşumuz çok kaba", "sen kaba oldun"
    if (sk && !BAGLAC.has(sk) && !SORU.test(sk) && !/^ol(d|u|m|a)/.test(sk)) return false;
    let o = komsu(p, i, -1);
    while (o !== -1 && (PEKISTIREN.has(p[o].k) && p[o].k !== 'o' || ARADA.has(p[o].k))) o = komsu(p, o, -1);
    return o !== -1 && (ZAMIR.has(p[o].k) || insanMi(p[o].k) || kisiAdi(p[o]));
  }
  // "Can" ad, "can" değil: büyük harf şart
  const kisiAdi = (x) => x.s[0] !== kucuk(x.s[0]) && (ADLAR.has(x.k) || UNVAN.has(x.k));

  /** al- fiilinin nesnesi insan mı? (seni evden alırım: ahz etmek tutuklamak gibi durur) */
  function nesneInsan(p, i) {
    for (let x = i - 1; x >= 0; x--) {
      const { kelime, ozel, s, k, hal } = p[x];
      if (ozel) {
        const [ad, ek] = kucuk(s).split(/['’]/);
        if (ek && AD_HALI[4][1].test(ek)) return ADLAR.has(ad);
      } else if (!kelime) {
        if (NOKTA.test(s)) return false;
      } else {
        if (/^(beni|seni|bizi|sizi)$/.test(k)) return true;
        if (sozluk.insanlar.some((y) => coz(k, y, oz(y), 'isim').some((a) => a.at(-1) === 'ACC'))) return true;
        if (BAGLAC.has(k) || hal === 'ACC' || (hal === undefined && /[ıiuü]$/.test(k) && !NESNE_DEGIL.has(k))) return false;
      }
    }
    return false;
  }

  const HAL_EKI = { DAT: /[ae]$/, ABL: /[dt][ae]n$/ };
  const halde = (o, hal) => !!o && (o.hal === undefined ? HAL_EKI[hal].test(o.k) : o.hal === hal);

  function kosulUygun(g, p, i, j, a) {
    const k = g.kosul;
    if (!k) return true;
    const once = komsu(p, i, -1), sonra = komsu(p, j, 1);
    if (k.yalin && a.length) return false;
    if (k.bicim && !new RegExp(k.bicim).test(p[j].k)) return false; // "vardım" evet, "vardı" hayır
    // İstanbul'da oturuyorum → ikāmet; kesme işaretli yer adı hemen önce gelmeli
    if (k.ozelYerde && !(/^[ \t]+$/.test(p[i - 1]?.s ?? '') && p[i - 2]?.ozel && /['’][dt][ae]$/.test(p[i - 2].s))) return false;
    if (k.cumleBasi && once !== -1 && !BAGLAC.has(p[once].k)) return false;
    if (k.cumleSonu && sonra !== -1 && !BAGLAC.has(p[sonra].k)) return false;
    if (k.sonraki && !k.sonraki.includes(kelimeTuru(p[sonra]?.k))) return false;
    if (k.sonrakiDegil?.includes(p[sonra]?.k)) return false;
    if (k.onceki && !k.onceki.some((x) => p[once]?.k.startsWith(x))) return false;
    const adHali = oncekiAdHali(p, i); // İzmir'e vardık
    if (k.oncekiHal && !halde(p[once], k.oncekiHal) && adHali !== k.oncekiHal) return false;
    // ağırlığı taşı-, taşıdığı ağırlık: nesne fiilin yanında, önde ya da arkada
    if (k.yaninda && !k.yaninda.some((x) => p[once]?.k.startsWith(x) || p[sonra]?.k.startsWith(x))) return false;
    // "bitene değil, sürene": karşıtlık kuran değil'e -dir gelmez; "hazır değil, …" yüklemdir
    if (k.yuklem && /^\s*,/.test(p[j + 1]?.s ?? '') && kelimeTuru(p[once]?.k) !== 'sıfat') return false;
    if (k.insan && !insanIcin(p, i, j, a)) return false;
    if (k.oncekiHalDegil && (halde(p[once], k.oncekiHalDegil) || adHali === k.oncekiHalDegil)) return false;
    // "100 puan" → "yüz numara" olmasın
    if (k.sayidanSonraDegil && (/\d\s*$/.test(p[i - 1]?.s ?? '') || SAYI.has(p[once]?.k))) return false;
    if (k.nesnesiz && adHali === 'ACC' && !yonelmeIster(p, i - 2)) return false; // Ali'yi bekle- → Ali'ye intizâr et-
    if (k.nesnesiz && once !== -1 && p[once].hal !== 'DAT') {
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
    p[j].senFiili = senFiili;
    const fiilVar = sonrakiler.some((k) => kelimeTuru(k) === 'fiil');
    const ilkFiil = sonrakiler.find((k) => kelimeTuru(k) === 'fiil');
    const gecissiz = ilkFiil && (/^(var|yok)([dms]|$)/.test(ilkFiil) || gecissizMi(ilkFiil));
    const tamlayanVar = oncekiAdHali(p, i) === 'GEN' || onceki && (onceki.hal === 'GEN' || onceki.yalinIsim || onceki.k === 'kendi'
      || (onceki.hal === undefined && tamlayanGibi(onceki.k) && !senin));
    const tamlananVar = sonrakiler.slice(0, 3).some((k) => TAMLANAN.test(k) && !SORU.test(k) && (ORTAC.test(k) || kelimeTuru(k) !== 'fiil'));
    p[j].tamlananVar = tamlananVar;
    const puan = (a) => {
      let x = 0;
      const kopula = a.some((e) => /^(K\d|H|DIR|KEN)/.test(e));
      if (g.tur === 'sıfat') x += kopula ? 2 : 0; else x -= kopula ? 2 : 0;
      if (benim) x += kopula ? -3 : 0;
      if (a.includes('P2T')) x += senFiili ? 5 : a.at(-1) === 'P2T' ? 0.5 : -1;
      if (a.at(-1) === 'GEN' && !a.some((e) => e[0] === 'P')) x += tamlananVar ? 1 : 0;
      if (g.izafet && a[0] === 'P3') x += 2; // cumhurbaşkanı, dünya savaşı: ek tamlamanın kendisinin
      if (a.at(-1) === 'P3') x += tamlayanVar || !fiilVar || gecissiz ? 1 : -1;
      return x;
    };
    return analizler.reduce((iyi, a) => (puan(a) > puan(iyi) ? a : iyi));
  }

  /** Paşa üslubu: şimdiki zaman → -mekte(dir); isteyip bilenler → geniş zaman. */
  function uslup(ekler, g, soruVar) {
    let e = ekler.map((x) => (['SI', 'MSI', 'MTRAK'].includes(x) ? 'VARI' : x)); // çocuksu → sabîvârî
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

  /** "koşa koşa", "güle güle": yalın -a/-e yalnızca ikilemede fiil sayılır ("yaka", "kaça" değil) */
  const ikileme = (p, i, j) => p[komsu(p, i, -1)]?.k === p[j].k || p[komsu(p, j, 1)]?.k === p[j].k;

  /** al- ve ver- deyimleri, isimlerine göre: önlem → [önlem al, önlem alın] */
  const ayrilanlar = new Map();
  for (const g of girdiler) {
    if (g.n !== 2 || g.tur !== 'fiil' || !/^(al|alın|ver|veril)$/.test(g.son) || AYRILMAZ.has(g.kok)) continue;
    if (!ayrilanlar.has(g.kelimeler[0])) ayrilanlar.set(g.kelimeler[0], []);
    ayrilanlar.get(g.kelimeler[0]).push(g);
  }
  const tekKelime = (kok, tur, hedef) => ({ kok, son: kok, tur, hedef, n: 1 });

  /**
   * İsmi ek almış ya da fiilinden ayrılmış deyim: önlemi hemen aldı → tedbîri derhâl ittihâz etti.
   * Karşılığı bölünemiyorsa (nefes al → teneffüs et) fiil olduğu gibi kalır, "ahz et" olmaz.
   * İsmin eşleşmesini döndürür, fiili p[..].ayrik ile işaretler.
   */
  function ayrikDeyim(p, i) {
    for (const [isim, deyimler] of ayrilanlar) {
      if (!p[i].k.startsWith(isim.slice(0, 2))) continue;
      const cozumler = coz(p[i].k, isim, oz(isim), 'isim');
      if (!cozumler.length) continue;
      const nesne = cozumler.filter((a) => a.at(-1) === 'ACC');
      const yalin = cozumler.filter((a) => !a.length || (a.length === 1 && a[0] === 'PL'));
      if (!nesne.length && !yalin.length) continue;
      for (let j = sonrakiKelime(p, i), ara = 0; j !== -1 && ara < 5; j = sonrakiKelime(p, j), ara++) {
        const { k } = p[j];
        const uyan = deyimler.map((g) => ({ g, a: cozumle(k, g) })).filter((x) => x.a.length);
        // nesne varsa etken (kararı alın: emir), yoksa edilgen (kararlar alındı)
        const edilgenMi = (x) => /^(alın|veril)$/.test(x.g.son);
        const u = uyan.find((x) => edilgenMi(x) === !nesne.length) ?? (nesne.length ? undefined : uyan[0]);
        if (u) {
          if (!ara && !nesne.length && !yalin[0].length) return null; // bitişik: olağan kalıp
          if (esle(p, i)?.g.n > 1) return null;
          for (let x = i + 1; x < j; x++) if (p[x].kelime && esle(p, x)?.j >= j) return null; // sözünü geri aldı
          const { g } = u;
          const [ilk, ...kalan] = g.hedef.split(' ');
          const bolunur = !ilk.includes('-') && ilk !== isim && kalan.length && !/^(et|ol|olun|ettir|ettiril)$/.test(kalan[0]);
          const fiil = tekKelime(g.son, 'fiil', bolunur || ilk === isim ? kalan.join(' ') : g.son);
          p[j].ayrik = { g: fiil, j, a: sec(u.a, fiil, p, j, j) };
          if (!bolunur) return null;
          const ad = tekKelime(isim, 'isim', ilk);
          return { g: ad, j: i, a: sec(nesne.length ? nesne : yalin, ad, p, i, i) };
        }
        if (BAGLAC.has(k) || ULAC.test(k)) break;
        if (nesne.length ? kelimeTuru(k) === 'fiil' : !ARAYA_GIREN.has(k)) break;
      }
    }
    return null;
  }

  /** i. kelimeden başlayan en uzun eşleşme */
  function esle(p, i) {
    const { k, ayrik } = p[i];
    if (ayrik) return ayrik;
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
      const secilebilir = analizler.filter((x) => x.at(-1) !== 'OPT' || ikileme(p, i, j));
      if (!secilebilir.length) continue;
      if (k === 'tatlı' && g.n === 1 && TATLI_FIILI.test(p[komsu(p, i, 1)]?.k)) return null; // yiyecek, "lezzetli" değil
      const a = sec(secilebilir, g, p, i, j);
      if (!kosulUygun(g, p, i, j, a)) continue;
      return { g: g.n === 1 && g.kok === 'al' && g.tur === 'fiil' && nesneInsan(p, i) ? tekKelime('al', 'fiil', 'al') : g, j, a };
    }
    return null;
  }

  const yonelenler = girdiler.filter((g) => g.yonelme);
  const sabitHedef = (k) => girdiler.find((g) => g.tur === 'sabit' && g.kok === k)?.hedef ?? k;
  const yalinIsimler = sozluk.yalinIsimler.map((kok) => ({ kok, son: kok, hedef: kok, tur: 'isim', n: 1 }));

  /** i. kelimenin bağlandığı fiil yönelme mi istiyor? (seni iki saattir bekliyorum) */
  function yonelmeIster(p, i) {
    for (let x = komsu(p, i, 1); x !== -1 && !BAGLAC.has(p[x].k); x = komsu(p, x, 1)) {
      const { k } = p[x];
      if (yonelenler.some((g) => cozumle(k, g).length && (g.kosul?.yaninda ?? ['']).some((n) => (p[i].k ?? '').startsWith(n)))) return true;
      if (!NESNE_DEGIL.has(k) && !/[dt][ıiuü]r$/.test(k) && kelimeTuru(k) === 'fiil') return false;
    }
    return false;
  }

  /** Karşılığı olmayan kelimede yalnızca hâl ve hitap düzeltilir: telefonunu → telefonunuzu, trafiği bekle- → trafiğe */
  function cevrilmeyen(p, i, siz) {
    const { k } = p[i];
    if (YONELMELI[k] && yonelmeIster(p, i)) { p[i].hal = 'DAT'; return YONELMELI[k]; }
    if (siz && SEN_SIZ[k]) return SEN_SIZ[k];
    const g = dokunma.has(k) ? undefined : yalinIsimler.find((x) => cozumle(k, x).length);
    if (g) {
      const a = cekimle(sec(cozumle(k, g), g, p, i, i), g, p, i, i, siz);
      p[i].hal = halBul(a);
      return uret(g.kok, oz(g.kok), 'isim', a);
    }
    if (BILINMEYEN_NESNE.test(k) && !NESNE_DEGIL.has(k) && yonelmeIster(p, i)) {
      p[i].hal = 'DAT';
      return k.slice(0, -1) + ('ıu'.includes(k.at(-1)) ? 'a' : 'e');
    }
    const mevsim = k === 'yaz' && /^(geçen|bu|gelecek|her|önümüzdeki|o)$/.test(p[komsu(p, i, -1)]?.k);
    const emir = siz && !mevsim && fiilYeri(p, i) && EMIR.find((x) => k === x || k === uret(x, {}, 'fiil', ['NEG', 'E2T']));
    if (emir) return uret(emir, {}, 'fiil', k === emir ? ['E2C'] : ['NEG', 'E2C']);
    if (siz && (SEN_FIILI.test(k) || (SEN_GECMIS.test(k) && !GECMIS_DEGIL.has(k) && fiilYeri(p, i)))) return sonDar(k);
    return null;
  }
  const fiilYeri = (p, i) => { const s = p[komsu(p, i, 1)]; return !s || SORU.test(s.k) || BAGLAC.has(s.k); };
  const halBul = (ekler) => ekler.findLast((x) => ['ACC', 'DAT', 'LOC', 'ABL', 'GEN', 'INS'].includes(x)) ?? null;

  /** Cümlenin gereğine göre eklerde hâl ve hitap değişikliği */
  function cekimle(ekler, g, p, i, j, siz) {
    let e = ekler;
    if (e.at(-1) === 'ACC' && yonelmeIster(p, j)) e = [...e.slice(0, -1), 'DAT'];
    if (siz) {
      // "adamın": senin adamın mı, tamlayan mı belli değilse dokunma
      const belirsiz = g.tur !== 'fiil' && e.at(-1) === 'P2T' && !p[j].senFiili && p[j].tamlananVar && cozumle(p[j].k, g).some((a) => a.at(-1) === 'GEN');
      if (!belirsiz) e = e.map((x) => SIZLI[x] ?? x);
    }
    return e;
  }

  /** Paşa metnin bir yerinde "zât-ı âlîniz" diyorsa her yerinde siz der. */
  function cevir(metin) {
    const ilk = gecis(metin, false);
    return ilk.hitap ? gecis(metin, true).cikti : ilk.cikti;
  }

  function gecis(metin, siz) {
    const p = parcala(metin);
    let hitap = false;
    let cikti = '';
    let degisti = null; // hemen önceki kelime değiştiyse: { son, ince }
    for (let i = 0; i < p.length; i++) {
      if (!p[i].kelime) {
        // Ali'yi bekliyorum → Ali'ye
        const ozelNesne = p[i].ozel && /['’]\p{L}*[ıiuü]$/u.test(p[i].s) && yonelmeIster(p, i);
        cikti += ozelNesne ? p[i].s.slice(0, -1) + ('ıu'.includes(p[i].s.at(-1)) ? 'a' : 'e') : p[i].s;
        if (p[i].ozel || !/^[ \t]+$/.test(p[i].s)) degisti = null;
        continue;
      }
      if (siz && /^m[ıiuü](s[ıiuü]n|yd[ıiuü]n|ym[ıiuü]şs[ıiuü]n)$/.test(p[i].k)) {
        p[i].k = sonDar(p[i].k);
        if (!degisti) { cikti += harfDuzeni(p[i].s, p[i].k); continue; }
      }
      // mı/mi ve da/de değişen kelimenin yeni ünlüsüne uyar
      if (degisti && (soruMu(p, i) || /^d[ae]$/.test(p[i].k))) {
        const u = darUnlu(degisti.son, degisti.ince);
        const yeni = p[i].k.replace(/[ıiuü]/g, u).replace(/[ae]/g, 'ıu'.includes(u) ? 'a' : 'e');
        cikti += harfDuzeni(p[i].s, yeni);
        degisti = SORU.test(p[i].k) ? { son: yeni } : null;
        continue;
      }
      const e = ayrikDeyim(p, i) ?? esle(p, i);
      if (!e) {
        const yeni = cevrilmeyen(p, i, siz);
        cikti += yeni === null || yeni === p[i].k ? p[i].s : harfDuzeni(p[i].s, yeni);
        degisti = yeni === null || yeni === p[i].k ? null : { son: yeni };
        continue;
      }

      const { g, j } = e;
      let ekler = e.a;
      const sonraki = komsu(p, j, 1);
      const soru = sonraki !== -1 && soruMu(p, sonraki) ? p[sonraki].k : '';
      // "bakış açısı" → nokta-i nazar: tamlamanın kendi iyelik eki düşer, "onun bakış açısı"nda kalır
      if (g.izafet && ekler[0] === 'P3') {
        const o = p[komsu(p, i, -1)];
        if (!(o && (o.hal === 'GEN' || (o.hal === undefined && tamlayanGibi(o.k)))) && oncekiAdHali(p, i) !== 'GEN') ekler = ekler.slice(1);
      }
      ekler = cekimle(ekler, g, p, i, j, siz);
      p[j].hal = halBul(ekler);
      p[j].yalinIsim = g.tur === 'isim' && ekler.length === 0;

      let sonuc = (siz && g.siz) || g.hedef;
      if (HITAP_IZI.test(g.hedef.replace(/bendeniz/g, ''))) hitap = true;
      if (g.tur !== 'sabit') {
        const ikinci = ekler.some((x) => IKINCI_SAHIS.has(x)) || /^m[ıiuü]s/.test(soru);
        const { on, son } = hedefBol(g.hitap && ikinci ? g.hitap : sonuc);
        ekler = uslup(ekler, g, !!soru);
        if (g.tur === 'sıfat' && !ekler.length && bildirmeEki(p, i, j)) ekler = ['DIR'];
        sonuc = on + uret(son, oz(son), g.tur, ekler);
        degisti = { son: sonuc, ince: !ekler.length && oz(son).ince };
      } else {
        if (YONELMELI[g.kok] && yonelmeIster(p, j)) { sonuc = sabitHedef(YONELMELI[g.kok]); p[j].hal = 'DAT'; }
        const { son } = hedefBol(sonuc);
        degisti = { son, ince: oz(son).ince };
      }
      cikti += harfDuzeni(p.slice(i, j + 1).map((x) => x.s).join(''), sonuc);
      i = j;
    }
    return { cikti, hitap };
  }

  return { cevir };
}

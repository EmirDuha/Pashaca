import { motorOlustur } from './engine.js';
import { drawCard } from './card.js';

const ORNEKLER = [
  'Hastayım, bugün işe gidemeyeceğim.',
  'Uykum var ama daha ödevim bitmedi.',
  'Bana neden yalan söyledin?',
  'Neden mesajlarıma cevap vermiyorsun?',
  'Patronum yine izin vermedi.',
  'Param yok, biraz bekler misin?',
];
const $ = (id) => document.getElementById(id);
const girdi = $('input'), cikti = $('output'), durum = $('status');
const dugmeler = [$('copy'), $('card'), $('share')];
let motor = null;
let durumSaati;

function bildir(metin, kalici) {
  clearTimeout(durumSaati);
  durum.textContent = metin;
  if (metin && !kalici) durumSaati = setTimeout(() => { durum.textContent = ''; }, 4000);
}

function yenile() {
  girdi.style.height = 'auto';
  girdi.style.height = `${girdi.scrollHeight}px`;
  $('clear').hidden = !girdi.value;
  const metin = girdi.value.trim();
  cikti.textContent = motor && metin ? motor.cevir(metin) : '';
  for (const d of dugmeler) d.disabled = !cikti.textContent;
}

function yaz(metin) {
  girdi.value = metin.slice(0, girdi.maxLength);
  yenile();
}

async function panoya(metin) {
  try {
    await navigator.clipboard.writeText(metin);
    return true;
  } catch {
    // Pano izni yoksa (uygulama içi tarayıcılar) eski yöntem
    const t = document.createElement('textarea');
    t.value = metin;
    t.style.cssText = 'position:fixed;opacity:0';
    document.body.append(t);
    t.select();
    const oldu = document.execCommand('copy');
    t.remove();
    return oldu;
  }
}

// Cümle # kısmında taşınır; bu kısım hiçbir sunucuya gönderilmez.
const paylasimLinki = () => {
  const u = new URL(location.href);
  u.search = '';
  u.hash = new URLSearchParams({ c: girdi.value.trim() }).toString();
  return u.href;
};
const linktekiCumle = () => new URLSearchParams(location.hash.slice(1)).get('c');

$('copy').addEventListener('click', async () => {
  bildir(await panoya(cikti.textContent) ? 'Kopyalandı.' : 'Kopyalanamadı. Metni seçip elle kopyalayabilirsin.');
});

$('share').addEventListener('click', async () => {
  const url = paylasimLinki();
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Paşaca', text: cikti.textContent, url });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  if (await panoya(url)) bildir('Link kopyalandı.');
  else bildir(`Link kopyalanamadı, buradan alabilirsin: ${url}`, true);
});

$('card').addEventListener('click', async () => {
  const d = $('card');
  d.disabled = true;
  const boyut = secili('card-size');
  const turkceli = secili('card-source') === 'var';
  bildir('Kart hazırlanıyor…', true);
  try {
    const blob = await drawCard(girdi.value.trim(), cikti.textContent, { muhurlu: !$('seal').hidden, turkceli, boyut });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pasaca-${boyut}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    bildir('Kart indirildi.');
  } catch {
    bildir('Kart hazırlanamadı. Bir daha dene.');
  }
  d.disabled = !cikti.textContent;
});

// Mühür tercihi hatırlanır; depolama kapalıysa yalnızca bu ziyarette geçerli olur.
function muhurGoster(goster) {
  $('seal').hidden = !goster;
  $('seal-toggle').textContent = goster ? 'Mührü kaldır' : 'Mührü geri koy';
}
$('seal-toggle').addEventListener('click', () => {
  const goster = $('seal').hidden;
  muhurGoster(goster);
  try { localStorage.setItem('muhur', goster ? 'var' : 'yok'); } catch { /* depolama kapalı */ }
});
try { muhurGoster(localStorage.getItem('muhur') !== 'yok'); } catch { /* depolama kapalı */ }

// Kart seçimleri de hatırlanır: boyut ve Türkçe cümlenin yazılıp yazılmayacağı.
const secili = (ad) => document.querySelector(`input[name="${ad}"]:checked`).value;
for (const [ad, anahtar] of [['card-size', 'kart'], ['card-source', 'kart-turkce']]) {
  const secenekler = [...document.querySelectorAll(`input[name="${ad}"]`)];
  for (const s of secenekler) {
    s.addEventListener('change', () => { try { localStorage.setItem(anahtar, s.value); } catch { /* depolama kapalı */ } });
  }
  try {
    const kayitli = secenekler.find((s) => s.value === localStorage.getItem(anahtar));
    if (kayitli) kayitli.checked = true;
  } catch { /* depolama kapalı */ }
}

$('clear').addEventListener('click', () => { yaz(''); girdi.focus(); });
girdi.addEventListener('input', yenile);
addEventListener('resize', yenile);
addEventListener('hashchange', () => { const c = linktekiCumle(); if (c) yaz(c); });

for (const o of ORNEKLER) {
  const li = document.createElement('li');
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = o;
  b.addEventListener('click', () => {
    yaz(o);
    document.querySelector('.desk').scrollIntoView({ block: 'nearest' });
  });
  li.append(b);
  $('examples').append(li);
}

const gelen = linktekiCumle();
if (gelen) yaz(gelen);

try {
  const yanit = await fetch(new URL('../data/dictionary.json', import.meta.url));
  if (!yanit.ok) throw new Error(yanit.status);
  motor = motorOlustur(await yanit.json());
  yenile();
} catch {
  bildir('Sözlük yüklenemedi. Bağlantını kontrol edip sayfayı yenile.', true);
}

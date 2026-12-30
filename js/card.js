// Çeviriyi paylaşmalık PNG karta çizer. 1080 px genişlik; uzun metinde kart aşağı uzar.
const G = 1080;
const EVRAK = '"Old Standard TT", Georgia, serif';
const ARAYUZ = '"Alegreya Sans", "Segoe UI", sans-serif';
const RENK = { cuha: '#1d3b34', kagit: '#f1e8d2', kagitKoyu: '#e2d3b0', murekkep: '#2a2019', soluk: '#6a5a48', surh: '#962a1f', altin: '#a98338' };

function satirlar(c, metin, en) {
  const sonuc = [];
  for (const paragraf of metin.split('\n')) {
    let satir = '';
    for (let kelime of paragraf.split(/\s+/).filter(Boolean)) {
      const aday = satir ? `${satir} ${kelime}` : kelime;
      if (c.measureText(aday).width <= en) { satir = aday; continue; }
      if (satir) sonuc.push(satir);
      // tek başına satıra sığmayan kelime (link vb.) bölünür
      while (c.measureText(kelime).width > en) {
        const harfler = [...kelime];
        let n = harfler.length;
        while (n > 1 && c.measureText(harfler.slice(0, n).join('')).width > en) n--;
        sonuc.push(harfler.slice(0, n).join(''));
        kelime = harfler.slice(n).join('');
      }
      satir = kelime;
    }
    sonuc.push(satir);
  }
  return sonuc;
}

function muhurBas(c, x, y) {
  c.save();
  c.translate(x, y);
  c.rotate(-0.16);
  c.fillStyle = RENK.surh;
  c.beginPath(); c.ellipse(0, 0, 70, 86, 0, 0, 7); c.fill();
  c.strokeStyle = RENK.kagit; c.lineWidth = 2.5;
  c.beginPath(); c.ellipse(0, 0, 61, 77, 0, 0, 7); c.stroke();
  c.fillStyle = RENK.kagit;
  c.font = `700 34px ${EVRAK}`;
  c.textAlign = 'center';
  c.fillText('Paşaca', 0, 11);
  c.restore();
}

export async function drawCard(asil, pasaca, muhurlu = true) {
  // Yazı tipi inmezse Georgia ile devam et, kartı bekletme
  await Promise.race([
    Promise.allSettled([
      document.fonts.load(`400 60px ${EVRAK}`, pasaca),
      document.fonts.load(`700 60px ${EVRAK}`, 'Paşaca'),
      document.fonts.load(`400 34px ${ARAYUZ}`, asil),
    ]),
    new Promise((r) => setTimeout(r, 3000)),
  ]);

  const tuval = document.createElement('canvas');
  const c = tuval.getContext('2d');
  const kenar = 136, en = G - 2 * kenar;

  let boy = 92, ana;
  for (; ; boy -= 4) {
    c.font = `400 ${boy}px ${EVRAK}`;
    ana = satirlar(c, pasaca, en);
    if (ana.length * boy * 1.35 <= 540 || boy <= 44) break;
  }
  const anaBoy = ana.length * boy * 1.35;
  c.font = `400 34px ${ARAYUZ}`;
  const altEn = muhurlu ? en - 170 : en; // mühre yer
  const alt = satirlar(c, asil, altEn);
  const altBoy = Math.max(alt.length * 46, muhurlu ? 170 : 0);
  const Y = Math.round(Math.max(1080, 130 + anaBoy + 90 + altBoy + 130));

  tuval.width = G;
  tuval.height = Y;
  c.fillStyle = RENK.cuha;
  c.fillRect(0, 0, G, Y);

  c.save();
  c.shadowColor = '#0008'; c.shadowBlur = 40; c.shadowOffsetY = 14;
  c.fillStyle = RENK.kagit;
  c.fillRect(48, 48, G - 96, Y - 96);
  c.restore();
  const isik = c.createRadialGradient(G / 2, Y / 2, G * 0.35, G / 2, Y / 2, Math.max(G, Y) * 0.75);
  isik.addColorStop(0, RENK.kagit);
  isik.addColorStop(1, RENK.kagitKoyu);
  c.fillStyle = isik;
  c.fillRect(48, 48, G - 96, Y - 96);
  c.strokeStyle = RENK.surh; c.lineWidth = 5;
  c.strokeRect(74, 74, G - 148, Y - 148);
  c.strokeStyle = RENK.altin; c.lineWidth = 2;
  c.strokeRect(86, 86, G - 172, Y - 172);

  c.textBaseline = 'alphabetic';
  const altUst = Y - 130 - altBoy;
  c.fillStyle = RENK.murekkep;
  c.font = `400 ${boy}px ${EVRAK}`;
  const anaUst = 130 + Math.max(0, (altUst - 60 - 130 - anaBoy) / 2);
  ana.forEach((s, i) => c.fillText(s, kenar, anaUst + boy * (1 + i * 1.35)));

  c.fillStyle = RENK.soluk;
  c.font = `400 34px ${ARAYUZ}`;
  alt.forEach((s, i) => c.fillText(s, kenar, Y - 130 - (alt.length - 1 - i) * 46));

  if (muhurlu) muhurBas(c, G - kenar - 62, Y - 130 - 78);

  return new Promise((tamam, hata) => tuval.toBlob((b) => (b ? tamam(b) : hata(new Error('PNG üretilemedi'))), 'image/png'));
}

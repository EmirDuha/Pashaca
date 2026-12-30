import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { motorOlustur } from '../js/engine.js';
import { uret, coz } from '../js/suffixes.js';

const sozluk = JSON.parse(fs.readFileSync(new URL('../data/dictionary.json', import.meta.url), 'utf8'));
const { cevir } = motorOlustur(sozluk);
const dene = (ad, ornekler) => test(ad, () => {
  for (const [girdi, beklenen] of ornekler) assert.equal(cevir(girdi), beklenen);
});

dene('istenen örnekler', [
  ['eve', 'hâneye'],
  ['evine', 'hânesine'],
  ['Arkadaşım mesajıma cevap vermedi', 'Refîkim nâmeme cevap vermedi'],
  ['Çok yorgunum, eve gitmek istiyorum', 'Gayet bîtâbım, hâneye azîmet etmek isterim'],
  ['Geç kaldığım için özür dilerim', 'Teehhür ettiğim içün affınızı istirham ederim'],
]);
dene('kalıp tek kelimeden, uzun kök kısadan önce gelir', [
  ['Yemek yedim', 'Taâm ettim'],
  ['Sorunu gördüm', "Mes'eleyi müşâhede ettim"],
  ['Yemekten sonra', 'Taâmdan sonra'],
]);
dene('ünlü uyumu, kaynaştırma, yumuşama, benzeşme', [
  ['Mutlu musun?', 'Bahtiyâr mısın?'],
  ['Ev de okul da uzak', 'Hâne de mekteb de uzak'],
  ['on kişiye', 'on şahsa'],
  ['çocuğun annesi', 'sabînin vâlidesi'],
  ['duygum', 'hissim'],
  ['gerçeği', 'hakîkati'],
  ['sınıfta', 'dershânede'],
  ['Gelemiyorum', 'Vâsıl olamamaktayım'],
]);
dene('bağlama göre iyelik / belirtme', [
  ['Evi temizledim', 'Hâneyi tathîr ettim'],
  ['Annemin evi güzel', 'Vâlidemin hânesi latîftir'],
  ['Ödevini yap', 'Vazîfeni icrâ et'],
  ['Evin kapısı', 'Hânenin kapısı'],
  ['Annenin evine mi gittin?', 'Vâlidenin hânesine mi azîmet ettin?'],
]);
dene('çok anlamlı kelimeler emin olunmadıkça değişmez', [
  ['Yüz tane gül', 'Yüz tane gül'],
  ['gülün', 'gülün'],
  ['Yazın', 'Yazın'],
  ['Kızım', 'Kızım'],
  ['Çok güldüm', 'Ziyâdesiyle handân oldum'],
  ['Mektup yazdım', 'Mektûb tahrîr ettim'],
]);
dene('bildirme eki yalnızca cümle sonunda', [
  ['Hava çok soğuk.', 'Hava gayet bâriddir.'],
  ['Bu çok saçma bir soru', 'Bu gayet abes bir suâl'],
  ['Rapor hazır değil', 'Lâyiha âmâde değildir'],
  ['Çok güzel!', 'Gayet latîf!'],
]);
dene('tamlamalar listeden', [
  ['bakış açısı', 'nokta-i nazar'],
  ['onun bakış açısı', 'onun nokta-i nazarı'],
  ['bakış açım', 'nokta-i nazarım'],
]);
dene('kısa kökler başka kelimeleri bozmaz', [
  ['Yakın', 'Yakın'],
  ['Yanımda dur', 'Yanımda dur'],
  ['Adana', 'Adana'],
  ['koyun', 'koyun'],
  ['Bin lira', 'Bin lira'],
  ['Kaç kişi', 'Kaç şahıs'],
  ['Hırsız kaçtı', 'Sârik firâr etti'],
  ['Kazandık!', 'Muzaffer olduk!'],
  ['Parayı kazandık', 'Akçeyi kesb ettik'],
]);
dene('konuşma dili yazımları', [
  ['okuyum', 'kırâat edeyim'],
  ['Gelcem', 'Vâsıl olacağım'],
  ['gitcez', 'azîmet edeceğiz'],
  ['yapıyom', 'icrâ etmekteyim'],
  ['napcam', 'ne eyleyeceğim'],
  ['söylicektim', 'beyân edecektim'],
  ['Bu kitabı söyliyim mi', 'İşbu kitâbı beyân edeyim mi'],
  ['Hocam', 'Üstâdım'],
  ['Suyum sıcak, ocak soğuk', 'Suyum sıcak, ocak bâriddir'],
  ['fincan heyecan kucak', 'fincan heyecan kucak'],
]);
dene('puan: sayıdan sonra değişmez', [
  ['Sınav puanım düşük', 'İmtihan numaram düşük'],
  ['Tam puan aldım', "Aliyyü'l-a'lâ aldım"],
  ['100 puan, yüz puan, %50 puanı', '100 puan, yüz puan, %50 puanı'],
  ['On beş puanla geçtim', 'On beş puanla geçtim'],
]);
dene('büyük harf, noktalama, İ/ı', [
  ['EVE GİTTİM!', 'HÂNEYE AZÎMET ETTİM!'],
  ['İzin verdi.', 'Müsaade buyurdu.'],
  ['ISPARTA İzmir ışık IŞIK', 'ISPARTA İzmir ışık IŞIK'],
  ["Ev'de, @ev #ev https://ev.com/ev a@ev.com 😀\n  eve…", "Ev'de, @ev #ev https://ev.com/ev a@ev.com 😀\n  hâneye…"],
  ['', ''],
]);
test('ek motoru: üretim ve çözümleme birbirini tutar', () => {
  assert.equal(uret('git', { yumusak: true }, 'fiil', ['FUT', 'K1T']), 'gideceğim');
  assert.equal(uret('vakit', { dusme: true }, 'isim', ['P1T', 'LOC']), 'vaktimde');
  assert.equal(uret('hâl', { ince: true }, 'isim', ['ACC']), 'hâli');
  assert.equal(uret('ye', { daral: true }, 'fiil', ['FUT']), 'yiyecek');
  assert.ok(coz('geldiğimden', 'gel', { genis: 'Ir' }, 'fiil').length);
  assert.equal(coz('gelişti', 'gel', { genis: 'Ir' }, 'fiil').length, 0);
});
test('sözlük tutarlı', () => {
  const turler = new Set(['isim', 'sıfat', 'fiil', 'sabit']);
  for (const g of [...sozluk.kaliplar, ...sozluk.tamlamalar, ...sozluk.kelimeler]) {
    assert.ok(g.kok && g.hedef && turler.has(g.tur), JSON.stringify(g));
    assert.equal(g.kok, g.kok.toLocaleLowerCase('tr'));
  }
});

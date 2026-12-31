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
  ['fincan heyecan kucak', 'fincan heyecân kucak'],
]);
dene('puan: sayıdan sonra değişmez', [
  ['Sınav puanım düşük', 'İmtihan numaram düşük'],
  ['Tam puan aldım', "Aliyyü'l-a'lâ ahz ettim"],
  ['100 puan, yüz puan, %50 puanı', '100 puan, yüz puan, %50 puanı'],
  ['On beş puanla geçtim', 'On beş puanla geçtim'],
]);
dene('büyük harf, noktalama, İ/ı', [
  ['EVE GİTTİM!', 'HÂNEYE AZÎMET ETTİM!'],
  ['İzin verdi.', 'Müsaade buyurdu.'],
  ['ISPARTA İzmir ışık IŞIK', 'ISPARTA İzmir ziyâ ZİYÂ'],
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
dene('genişletilen sözlük', [
  ["İstanbul'da deprem oldu", "Dersaâdet'te zelzele oldu"],
  ["Ankara'da kaldık", "Ankara'da kaldık"],
  ["Avrupa'nın müzesi", "Frengistan'ın müzehânesi"],
  ['Cumhurbaşkanı konuştu', 'Reîs-i cumhûr mükâleme etti'],
  ['Kamuoyunu bilgilendirdik', 'Efkâr-ı umûmiyeyi bilgilendirdik'],
  ['Borcum var, kağıda yazdım', 'Deynim vardır, kâğıda tahrîr ettim'],
  ['Senden hoşlanıyorum', 'Zât-ı âlînizden hazz etmekteyim'],
  ['Bulunduğum yer güzel', 'Bulunduğum yer latîftir'],
  ['Bana zorla yemek yedirdiler', 'Bendenize cebren taâm it\'âm ettiler'],
]);
dene('bağlama göre fiil ve sıfat', [
  ['Evi yandı', 'Hânesi muhterik oldu'],
  ['Evi yaktı', 'Hâneyi ihrâk etti'],
  ['Bu şarkıya bayıldım', 'Bu şarkıya meftûn oldum'],
  ['Sıcaktan bayıldım', 'Sıcaktan bayıldım'],
  ['Şu metni çevir', 'Şu metni tercüme et'],
  ['Kolu çevir', 'Kolu çevir'],
  ['Kaba kağıt', 'Kaba kâğıd'],
  ['Kaba kumaş', 'Kaba kumaş'],
  ['Bu kumaş çok kaba', 'Bu kumaş gayet kaba'],
  ['Komşumuz çok kaba', 'Komşumuz gayet nâdândır'],
  ['Kaba bir adam', 'Nâdân bir zât'],
  ['Çok kabasın', 'Gayet nâdânsın'],
  ['Bana kaba davrandı', 'Bendenize nâdân muâmele etti'],
  ['Evden çıktım', 'Hâneden hurûc ettim'],
  ['Eve doğru yürüdüm', 'Hâneye doğru yürüdüm'],
  ['Resmi kurumlar kapalı', 'Resmî müesseseler mesdûddur'],
  ['Resmi çizdim', 'Tasvîri resm ettim'],
  ['Almanca öğreniyorum', 'Almanca taallüm etmekteyim'],
]);
dene('uzun metinden çıkanlar', [
  ['Dün akşam işten çıktım', 'Dün akşam vazîfeden hurûc ettim'],
  ['Dün geldim', 'Dünkü gün vâsıl oldum'],
  ['Neyse ki sınav kolaydı', 'Bereket versin ki imtihan âsândı'],
  ['Sinirim bozuldu', 'Asabım bozuldu'],
  ['Bize gelsene', 'Bize teşrîf buyursana'],
  ['Kasiyer bana kaba davrandı', 'Veznedâr bendenize nâdân muâmele etti'],
]);
dene('fiil ekleri', [
  ['Yemek yedikten sonra konuşuruz', 'Taâm ettikten sonra mükâleme ederiz'],
  ['Gelseydim görürdüm', 'Vâsıl olsaydım müşâhede ederdim'],
  ['gelmeyebilir', 'vâsıl olmayabilir'],
  ['yaptıklarımı', 'icrâ ettiklerimi'],
  ['yapacaklarını', 'icrâ edeceklerini'],
  ['gelesin', 'teşrîf buyurasın'],
  ['yapıverdi', 'icrâ ediverdi'],
  ['yapmaksızın', 'icrâ etmeksizin'],
  ['yapıncaya', 'icrâ edinceye'],
  ['ölürcesine', 'vefât edercesine'],
  ['öpesim', 'takbîl edesim'],
  ['okuyucular', 'kırâat ediciler'],
  ['anlamazlıktan', 'fehm etmezlikten'],
  ['gitmektense', 'azîmet etmektense'],
  ['gelmişsindir', 'teşrîf buyurmuşsundur'],
  ['Koşa koşa geldim', 'Seğirte seğirte vâsıl oldum'],
]);
dene('edilgen ve ettirgen', [
  ['yaptırdım', 'icrâ ettirdim'],
  ['yaptırıldı', 'icrâ ettirildi'],
  ['silindi', 'imhâ olundu'],
  ['beklettiler', 'intizâr ettirdiler'],
  ['uyandırdı', 'bîdâr etti'],
  ['kolaylaştırıldı', 'âsânlaştırıldı'],
]);
dene('isim ekleri', [
  ['öğretmenlik', 'muallimlik'],
  ['anneciğim', 'vâlideciğim'],
  ['adamcağız', 'zâtçağız'],
  ['annemgil', 'vâlidemgil'],
  ['evsizlik', 'bî-mekânlık'],
  ['delicesine', 'mecnûncasına'],
  ['çocuksu', 'sabîvârî'],
  ['evlerimizdekilerden', 'hânelerimizdekilerden'],
  ['Evde miydiniz?', 'Hânede miydiniz?'],
]);
dene('eke benzeyip ek olmayanlar', [
  ['yaka kaça yapıştı yakıştı', 'yaka kaça yapıştı yakıştı'],
  ['Artık yetti', 'Artık yetti'],
  ['kurulu sunucu yazıcı kuruş', 'kurulu sunucu yazıcı kuruş'],
]);
dene('uzun metinlerde bozuk çıkanlar', [
  ['Dedemin küçük bir evi vardı', 'Büyük pederimin sagîr bir hânesi vardı'],
  ['Şirketin satıldığını açıkladılar', 'Kumpanyanın fürûht olunduğunu îzâh ettiler'],
  ['Ürünün değiştirilmesini istedim', 'Ürünün tebdîl olunmasını istedim'],
  ['Domatesleri küçük parçalara kesin', "Domatesleri sagîr parçalara kat' edin"],
  ['Kesin bilgi', "Kat'î ma'lûmât"],
  ['Yeni işin nasıl gidiyor?', 'Yeni işin ne hâldedir?'],
  ['Oyuncular çok başarılı', 'Oyuncular gayet muvaffakiyetli'],
  ['Pizza söyleyelim mi?', 'Pizza sipâriş edelim mi?'],
  ['getirdiğimiz yiyecekleri pişirdik', "celb ettiğimiz erzâkı tabh ettik"],
  ['Seni ne kadar sevdiğimi bil', 'Zât-ı âlînizi ne derece sevdiğimi bilin'],
]);
dene('beklemek yönelme ister', [
  ['Seni bir saattir bekliyorum', 'Zât-ı âlînize bir saattir intizâr etmekteyim'],
  ['Beni bekle', 'Bendenize intizâr et'],
  ['Onu bekledik', 'Ona intizâr ettik'],
  ['Otobüsü yarım saat bekledim', 'Otobüse yarım saat intizâr ettim'],
  ['Doktoru bekliyoruz', 'Tabîbe intizâr etmekteyiz'],
  ["Ali'yi bekliyorum", "Ali'ye intizâr etmekteyim"],
  ['Annesi bekliyor', 'Vâlidesi intizâr etmektedir'],
  ['Beni iki saat beklettiler', 'Bendenizi iki saat intizâr ettirdiler'],
  ['Seni görünce bekledim', 'Zât-ı âlînizi müşâhede edince intizâr ettim'],
]);
dene('metin boyunca tek hitap', [
  ['Seni özledim. Neden gelmedin?', 'Zât-ı âlînize müştâkım. Ne sebeble teşrîf buyurmadınız?'],
  ['Telefonunu aç, seni arıyorum', 'Telefonunuzu açın, zât-ı âlînizi arıyorum'],
  ['Sana söyledim, neden dinlemiyorsun?', 'Zât-ı âlînize beyân ettim, ne sebeble istimâ etmemektesiniz?'],
  ['Seni özledim, patronun geldi mi?', 'Zât-ı âlînize müştâkım, velînîmetiniz vâsıl oldu mu?'],
  ['Sana adamın arabasını gösterdim', 'Zât-ı âlînize zâtın arabasını irâe ettim'],
  ['Beni arama, seni sevmiyorum. Uzak dur.', 'Bendenizi aramayın, zât-ı âlînizi sevmem. Uzak durun.'],
  ['Bana neden yalan söyledin?', "Bendenize ne sebeble hilâf-ı hakîkat beyân ettin?"],
  ['Ödevini yap', 'Vazîfeni icrâ et'],
]);
dene('edebî metinden çıkanlar', [
  ['Biten şeylere değil, anlara tutunur', 'Hitâm bulan şeylere değil, anlara tutunur'],
  ['Rapor hazır değil, bekle', 'Lâyiha âmâde değildir, intizâr et'],
  ['Neyin kurmaca olduğunu ayırt etmek', 'Neyin kurmaca olduğunu tefrîk etmek'],
  ['Taşıyamadığı ağırlığı taşır', 'Hâmil olamadığı sıklete hâmil olur'],
  ['Çantayı taşıdım', 'Çantayı nakl ettim'],
  ['Yeniden karşımıza çıkar', 'Tekrâr karşımıza çıkar'],
  ['Sürekli yeniden yazılan', 'Mütemâdiyen yeni baştan tahrîr olunan'],
  ['Ne kadar çok şey', 'Ne kadar çok şey'],
]);
dene('al- ve ver- deyimleri', [
  ['Ev alev aldı', 'Hâne iştiâl etti'],
  ['İntikam alacağım', 'Ahz-ı sâr edeceğim'],
  ['Önlem alındı', 'Tedbîr ittihâz olundu'],
  ['Karar verildi', 'Karâr verildi'],
  ['Dikkate almadı', 'Nazar-ı dikkate almadı'],
  ['Bu işe son verdik', 'Bu işe nihâyet verdik'],
  ['İşten çıkardılar', 'Vazîfeden azl ettiler'],
  ['Bana bir kalem verdi', "Bendenize bir kalem i'tâ etti"],
  ['Maaşımı aldım', 'Maaşımı ahz ettim'],
]);
dene('bağlama bakan fiiller', [
  ['Sorularınızı sorabilirsiniz', 'Suâllerinizi sorabilirsiniz'],
  ['Bana soru soruldu', 'Bendenize suâl soruldu'],
  ['Sorunuzu sorun', 'Suâlinizi sorun'],
  ['Köyümü özledim', 'Karyeme iştiyâk duydum'],
  ["İstanbul'da oturuyorum", "Dersaâdet'te ikāmet etmekteyim"],
  ['Koltuğa oturdu', 'Koltuğa oturdu'],
  ['Eve vardım', 'Hâneye muvâsalat ettim'],
  ['Orada araba vardı', 'O mahalde araba vardı'],
  ['Anahtarımı arıyorum', 'Miftâhımı taharrî etmekteyim'],
  ['Annemi aradım', 'Vâlidemi aradım'],
  ['Köprüden geçtim', 'Köprüden mürûr ettim'],
  ['Dersi geçtim', 'Dersi geçtim'],
]);
dene('ayrılan al- ve ver- deyimleri', [
  ['Önlemi hemen aldı', 'Tedbîri derhâl ittihâz etti'],
  ['Önlemler alındı', 'Tedbîrler ittihâz olundu'],
  ['Kararı müdür verdi', 'Karârı müdîr verdi'],
  ["Eğitimi Ankara'da aldı", "Tahsîli Ankara'da gördü"],
  ['Duşumu sabah aldım', 'Duşumu sabah aldım'],
  ['Sözünü geri aldı', 'Sözünü geri aldı'],
  ['Son kitabı bana verdi', 'Son kitâbı bendenize i\'tâ etti'],
  ['Meyveyi bana ver', 'Meyveyi bendenize i\'tâ et'],
  ['Kitabı müdür verdi', 'Kitâbı müdîr i\'tâ etti'],
]);
dene('özel adlar ve insan nesne', [
  ["İzmir'e vardık", "İzmir'e muvâsalat ettik"],
  ["Ali'nin bakış açısı", "Ali'nin nokta-i nazarı"],
  ['Ahmet çok kaba', 'Ahmet gayet nâdândır'],
  ['Kumaş çok kaba', 'Kumaş gayet kaba'],
  ['Seni evden alırım', 'Zât-ı âlînizi hâneden alırım'],
  ["Ahmet'i okuldan aldım", "Ahmet'i mektebden aldım"],
  ['Komşunun arabasını aldım', 'Komşunun arabasını ahz ettim'],
  ['Canım tatlı çekti', 'Canım tatlı çekti'],
  ['Yemek tatlı', 'Taâm lezzetli'],
]);
dene('yeni yıl', [
  ['Herkese mutlu yıllar!', 'Cümle âlemin sene-i cedîdi mübârek olsun!'],
  ['Mutlu yıllar!', 'Sene-i cedîdeniz mübârek olsun!'],
]);
dene('renkler', [
  ['Mavi gömlek aldım', 'Mâî gömlek ahz ettim'],
  ['Kırmızı elbise giydim', 'Ahmer libâs iktisâ ettim'],
  ['Araba siyah.', 'Araba esveddir.'],
  ['Bu renk kırmızı mı?', 'Bu renk ahmer mi?'],
  ['Sarıya boyadım', 'Asfere boyadım'],
  ['Açık kırmızı elbise', 'Açık ahmer libâs'],
  ['Beyaz eşya aldım', 'Beyaz eşya ahz ettim'],
  ['Sarımsak yedim', 'Sarımsak tenâvül ettim'],
  ['Bana sarıl', 'Bendenize sarıl'],
]);

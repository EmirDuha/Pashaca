# Paşaca: devir notu

30 Aralık 2026 itibarıyla durum. Yeni sohbette önce bu dosyayı oku.

## Proje nedir

Günlük Türkçe cümleleri Osmanlı havasında, Latin harfli cümlelere çeviren tek sayfalık site.
Amaç gerçek Osmanlıca değil; komik, paylaşmalık, kulağa doğru gelen bir üslup ("Paşa modu").

- Saf HTML/CSS/JS. Sunucu, API ve bağımlılık yok. Hedef: GitHub Pages.
- Klasör: `C:\Users\Asus\Desktop\OSMTR`
- Depo: https://github.com/EmirDuha/Pashaca, dal `main`
- Son commit: `ed80b3d` "edebî metin düzeltmeleri". Sonrasındaki al-/ver- düzeltmeleri henüz commit edilmedi.
- Testler: 26/26 geçiyor. Sözlük: 1730 giriş.

## Kullanıcının koyduğu kurallar

- Yanıtlar Türkçe.
- Commit mesajlarında Claude'un adı geçmez (Co-Authored-By ya da "Generated with" satırı yok).
- Dosya adları İngilizce.
- Uydurma kelime yok. Emin olunmayanlar `data/uncertain-words.md` dosyasına yazılır.
- Kullanıcıdan tek tek kelime istenmez; kelimeleri Claude bulur.
- Çok anlamlı kelimede emin değilsen değiştirme.
- Tamlamalar yalnızca hazır listeden gelir.
- Şiir/Divan modu sonraya bırakıldı, istenmeden başlanmaz. `data/divan-words.json` onu bekliyor.
- Şimdiye kadarki akış: ekle, değiştir, test et; commit ve push kullanıcı isteyince.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `js/engine.js` | Çeviri motoru: `motorOlustur(sozluk)` → `{ cevir }` |
| `js/suffixes.js` | Ek tablosu; `uret` (kök + ek → kelime), `coz` (kelime → kök + ek), `edilgen`, `ettirgen` |
| `data/dictionary.json` | Sözlük |
| `data/uncertain-words.md` | Şüpheli karşılıklar ve sözlükten doğrulananlar |
| `js/app.js`, `js/card.js` | Arayüz ve paylaşım kartı (mühür açılıp kapanıyor) |
| `test/engine.test.js` | Testler |
| `test/sentences.txt`, `test/long-texts.txt` | Deneme cümleleri ve 19 uzun metin |

## Çalıştırma

```powershell
npm test
```

```powershell
node test/try.js "Seni bir saattir bekliyorum"
```

Siteyi açmak için `.claude/launch.json` içindeki "site" sunucusu (port 8137). `index.html` çift tıklayınca çalışmaz, sunucu ister. Tarayıcı eski dosyayı tutarsa Ctrl+F5.

## Motor nasıl çalışıyor

1. Önce en çok kelimeli kalıp, sonra en uzun kök denenir. Eşitlikte koşullu giriş öne geçer, sonra sözlük sırası.
2. `coz` ekleri ayırır, `uret` aynı ekleri hedef köke ünlü uyumuyla takar.
3. "… et" ve "… ol" fiillerinin edilgen ve ettirgenleri kendiliğinden türetilir (yaptırıldı → icrâ ettirildi). İstenmeyenler `catisiz` listesinde.
4. Metnin bir yerinde "zât-ı âlîniz" çıkarsa metin ikinci kez, bütünüyle siz hitabıyla çevrilir.

### Sözlük girişi

Her giriş tek satır: `{"kok":"kitap","tur":"isim","hedef":"kitâb"}`. `tur`: isim, sıfat, fiil ya da sabit (ek almaz).

İsteğe bağlı alanlar:

- `hitap`: ikinci şahısta kullanılan hedef (gel- → teşrîf buyur)
- `siz`: siz hitabındaki hedef
- `yonelme`: nesne -i yerine -e alır (seni bekle- → zât-ı âlînize intizâr et-)
- `izafet`: tamlamanın kendi iyelik eki düşer
- `kisi`: iyelik eki kişi ekine döner (canım sıkıldı → dilgîr oldum)
- `yor`: "geniş" ise şimdiki zaman geniş zamana döner
- `yer`: kesme işaretiyle de çevrilen yer adı
- `kosul`: yalnızca bağlam uyunca çevrilir. Seçenekler: `yalin`, `cumleBasi`, `cumleSonu`, `sonraki`, `sonrakiDegil`, `onceki`, `oncekiHal`, `oncekiHalDegil`, `yaninda`, `nesnesiz`, `sayidanSonraDegil`, `insan`, `yuklem`, `bicim` (kelimenin uyması gereken düzenli ifade), `ozelYerde` (hemen önce "İstanbul'da" gibi bir ad)

Yardımcı listeler: `istisnalar` (kök kuralları), `sestes`, `dokunma` (hiç çevrilmeyen kelimeler), `sifatlar`, `insanlar`, `gecissiz`, `yalinIsimler` (karşılığı olmayan ama eki düzeltilen isimler), `catisiz`.

### Dikkat

- Yeni kök eklerken ek gibi görünen kelimelerle çakışmayı dene (yetti, kurmaca, ayırt, kuruş gibi hatalar çıktı).
- Motoru değiştirmeden önce ve sonra iki deneme dosyasının çıktısını karşılaştır.
- Önceki sohbette kullanılan toplu ekleme betiği depoda değil. JSON'u satır düzenini bozmadan düzenle.

## Bilinen zayıflıklar

- "Tut-" ve "o haklı" çevrilmiyor. "Ara-", "geç-", "otur-" yalnızca belli kelimelerin yanında çevriliyor.
- "Al-/ver-" deyimleri yalnızca araya kelime girmeyince tanınıyor ("önlemi hemen aldı" → ahz etti). Yeni deyim `kaliplar` listesine eklenir.
- İnsan için "al-" da "ahz et-" oluyor (seni evden alırım); eski metinde yakalamak gibi durur.
- "İzmir'e vardık" çevrilmiyor: kesme işaretli addan sonra yönelme görülmüyor.
- "Annenin" hem "senin annenin" hem genel anlamda olabildiği için siz hitabında aynı kalabiliyor.
- "Kaba" insan listesine bakıyor; "Ahmet çok kaba" değişmiyor.
- Kankaya yazılan mesajda da siz diyor. Kullanıcı isterse değiştirilebilir.

## Bekleyenler

- **Kelime doğrulama:** Karşılıkların çoğu bir kaynaktan doğrulanmadı. Kubbealtı maddeleri `https://www.lugatim.com/s/<kelime>` adresinden tarayıcıyla okunabiliyor, kullanıcının yapıştırması gerekmiyor. Doğrulananlar `data/uncertain-words.md` sonunda. Kaynaklar: lugatim.com, sozluk.gov.tr, nisanyansozluk.com, wikilala.com
- **Yayın:** https://emirduha.github.io/Pashaca/ şu an 404 veriyor, depo da dışarıdan görünmüyor (gizli). Kullanıcının depoyu herkese açması ve Settings → Pages'te `main` / root seçmesi gerekiyor.
- **Telefon:** Paylaşım menüsü ve kart indirme gerçek telefonda denenmedi.

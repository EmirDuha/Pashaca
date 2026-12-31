# Paşaca

Günlük Türkçe cümleni yaz, Paşa ağzıyla okunsun.

**[Siteyi aç → emirduha.github.io/Pashaca](https://emirduha.github.io/Pashaca/)**

<p>
  <img src="docs/card-landscape.png" height="300" alt="Yatay kart: Uyku galebe çalmaktadır lâkin daha vazîfem hitâm bulmadı.">
  <img src="docs/card-portrait.png" height="300" alt="Aynı cümlenin dikey kartı">
</p>

| Sen | Paşa |
|---|---|
| Hastayım, bugün işe gidemeyeceğim. | Marîzim, bugün vazîfeye azîmet edemeyeceğim. |
| Bana neden yalan söyledin? | Bendenize ne sebeble hilâf-ı hakîkat beyân ettin? |
| Patronum yine izin vermedi. | Velînîmetim yine müsaade buyurmadı. |
| Param yok, biraz bekler misin? | Akçem yoktur, bir mikdar intizâr eder misin? |
| Seni bir saattir bekliyorum. | Zât-ı âlînize bir saattir intizâr etmekteyim. |

> Gerçek Osmanlı Türkçesi değildir, eğlence içindir.

## Neler yapar

- **Yazarken çevirir.** Ekleri ayırır, kelimeyi değiştirir, ekleri ünlü uyumuna göre yeniden takar.
- **Paylaşmalık kart hazırlar.** Dikey (1080×1920) ya da yatay (1920×1080) PNG. Mühür isteğe bağlı.
- **Link verir.** Linki açan kişi cümleni ve çevirisini görür.
- **Yazdığını kimseye göndermez.** Çeviri tarayıcının içinde yapılır; linkteki cümle de adresin sunucuya gitmeyen `#` kısmında durur.

## Bilgisayarında çalıştır

Kurulacak paket yok. Site bir yerel sunucu ister, `index.html` çift tıklayınca çalışmaz:

```sh
python -m http.server 8137
```

Sonra <http://localhost:8137> adresini aç.

Testler ve komut satırından deneme için güncel bir Node.js yeter:

```sh
npm test
node test/try.js "Seni bir saattir bekliyorum"
```

## Nasıl çalışır

1. Metin kelimelere bölünür. Önce en çok kelimeli kalıp, sonra en uzun kök aranır.
2. Kelime kök ve eklerine ayrılır: `ödevim` → `ödev` + iyelik.
3. Kökün karşılığı bulunur, aynı ekler ona takılır: `vazîfe` + iyelik → `vazîfem`.
4. Birden çok anlama gelen kelimede çevredeki kelimelere bakılır. Emin olunamazsa kelime olduğu gibi kalır.

| Dosya | Görevi |
|---|---|
| [`js/engine.js`](js/engine.js) | Çeviri motoru |
| [`js/suffixes.js`](js/suffixes.js) | Ekleri ayırma ve takma |
| [`js/card.js`](js/card.js) | Paylaşım kartı |
| [`js/app.js`](js/app.js) | Arayüz |
| [`data/dictionary.json`](data/dictionary.json) | 1700'den fazla girişlik sözlük |
| [`data/uncertain-words.md`](data/uncertain-words.md) | Şüpheli ve doğrulanmış karşılıklar |

## Katkıda bulun

Yeni kelime ya da düzeltme önerebilirsin. Depoya doğrudan yazılamaz; öneriler pull request ile gelir:

1. Depoyu fork'la.
2. Kendi kopyanda kelimeyi ekle ve `npm test` çalıştır.
3. Pull request gönder. Onaylanırsa siteye girer.

### Sözlük girişi

Her giriş `data/dictionary.json` içinde tek satırdır:

```json
{"kok":"kitap","tur":"isim","hedef":"kitâb"}
```

- `tur`: `isim`, `sıfat`, `fiil` ya da ek almayan `sabit`.
- Birden çok kelimeli deyimler `kaliplar`, tek kelimeler `kelimeler` listesine girer.
- Karşılığı uydurma. [Kubbealtı Lugatı](https://www.lugatim.com) ya da [TDK](https://sozluk.gov.tr) gibi bir kaynaktan doğrula; emin değilsen `data/uncertain-words.md` dosyasına yaz.

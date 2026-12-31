<div align="center">

<img src="img/seal.png" width="120" alt="Fesli ve bıyıklı Paşaca mührü">

# Paşaca

**Günlük Türkçe cümleni yaz, Paşa ağzıyla okunsun.**

<a href="https://emirduha.github.io/Pashaca/"><img src="docs/open-site.svg" width="220" alt="Siteyi aç"></a>

<br>

<img src="docs/card-landscape.png" height="280" alt="Yatay kart: Uyku galebe çalmaktadır lâkin daha vazîfem hitâm bulmadı."> <img src="docs/card-portrait.png" height="280" alt="Aynı cümlenin dikey kartı">

</div>

## Paşa nasıl söylerdi?

| Sen | Paşa |
|:--|:--|
| Patronum yine izin vermedi. | *Velînîmetim yine müsaade buyurmadı.* |
| Param yok, biraz bekler misin? | *Akçem yoktur, bir mikdar intizâr eder misin?* |
| Bana neden yalan söyledin? | *Bendenize ne sebeble hilâf-ı hakîkat beyân ettin?* |
| Seni bir saattir bekliyorum. | *Zât-ı âlînize bir saattir intizâr etmekteyim.* |
| Kırmızı elbise giydim. | *Ahmer libâs iktisâ ettim.* |
| Herkese mutlu yıllar! | *Cümle âlemin sene-i cedîdi mübârek olsun!* |

> Gerçek Osmanlı Türkçesi değildir, eğlence içindir.

## Neler yapar

- ✍️ **Yazarken çevirir.** Kelimeyi değiştirir, ekleri ünlü uyumuna göre yeniden takar.
- 🖼️ **Paylaşmalık kart hazırlar.** Dikey (1080×1920) ya da yatay (1920×1080). Mühür ve Türkçe cümle isteğe bağlı.
- 🔗 **Link verir.** Linki açan kişi cümleni ve çevirisini görür.
- 🔒 **Yazdığını kimseye göndermez.** Çeviri tarayıcının içinde yapılır.

## Nasıl çalışır

```mermaid
flowchart LR
  A["ödevimi"] -->|eklerini ayır| B["ödev + im + i"]
  B -->|sözlükte bul| C["vazîfe + im + i"]
  C -->|ekleri uydur| D["vazîfemi"]
```

Önce hazır kalıplara, sonra tek tek kelimelere bakılır. Birden çok anlama gelen kelimede çevresindeki kelimeler belirleyicidir; emin olunamazsa kelime olduğu gibi kalır.

Sözlükte 1700'den fazla giriş var. Kaynaktan doğrulanan ve şüpheli kalan karşılıklar [ayrı bir listede](data/uncertain-words.md) tutulur.

<details>
<summary><b>Bilgisayarında çalıştır</b></summary>

<br>

Saf HTML, CSS ve JavaScript; kurulacak paket yok. Site bir yerel sunucu ister, `index.html` çift tıklayınca çalışmaz:

```sh
python -m http.server 8137
```

Sonra <http://localhost:8137> adresini aç.

Testler ve komut satırından deneme için güncel bir Node.js yeter:

```sh
npm test
node test/try.js "Seni bir saattir bekliyorum"
```

</details>

<details>
<summary><b>Dosyalar</b></summary>

<br>

| Dosya | Görevi |
|:--|:--|
| [`js/engine.js`](js/engine.js) | Çeviri motoru |
| [`js/suffixes.js`](js/suffixes.js) | Ekleri ayırma ve takma |
| [`js/card.js`](js/card.js) | Paylaşım kartı |
| [`js/app.js`](js/app.js) | Arayüz |
| [`data/dictionary.json`](data/dictionary.json) | Sözlük |
| [`test/engine.test.js`](test/engine.test.js) | Testler |

</details>

## Öneri ve hata bildirimi

Yanlış çevrilen bir cümle mi gördün, eklenmesini istediğin bir kelime mi var? **[Issue aç](https://github.com/EmirDuha/Pashaca/issues/new)** ve yaz. Hata bildirirken yazdığın cümleyi ve çıkan çeviriyi de ekle.

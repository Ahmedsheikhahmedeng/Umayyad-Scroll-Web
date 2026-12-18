# Şam Emevî Camii

İngilizce ve Arapça statik site. Ana sayfada mimari canlandırmayı kısa tarihçe, kuzey kapısından başlayan gezi, fotoğraf rehberi, namaz vakitleri ve ziyaret bilgileri izler.

## Çalıştırma

Node.js 22 veya daha yeni bir sürümle proje dizininde çalışın.

```sh
npm ci
npm run dev
```

[İngilizce ana sayfa](http://127.0.0.1:4478/) · [Arapça ana sayfa](http://127.0.0.1:4478/ar.html) · [Arapça kaynakça](http://127.0.0.1:4478/arsiv-ar.html#kaynaklar)

`npm run dev` önce derler, ardından yerel sunucuyu açar. Kaynakta değişiklik yaptığınızda başka bir terminalde `npm run build` çalıştırıp tarayıcıyı yenileyin. Mevcut derlemeyi açmak için `npm start` yeterli. Farklı bir port için `node scripts/serve.mjs dist --port 4490` kullanabilirsiniz. VS Code Live Server ayarı da `dist` klasörünü sunar.

## Proje düzeni

| Dizin | İçerik |
| --- | --- |
| `src/pages.mjs` | İngilizce ve Arapça sayfa şablonları |
| `src/content.mjs`, `reading.mjs`, `lang.mjs` | Mimari duraklar, kronoloji, metinler ve arayüz çevirileri |
| `src/references.mjs` | Konulara göre kaynaklar ve dosya adına bağlı fotoğraf künyeleri |
| `src/main.js`, `times.js` | Gezinme, galeri, dil, ses ve Şam vakitleri |
| `src/story.js`, `tour-frame.js` | Kaydırma akışı ve kapının açılışı |
| `src/films.js`, `guide.js`, `tour-data.mjs` | Oynatıcı, sahne açıklamaları, plan ve okların konumu |
| `src/styles/` | Site ve kaynakça stilleri |
| `public/` | Sunucuya kopyalanan medya, yazı tipleri ve lisanslar |
| `scripts/`, `tests/` | Derleme, sunucu, paketleme, tarayıcı testleri ve ölçüm araçları |
| `docs/`, `originals/` | Tasarım notları, ilk proje açıklaması ve kullanılmayan özgün görseller |
| `dist/`, `release/` | Derleme çıktısı ve doğrulanmış yayın arşivi |
| `.artifacts/` | Yerel test çıktıları ve varsa düzenleme öncesi yedekler |

Kaynak değişikliklerini `src` ve `public` altında yapın. Derleme `dist` klasörünü her seferinde yeniden oluşturur. Yalnızca yayına girecek dosyaları `public` altında tutun.

## Yayın

Sunucunun kök dizinine `dist/` içeriğini veya `release/Emevi-Camii-Web.zip` arşivinden çıkan dosyaları yerleştirin. `index.html` doğrudan site kökünde olmalı. Düzenlenebilir proje için `release/Emevi-Camii-Kaynak.zip` dosyasını kullanın. Bu arşiv yerel yedekleri, kullanılmayan görselleri ve bağımlılık dizinini içermez. Alan adı ayarı, otomatik derleme ve yayın sonrası kontroller [yayın kılavuzunda](docs/DEPLOY.md).

## Testler

`npm test` yeni derlemeyi boş bir yerel portta sunar, testleri çalıştırır ve sunucuyu kapatır. Node bağımlılıklarına ek olarak Google Chrome gerekir. `npm run release` testler geçtikten sonra `zip` ve `unzip` araçlarıyla paketi oluşturur ve doğrular.

| Komut | Kapsam |
| --- | --- |
| `npm run test:deploy` | İç bağlantılar, dosyalar, video aralıkları, 404, sayfa bilgileri ve axe erişilebilirlik taraması |
| `npm run test:story` | İki film, kapının açılıp kapanması, dil değişimi ve azaltılmış hareket |
| `npm run test:languages` | Ekran boyutları, Arapça harflerin yazı tipi, çeviriler ve bağımsız film sayfaları |
| `npm test` | Bunlara ek olarak galeri, ses, saat dilimleri, namaz vakitleri ve oynatıcı kontrolleri |

## İçerik ve kullanım

İngilizce ve Arapça sürümlerde aynı sayfa yapısı kullanılır. İlk ziyarette İngilizce açılır. Dil seçimi tarayıcıda saklanır. Menüdeki seçimle film konumu, fotoğraf ve seçilen gün diğer dile taşınır.

| Sayfa | İngilizce | Arapça |
| --- | --- | --- |
| Ana sayfa | `index.html` | `ar.html` |
| Mimari canlandırma, 15 sn | `architecture.html` | `architecture-ar.html` |
| Gezi, 30 sn | `tour.html` | `tour-ar.html` |
| Tarihçe ve kaynakça | `arsiv.html` | `arsiv-ar.html` |

Boşluk tuşu filmi oynatır veya duraklatır. Oklar birer saniye, zaman çubuğu odaktayken birer kare ilerler. Azaltılmış harekette oynatıcı elle kontrol edilir. `#tarihce` kapalı kapıya, `#walk` geziye, arşivde `#kaynaklar` yazılı kaynaklara ve `#photography` fotoğraf künyelerine gider.

Namaz vakitleri `Asia/Damascus` gününe, caminin koordinatlarına ve Dünya İslâm Birliği yöntemine göre hesaplanır. Üst menü sıradaki namazı gösterir. Güneşin doğuşu namaz olarak sayılmaz. Hesaplanan saatler camide okunan ezan ve cemaatle namaz saatlerinden farklı olabilir.

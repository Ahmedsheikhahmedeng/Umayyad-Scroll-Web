# Emevî Camii, Şam

İngilizce ve Arapça sürümlerde ziyaretçi, tek bir kaydırma hareketiyle yapım filminden tarihçeye, oradan da kuzey kapısında başlayan geziye geçer. İki filmi doğrudan açan bağımsız adresler korunur. [Güncel tasarım](#a-walk-from-the-drawing-to-the-doorway) ve test sonuçları aşağıda yer alıyor.

## İlk tasarım notları (arşiv)

### Amaç
Türkçe okuyan bir ziyaretçi, iki sessiz mimari canlandırmayı kendi hızında gezebilmeli, gördüğü yapıların işlevini gerçek fotoğraflarda inceleyebilmeli ve Şam’daki bir sonraki vakti öğrenebilmeli. Mevcut statik HTML, CSS ve JavaScript yapısı korunuyor. Giriş ve medya yerel dosyadan da açılabilir. Sunucuda aralıklı medya istekleri tercih edilir.

### Üç yaklaşım
Puanlar özgünlük, uygunluk, uygulanabilirlik ve başka bir konuya taşınabilirlik sırasındadır.

* **Şam’ın eşiği** (4/5/5/1). Altın plan yükselir, kapıdan geçen kamera aynı eksende mihraba varır. Dingindir. İki minarenin arasındaki isim, avlunun ekseninde yükselen cephe ve mermerdeki ışık akılda kalır. İki filmin birbirini tamamlaması ve yapının kıble ekseni bu fikri mümkün kılar.
* **Beradâ mozaiği** (5/4/3/2). Batı revakındaki ağaç ve ırmak tasvirlerinden esinlenen bir fotoğraf mozaiği, tek tek taşların birleşmesiyle bir manzara oluşturur. Yakından bakma merakı uyandırır. Tek bir altın taşın manzaraya açılışı ana karedir.
* **Ceyrûn saati** (4/3/4/3). Doğu kapısındaki tarihî su saatinden hareketle Şam’ın beş vakti arasında değişen ışık, ziyaretçiyi bir gün boyunca avluda tutar. Akşam vaktinde aydınlanan çizelge anı şiirseldir.

### Seçim
Şam’ın eşiği iki filmin doğal sırasını korur. Ziyaretçi önce yapının bütününü görür, sonra onun içine girer. Mermer aksı metni ve kamerayı taşır. İmza hareketi, tek kaydırma konumuyla çizimden yapıya ve kapıdan harime geçen iki sahnedir. Sakin bir karşılaşmayla başlar, yaklaşır ve durur. Paylaşılacak kare, günün son ışığını alan çift revak üzerinde iki minarenin arasındaki başlıktır.

### Sistem
* Zemin #0b2025, açık taş #f5f1e7, mürekkep #112a2d, soluk yazı #536060, altın #e9c889, ince çizgi #c8c4b9. Kaynak mermer, kurşun kubbe, cam ve altın mozaiktir.
* Google Fonts üzerinden Cormorant Garamond 500 (büyük başlıkta satır 0.95 ve aralık -0.045em), Manrope 400/600 (16–18 px, satır 1.55, küçük arayüzde 12–15 px). Arapça mühür için Amiri. Ölçek ekranın en ve boyuna bağlıdır.
* Masaüstünde 12 kolon, kenarda yaklaşık %4,5, ana eksen orta kapı. Mobilde 4 kolon ve 22 px boşluk. Geniş fotoğraf, dar yazı, dolu sahne ve geniş okuma alanı dönüşümlü. Köşeler keskin, kontrol halkaları daire.
* Görüntü yaklaşır, çizgi açılır, ok yol alır. Eylem 0,38 sn, sahne 0,8 sn, güç eğrisi ease-out. GSAP zamanı, Lenis masaüstü tekerleği ve gerçek kaydırma mesafesi birlikte kullanılır. Kamera kaydırılmadığında tam karede durur. Kapak çok yavaş nefes alır. Hareket azaltıldığında doğrudan okunabilir bölümler ve isteğe bağlı oynatıcı kalır.
* Genel bir gezi şablonunu elemek için kapağın odağını avlunun tam eksenine aldık. Büyük çağrı düğmesi yerine mermerin üstünde küçük film, ses ve kaydırma kontrolleri var. Fotoğraf dizini, kapı ve mihrap arasında karşılaşılan mekânları açar. Başlıkları video üstüne yığmak yerine o an görünen mekânı açıklıyoruz.
* Sinema katmanında WebGL kullanılmıyor. Gerçek film karelerinin korunması, mobil kod çözme ve pil tüketimi öncelikli. İşaretçi yerel. Görüntülerin üstündeki parlaklık farkı koyu geçişlerle dengelenir.

### Yerleşim
    mühür                gezinme                   saat
    minare            Şam / başlık               minare
    ses                   aşağı                    film

    film sahnesi         tam genişlik
    anlatı               ilerleme             bölüm atla

    arşiv fotoğrafı      tarihler ve açıklama
    mekân listesi        büyük fotoğraf ve açıklama
    saat ve gün          vakit sırası
    ziyaret notları      harita bağlantısı
    kaynakça             başa dön

### Two films, two doorways
The audience speaks Arabic or English. Two uninterrupted film pages share the original static HTML, CSS and GSAP stack, since the video files must also work locally. Retain the existing palette, glass mosaic mark, grid, type system and source footage. Use Amiri and Noto Sans Arabic for the Arabic reading direction.

Three directions, scored for originality, fit, feasibility and portability.
* The courtyard axis (5/5/5/1). The central plan ring turns into the fountain and visitors follow the real axis of the prayer hall. Calm discovery, with the completed golden minaret against the blue ground as the key frame.
* The water clock (4/3/4/2). The historic Jayrun mechanism measures the scrub. A ring turns as hours pass. The cadence would be more appropriate to prayer times.
* A split folio (3/4/5/4). Turn an illustrated sheet to step from the plan to the doorway. The two source camera angles make the idea possible but less specific.

Choose the courtyard axis. The cover offers two entrances along the threshold. Each film fills the viewport and has its own clock. In motion, the brass line follows a measured point in the film while the schematic dot traces the site. The final construction frame offers a deliberate crossing into the gate film. In the reading guide, the visitor returns to the same architectural details in photographs. No curtain over a paused frame. The cover breathes, each film waits for scroll or explicit play. Keep coordinates physical in both languages and mirror the reading controls. No loader or decorative particle layer.

    emblem/back     01 · 02       language / sound / notes
    measured callout     point in the footage
    plan + place    markers/play   chapters / full screen
    last frame       next destination

The portrait camera follows the writing on the shrine during the last turn. On short screens the navigation takes one row when the tour finishes, leaving the inscription visible. The same crop drives the video, stills and the tip of the brass leader. A visitor who stops on a detail can see a higher-resolution still while the browser seeks over a slow connection.

## A walk from the drawing to the doorway

Visitors in English and Arabic should be able to keep scrolling from the cover to the full-screen reconstruction, through the history and into the walking tour and photographic guide. Use the existing static HTML, GSAP, Lenis and native MP4 stack so the same saved film links keep working. The cover has one path into the story. No film downloads on arrival.

Three directions scored for originality, fit, feasibility and portability.

* The north gate (5/5/5/1). The circle in the plan becomes the fountain visitors see through the gate. The tour begins inside a fixed central arch.
* A Damascus album (3/4/5/4). Turn the dated Bedford photograph like a page to reveal the reconstruction behind it. A quiet comparison between two views of the courtyard.
* Time in the courtyard (4/3/3/2). Follow the changing light across the stone as if reading the historic water clock. Capture the shadow reaching the door at dusk. This would require changing the lighting in the supplied footage.

The north gate wins because the visitor can recognise the fountain twice. Place the title and archive link on the reading side, with the short history and tour link opposite. In narrow layouts the text sits above and below the frame. The north gate stays closed while the visitor reads. Scrolling swings both leaves inward until they align with the first film frame. The camera then advances into the courtyard. The arrival should feel calm, then give way to curiosity. Advance the tour and annotations with the scroll position. Reserve parallax for the cover. Retain the existing six colours, type roles, gutters and gold details. Keep straight edges except for the arch and circular controls. Make every pause legible. No cursor overlay or additional 3D scene over the supplied footage.

    mosque between minarets   / compass     ↓     listen
    plan in full view         / first lines to minarets
    history and tour route    / north gate in the arch
    north gate                / on foot to the shrine
    photographic gallery      / prayer times / visit

## UI-Max Scorecard · 93/100

Bu puan son sürümün öz değerlendirmesidir.

| Ölçüt | Puan | Gözlem |
| --- | --- | --- |
| MOTION-01 | 11/12 | Kaydırma tersine döndüğünde film kemerli çerçeveye geri dönüyor. |
| MOTION-02 | 10/10 | Açıklama oku kadrajdaki ayrıntıyı, plandaki nokta ziyaretçinin yerini izliyor. |
| LAYOUT-01 | 11/12 | Açılışta kubbe ekseni başlığı ortalıyor. Tarihçede iki metin sütunu gezi videosunu ortalıyor. |
| DEPTH-01 | 12/12 | Kemerli çerçevede başlayan video tam ekrana genişliyor. |
| INTERACTION-01 | 9/10 | Başlangıç oku, fotoğraf bağlantıları ve sahne seçimi, fare ve klavyeyle etkileşime görsel karşılık veriyor. |
| A11Y-01 | 13/14 | Klavye odağı görünür. Azaltılmış harekette iki film ayrı oynatılabiliyor. Otomatik axe taraması ihlal bulmadı. |
| PERF-01 | 10/12 | Yavaş bağlantı benzetiminde girişte 0 bayt video, 1,46 saniye LCP ve 0,001 altında CLS ölçüldü. |
| RESP-01 | 9/10 | Masaüstü ve telefon benzetiminde dil değişimi videonun kadrajını ve film zamanını korudu. |
| BRAND-01 | 8/8 | Plandaki daire kuzey kapısından bakınca tanınan şadırvana dönüşüyor. |

Yerel Chrome denemesinde boş sayfa, kapak ve iki filmde ölçülen animasyon hızı saniyede 30 kareydi. Gerçek bir telefon ve Safari üzerinde ölçüm yapılmadı. Arşiv ve hata sayfalarında metinlerin kolay okunması için sürekli hareket kullanılmadı.

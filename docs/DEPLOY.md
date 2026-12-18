# Yayın kılavuzu

## Hazır ZIP ile yayın

`release/Emevi-Camii-Web.zip` dosyasını statik site sunan bir hizmetin kök dizinine açın. İlk düzeyde `index.html`, `ar.html`, `media/`, `fonts/` ve `licenses/` bulunur. Sunucuda Node.js gerekmez. Paket yaklaşık 75 MiB boyutundadır. En büyük video yaklaşık 31 MiB olduğu için barındırma hizmetinin tek dosya sınırını kontrol edin.

Alan adı belirtilmeden oluşturulan pakette yerel sunucu adresi yer almaz. Alan adına bağlı kanonik adresler, alternatif dil bağlantılarının arama motoru etiketleri, paylaşım görseli adresleri ve site haritası alan adı verildiğinde üretilir. Site içi dil seçimi iki durumda da çalışır.

## Alan adıyla derleme

Node.js 22 ve npm ile temiz kurulum yapın. Aşağıdaki örnek adresi sitenin gerçek HTTPS köküyle değiştirin.

```sh
npm ci
SITE_URL=https://example.org npm run build
```

Derleme çıktısı `dist/` altındadır. Site bir alan adının veya alt alan adının kökünde çalışacak şekilde hazırlanmıştır. `SITE_URL` değişkenine alt dizin, sorgu veya sayfa adı eklemeyin.

Mac üzerinde yeni bir doğrulanmış ZIP oluşturmak için Chrome kurulu olmalı. Terminalde şu komutu çalıştırın.

```sh
SITE_URL=https://example.org npm run release
```

## Otomatik derleme

Depodan yayın yapan hizmetlerde derleme komutu `npm run build`, yayın klasörü `dist` ve Node sürümü `22` olarak ayarlanır. Derlemede esbuild kullanıldığı için geliştirme bağımlılıkları kurulmalıdır.

`netlify.toml` Netlify için hazır ayarları içerir. Adres seçiminde öncelik `SITE_URL` değişkenindedir. Tanımlı değilse Netlify ortamında `URL`, Vercel ortamında `VERCEL_PROJECT_PRODUCTION_URL` okunur. Özel alan adı tanımlandıktan sonra yeniden derleyin.

## Kontrol listesi

- `/` ve `/ar.html` açılmalı. Arapça sayfada sağdan sola dizilimi ve fontların yüklenmesini kontrol edin.
- `/ar.html#tarihce` bölümünden kaydırınca kapı açılmalı. Ters yönde kapanmalı. Filmlerde farklı zamanlara atlanabilmeli.
- `/arsiv-ar.html#kaynaklar` ve `/arsiv.html#photography` bağlantıları ilgili listeye gitmeli.
- Geçersiz bir adres HTTP 404 ile `404.html` içeriğini döndürmeli. Tüm istekleri ana sayfaya yönlendiren bir kural eklemeyin.
- Alan adıyla derlendiğinde `/robots.txt` doğru site haritasına işaret etmeli. `/sitemap.xml` sekiz içerik adresini içermeli.
- MP4 isteklerinde içerik türü `video/mp4`, aralık isteğinde durum kodu `206` olmalı. Aşağıdaki komutlarla sunucu yanıtını kontrol edebilirsiniz.

```sh
SITE_URL=https://example.org
curl -sSI "$SITE_URL/ar.html"
curl -sS -D - -o /dev/null -r 0-1023 "$SITE_URL/media/umayyad-tour-desktop.mp4"
curl -sSI "$SITE_URL/missing/page"
```

Bir güncellemeden önce çalışan son ZIP dosyasını saklayın. Geri dönmeniz gerekirse o arşivin içeriğini aynı site köküne yükleyin.

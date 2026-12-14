# Şehir Atlası

Akıllı Şehir ve Konum Tabanlı Girişimcilik Analitiği Projesi için sekiz bölümlük Türkçe anlatım sitesi.

Bu sürüm bir proje sunumudur. Kamera, el/göz takibi, dosya yükleme, veri analizi ve kozmik deneyimler kaldırılmıştır. Canlı konum verisi toplamaz veya gerçek öneri üretmez.

## Çalıştırma

Node.js 22 veya üstü.

```sh
npm ci
npm run dev
```

`npm run build` TypeScript kontrolünü ve üretim derlemesini çalıştırır. GitHub Actions derlemesinde mevcut /synapse-beyond-chaos/ yolu korunur.

## Görsel mimari

Açılıştaki şehir görseli bu proje için yapay zekâyla üretilmiştir. Diğer görseller Three.js ile gerçek zamanlı oluşturulan özgün şehir sahneleridir. Scroll uzunluğu önceki sürümle aynı, 1255svh olarak korunmuştur. Kamera sekiz çekim arasında yumuşak geçiş yapar. Her görüntü requestAnimationFrame ile ekranın yenileme hızında çizilir. Gerçek kare hızı donanıma bağlıdır. Düşük kare hızında çözünürlük uyarlanır. Hareket azaltma tercihi desteklenir.

Görsel şehir, örnek durumlar ve mekân isimleri temsilidir. Proje metninde ürün adı bulunmadığından bu anlatım için Şehir Atlası adı seçilmiştir.

Önceki SYNAPSE sürümleri Git geçmişinde bulunur. Ana dalın yeni sunumu mevcut GitHub Pages adresine otomatik yayımlanır.

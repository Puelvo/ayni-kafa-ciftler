# Aynı Kafa: tasarım

## Amaç
Kullanıcının partneriyle yan yana, tek Android telefonu elden ele vererek oynayacağı ortak puanlı oyun. Aynı soruya gizlice cevap verirler, cevaplar birlikte açılır. Asıl hedef birlikte gülmek ve sohbet etmek.

## Hedefler
- 10 turluk, 15-20 dakikalık oyun.
- Beş tur çeşidi: tek kelime, çizim (40 sn), birlikte çiz (biri üst, öbürü alt yarı; ikinci yalnızca ince bir şerit görür), hangimiz, skala (1-10).
- Dokuz konuda 216 soru, Türkçe, İngilizce ve Almanca; her oyuncunun gördüğü sorular adıyla telefonda tutulur. En az kişinin gördüğü soru önce gelir; hepsi görüldüyse en eskisi.
- Oyundan önce bir ya da daha fazla konu seçilir, seçim hatırlanır. Kendi soruları hazır konulara ya da kendi açtıkları konulara girer.
- Cevaplar yalnızca istenirse uygulama içindeki Arşiv'e kaydedilir, oradan silinebilir.
- Oyun içinden kendi sorularını ekleme ve silme.
- İnternetsiz çalışma.

## Hedef olmayanlar
Mağazada yayınlama, hesap, internet üzerinden oyun, iki telefon, iOS.

## Gelecek planları
- Arkadaş modu: 2-5 kişi, 73 ek soru ve Dostluk konusu. Yazıldı ve denendi; `arkadas-modu` dalında bekliyor, uygulamada görünmez.

## Kaçınılacaklar
- Kazanan ya da kaybeden çıkması.
- İlk cevabın yanlışlıkla ikinci oyuncuya görünmesi.
- Yazılan cevapların telefondan çıkması.

## Akış
1. Açılışta iki isim girilir, hatırlanır.
2. Soru gösterilir, birinci oyuncu cevaplar.
3. "Telefonu ver" perdesi gelir; ikinci oyuncu hazır olunca açar.
4. İkinci oyuncu cevaplar.
5. 3-2-1 geri sayımıyla iki cevap yan yana açılır.
6. Kelime ve çizimde çift karar verir: Aynı kafa 2, Yakın 1, Hiç 0 puan. "Hangimiz" aynıysa 2, değilse 0. Skalada fark 0-1 ise 2, 2-3 ise 1, fazlası 0.
7. İlk cevaplayan her turda değişir.
8. Sonda yüzdelik "Telepati seviyeniz" ve bütün cevaplar görünür; çift en komiğini seçer.

Geçilen sorunun yerine ceza olmadan yenisi gelir.

## Yaklaşımlar
- **Tek telefon, elden ele (seçilen):** çizmek kolay, eşleştirme yok.
- İki telefon: bekleme yok, ama bağlantı kurmak gerekiyor.
- Tek bilgisayar: çizmek ve cevabı gizlemek zor.

## Yapım kararları (Claude'un seçimi)
- Oyun tek HTML dosyası; küçük bir Java WebView uygulaması içinde APK olur.
- APK, kurulu SDK araçlarıyla (aapt2, javac, d8, apksigner) derlenir; Gradle ve indirme yok.
- İnternet izni istenmez, bulut yedeği kapalıdır. İsimler ve sorular telefonda saklanır; arşive eklenmeyen cevaplar oyun bitince silinir. Çizimler istenirse soru, isimler ve tarihle tek resim olarak galeriye kaydedilir.
- Geri tuşu oyunu kazara kapatmaz.
- Seçme, puanlama ve soru ekleme mantığı ekrandan ayrı tutulur ve Node ile test edilir.

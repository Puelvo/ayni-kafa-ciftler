# Aynı Kafa

Çiftler için, tek Android telefonu elden ele vererek oynanan ortak puanlı oyun. Aynı soruya gizlice cevap verirsiniz, cevaplar birlikte açılır.

- 9 konuda 216 soru
- Kendi sorularınızı var olan konulara ya da yeni açtığınız konulara ekleme
- Türkçe, İngilizce ve Almanca
- İsterseniz cevapları telefondaki Arşiv'de saklama; siz dokunmadıkça hiçbir şey saklanmaz
- Sorulan sorular oyuncu adıyla telefonda tutulur; aynı kişilere yeni soru bitmeden eskisi gelmez
- Beş soru çeşidi: tek kelime, çizim, birlikte çiz, hangimiz, 1-10
- Geri sayımda titreşim ve ses, aynı cevapta kutlama, düğme sesi; ses ve titreşim ayrı ayrı kapanır
- Beş renkle çizim, açılan çizimi dokunup büyütme
- Çizimleri soru, isimler ve tarihle galeriye kaydetme
- İnternetsiz çalışır, internet izni istemez

## Klasörler
- `web/`: oyunun kendisi (`cekirdek.js` kurallar, `sorular.js` sorular ve `.en`/`.de` çevirileri, `diller.js` ekran yazıları, `arsiv.js` arşiv, `oyun.js` ekranlar)
- `android/`: oyunu Android uygulaması yapan kabuk
- `test/`: testler ve tarayıcıda deneme sunucusu
- `docs/`: tasarım ve plan

## Deneme ve test
```powershell
node --test (Get-ChildItem test/*.test.js)
node test/sunucu.js   # http://localhost:4173
```

## APK derleme
JDK 17 ve Android SDK (platform 36, build-tools 36.0.0) gerekir. Windows'ta:

```powershell
powershell -ExecutionPolicy Bypass -File derle.ps1
```

`android/imza.jks` depoda yoktur. Yoksa derleme yeni bir anahtar üretir; ama farklı anahtarla imzalanan sürüm, telefondaki eski sürümün üstüne kurulamaz. Anahtarı ayrıca yedekleyin.

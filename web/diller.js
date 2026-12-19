(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Diller = kur();
})(this, function () {
  const DILLER = ['tr', 'en', 'de'];
  const YEREL = { tr: 'tr-TR', en: 'en-GB', de: 'de-DE' };
  let dil = 'tr';

  // Türkçe metnin kendisi anahtardır. Çeviri yoksa Türkçesi döner.
  const EN = {
    // oyun türleri ve renkler
    'Tek kelime': 'One word', 'Çizim': 'Drawing', 'Hangimiz?': 'Which of us?', '1-10': '1-10', 'Birlikte çiz': 'Draw together',
    'Siyah': 'Black', 'Kırmızı': 'Red', 'Sarı': 'Yellow', 'Yeşil': 'Green', 'Mavi': 'Blue',
    // ana ekran
    'Birinci oyuncu': 'Player one', 'İkinci oyuncu': 'Player two', 
    'Kendi sorularımız': 'Our own questions',
    'İki ismi de yazın.': 'Write both names.', 
    'İsimler farklı olsun ki sıra karışmasın.': 'Use different names so the turns do not get mixed up.',
    'Aynı soruya gizlice cevap verin, sonra birlikte açın.': 'Answer the same question in secret, then reveal together.',
    'Konuları seç': 'Pick topics', 'Ayarlar': 'Settings', 'Arşiv': 'Archive',
    // ayarlar
    'Açık': 'On', 'Kapalı': 'Off', 'Geri': 'Back', 'Ses': 'Sound', 'Titreşim': 'Vibration', 'Dil': 'Language',
    // konu seçimi
    'Oyunu başlat': 'Start game', 'Seçimi temizle': 'Clear selection', 'Hepsini seç': 'Select all',
    '{n} soru arasından {m} tur oynanacak.': '{m} rounds from {n} questions.',
    'En az bir konu seçin.': 'Pick at least one topic.', 'Bu akşam ne konuşalım?': 'What shall we talk about?',
    // tur
    'Cevabımı gizle': 'Hide my answer', '{ad} cevaplıyor': '{ad} is answering', '{konu} · {tur}': '{konu} · {tur}', 'Bu soruyu geç': 'Skip this question',
    'Cevabın': 'Your answer', 'Kısa bir cevap': 'A short answer', 'Puanın': 'Your score', '1 hiç': '1 not at all', '10 çok': '10 a lot',
    'Önceki parçanın alt kenarı': 'Bottom edge of the previous part',
    'Sen üst parçayı çiz. Çizgilerin alt kenara kadar insin.': 'Draw the top part. Let your lines reach the bottom edge.',
    'Sen alt parçayı çiz. Şeritteki çizgilerden devam et.': 'Draw the bottom part. Continue the lines from the strip.',
    'Sen ortadaki parçayı çiz. Şeritten devam et, çizgilerin alt kenara kadar insin.': 'Draw a middle part. Continue from the strip and let your lines reach the bottom edge.',
    'Çizim alanı': 'Drawing area', 'İlk çizgide {s} saniye başlar': '{s} seconds start with your first stroke', '{s} saniye': '{s} seconds', 'Süre bitti': 'Time is up',
    'Cevap gizlendi.': 'Answer hidden.', 'Telefonu ver': 'Pass the phone', 'Sıra: {ad}': 'Next: {ad}', 'Telefon bende': 'I have the phone',
    'Hepiniz ekrana bakın': 'Everyone look at the screen',
    '{ad} çizimi': 'Drawing by {ad}', '{ad} çizimi, büyütmek için dokunun': 'Drawing by {ad}, tap to enlarge',
    'Üst: {ad}': 'Top: {ad}', 'Alt: {ad}': 'Bottom: {ad}', '{n}. {ad}': '{n}. {ad}',
    // kaydetme ve arşiv
    'Galeriye kaydedildi': 'Saved to gallery', 'İzin verip tekrar dokunun': 'Allow access and tap again', 'Kaydedilemedi, tekrar deneyin': 'Could not save, try again',
    'Çizimi kaydet': 'Save drawing', 'Çizimleri kaydet': 'Save drawings', 'Kaydediliyor': 'Saving', 'Arşivde': 'In archive', 'Arşive ekle': 'Add to archive',
    'Bütün oyunu arşive kaydet': 'Save whole game to archive',
    // açılış ve son
    'Sonucu gör': 'See result', 'Sıradaki: {ad}': 'Up next: {ad}', 'Aynı kafada mısınız?': 'Are you on the same page?',
    'Çoğunluk aynı: 1 puan': 'Most agree: 1 point', 'Bu sefer değil': 'Not this time', 'Yakın: 1 puan': 'Close: 1 point', 'Aynı kafa: 2 puan': 'Same mind: 2 points',
    'Büyütmek için dokunun': 'Tap to enlarge', 'Nasıl oldu?': 'How did it go?', 'Şaheser': 'Masterpiece', 'Fena değil': 'Not bad', 'Felaket': 'Disaster',
    'Aynı kafa': 'Same mind', 'Yakın': 'Close', 'Hiç': 'Not at all',
    'Telepati seviyeniz': 'Your telepathy level', 'Yeniden oyna': 'Play again', 'Gecenin en komiği hangisiydi? Dokunup seçin.': 'Which was the funniest of the night? Tap to pick.',
    // arşiv ekranı
    'Yükleniyor': 'Loading', 'Arşiv bu cihazda açılamadı.': 'The archive cannot be opened on this device.', 'Soru sayısı: {n}': 'Questions: {n}',
    'Arşiv boş. Bir turdan sonra Arşive ekle düğmesine dokunabilirsiniz.': 'The archive is empty. After a round you can tap Add to archive.',
    'Bütün arşiv silinsin mi? Bu geri alınamaz.': 'Delete the whole archive? This cannot be undone.', 'Silinemedi, tekrar deneyin': 'Could not delete, try again',
    'Bütün arşivi sil': 'Delete whole archive', 'Bu kayıt silinsin mi?': 'Delete this entry?', 'Kaydı sil': 'Delete entry', 'Kayıt açılamadı.': 'Could not open the entry.',
    // sorular ve konular
    'Yeni konunun adı': 'Name of the new topic', '+ Yeni konu aç': '+ New topic', 'Eklendi': 'Added',
    '"{ad}" konusu ve içindeki sorular silinsin mi?': 'Delete the topic "{ad}" and its questions?',
    'Sil: {metin}': 'Delete: {metin}', 'Sil': 'Delete', 'Konuyu sil': 'Delete topic', 'Henüz soru yok': 'No questions yet',
    'Sorular ve konular': 'Questions and topics', 'Soru': 'Question', 'Konu': 'Topic', 'Cevap şekli': 'Answer type', 'Soruyu ekle': 'Add question',
    // çekirdekten gelen metinler
    'Tek beyin, iki vücut': 'One brain, two bodies', 'Cümleleri birbirinize tamamlatıyorsunuz': 'You finish each other\'s sentences', 'Aynı frekanstasınız': 'You are on the same frequency',
    'Arada bir hat kesiliyor': 'The line drops now and then', 'Zıt kutuplar, güçlü çekim': 'Opposites attract',
    'Biraz daha uzun bir soru yaz.': 'Write a slightly longer question.', 'Soru en fazla 140 karakter olabilir.': 'A question can have at most 140 characters.', 'Bu soru zaten var.': 'This question already exists.',
    'Konu adı en az 2 karakter olsun.': 'The topic name needs at least 2 characters.', 'Konu adı en fazla 24 karakter olabilir.': 'A topic name can have at most 24 characters.', 'Bu konu zaten var.': 'This topic already exists.',
    // index.html
    'Oyundan çıkılsın mı? Arşive eklemediğiniz cevaplar silinir.': 'Leave the game? Answers you have not archived will be deleted.', 'Oyuna dön': 'Back to game', 'Çık': 'Leave', 'Vazgeç': 'Cancel',
    'Kapat': 'Close', 'Büyütülmüş çizim': 'Enlarged drawing'
  };

  const DE = {
    'Tek kelime': 'Ein Wort', 'Çizim': 'Zeichnung', 'Hangimiz?': 'Wer von uns?', '1-10': '1-10', 'Birlikte çiz': 'Zusammen zeichnen',
    'Siyah': 'Schwarz', 'Kırmızı': 'Rot', 'Sarı': 'Gelb', 'Yeşil': 'Grün', 'Mavi': 'Blau',
    'Birinci oyuncu': 'Spieler 1', 'İkinci oyuncu': 'Spieler 2', 
    'Kendi sorularımız': 'Eigene Fragen',
    'İki ismi de yazın.': 'Schreibt beide Namen.', 
    'İsimler farklı olsun ki sıra karışmasın.': 'Die Namen sollen verschieden sein.',
    'Aynı soruya gizlice cevap verin, sonra birlikte açın.': 'Antwortet heimlich auf dieselbe Frage, dann deckt auf.',
    'Konuları seç': 'Themen wählen', 'Ayarlar': 'Einstellungen', 'Arşiv': 'Archiv',
    'Açık': 'An', 'Kapalı': 'Aus', 'Geri': 'Zurück', 'Ses': 'Ton', 'Titreşim': 'Vibration', 'Dil': 'Sprache',
    'Oyunu başlat': 'Spiel starten', 'Seçimi temizle': 'Auswahl löschen', 'Hepsini seç': 'Alle wählen',
    '{n} soru arasından {m} tur oynanacak.': '{m} Runden aus {n} Fragen.',
    'En az bir konu seçin.': 'Wählt mindestens ein Thema.', 'Bu akşam ne konuşalım?': 'Worüber reden wir heute?',
    'Cevabımı gizle': 'Antwort verstecken', '{ad} cevaplıyor': '{ad} antwortet', '{konu} · {tur}': '{konu} · {tur}', 'Bu soruyu geç': 'Frage überspringen',
    'Cevabın': 'Deine Antwort', 'Kısa bir cevap': 'Eine kurze Antwort', 'Puanın': 'Deine Punkte', '1 hiç': '1 gar nicht', '10 çok': '10 sehr',
    'Önceki parçanın alt kenarı': 'Unterer Rand des Teils davor',
    'Sen üst parçayı çiz. Çizgilerin alt kenara kadar insin.': 'Zeichne den oberen Teil. Die Linien sollen bis zum unteren Rand gehen.',
    'Sen alt parçayı çiz. Şeritteki çizgilerden devam et.': 'Zeichne den unteren Teil. Führe die Linien aus dem Streifen weiter.',
    'Sen ortadaki parçayı çiz. Şeritten devam et, çizgilerin alt kenara kadar insin.': 'Zeichne einen mittleren Teil. Mach am Streifen weiter, die Linien sollen bis zum unteren Rand gehen.',
    'Çizim alanı': 'Zeichenfläche', 'İlk çizgide {s} saniye başlar': 'Mit dem ersten Strich starten {s} Sekunden', '{s} saniye': '{s} Sekunden', 'Süre bitti': 'Zeit ist um',
    'Cevap gizlendi.': 'Antwort versteckt.', 'Telefonu ver': 'Handy weitergeben', 'Sıra: {ad}': 'Dran: {ad}', 'Telefon bende': 'Ich hab das Handy',
    'Hepiniz ekrana bakın': 'Alle auf den Bildschirm',
    '{ad} çizimi': 'Zeichnung von {ad}', '{ad} çizimi, büyütmek için dokunun': 'Zeichnung von {ad}, zum Vergrößern tippen',
    'Üst: {ad}': 'Oben: {ad}', 'Alt: {ad}': 'Unten: {ad}', '{n}. {ad}': '{n}. {ad}',
    'Galeriye kaydedildi': 'In Galerie gespeichert', 'İzin verip tekrar dokunun': 'Erlauben und noch mal tippen', 'Kaydedilemedi, tekrar deneyin': 'Nicht gespeichert, nochmal tippen',
    'Çizimi kaydet': 'Zeichnung speichern', 'Çizimleri kaydet': 'Zeichnungen speichern', 'Kaydediliyor': 'Speichert', 'Arşivde': 'Im Archiv', 'Arşive ekle': 'Ins Archiv',
    'Bütün oyunu arşive kaydet': 'Ganzes Spiel archivieren',
    'Sonucu gör': 'Ergebnis ansehen', 'Sıradaki: {ad}': 'Als Nächstes: {ad}', 'Aynı kafada mısınız?': 'Seid ihr auf einer Wellenlänge?',
    'Çoğunluk aynı: 1 puan': 'Mehrheit gleich: 1 Punkt', 'Bu sefer değil': 'Diesmal nicht', 'Yakın: 1 puan': 'Nah dran: 1 Punkt', 'Aynı kafa: 2 puan': 'Gleiche Gedanken: 2 Punkte',
    'Büyütmek için dokunun': 'Zum Vergrößern tippen', 'Nasıl oldu?': 'Wie war es?', 'Şaheser': 'Meisterwerk', 'Fena değil': 'Nicht schlecht', 'Felaket': 'Katastrophe',
    'Aynı kafa': 'Gleich gedacht', 'Yakın': 'Nah dran', 'Hiç': 'Gar nicht',
    'Telepati seviyeniz': 'Euer Telepathie-Level', 'Yeniden oyna': 'Nochmal spielen', 'Gecenin en komiği hangisiydi? Dokunup seçin.': 'Was war am lustigsten? Tippt zum Wählen.',
    'Yükleniyor': 'Lädt', 'Arşiv bu cihazda açılamadı.': 'Das Archiv lässt sich hier nicht öffnen.', 'Soru sayısı: {n}': 'Fragen: {n}',
    'Arşiv boş. Bir turdan sonra Arşive ekle düğmesine dokunabilirsiniz.': 'Das Archiv ist leer. Nach einer Runde könnt ihr Ins Archiv tippen.',
    'Bütün arşiv silinsin mi? Bu geri alınamaz.': 'Das ganze Archiv löschen? Das lässt sich nicht rückgängig machen.', 'Silinemedi, tekrar deneyin': 'Nicht gelöscht, nochmal tippen',
    'Bütün arşivi sil': 'Ganzes Archiv löschen', 'Bu kayıt silinsin mi?': 'Diesen Eintrag löschen?', 'Kaydı sil': 'Eintrag löschen', 'Kayıt açılamadı.': 'Eintrag lässt sich nicht öffnen.',
    'Yeni konunun adı': 'Name des neuen Themas', '+ Yeni konu aç': '+ Neues Thema', 'Eklendi': 'Hinzugefügt',
    '"{ad}" konusu ve içindeki sorular silinsin mi?': 'Thema "{ad}" samt Fragen löschen?',
    'Sil: {metin}': 'Löschen: {metin}', 'Sil': 'Löschen', 'Konuyu sil': 'Thema löschen', 'Henüz soru yok': 'Noch keine Fragen',
    'Sorular ve konular': 'Fragen und Themen', 'Soru': 'Frage', 'Konu': 'Thema', 'Cevap şekli': 'Antwortart', 'Soruyu ekle': 'Frage hinzufügen',
    'Tek beyin, iki vücut': 'Ein Hirn, zwei Körper', 'Cümleleri birbirinize tamamlatıyorsunuz': 'Ihr beendet gegenseitig eure Sätze', 'Aynı frekanstasınız': 'Ihr seid auf einer Frequenz',
    'Arada bir hat kesiliyor': 'Ab und zu bricht die Leitung ab', 'Zıt kutuplar, güçlü çekim': 'Gegensätze ziehen sich an',
    'Biraz daha uzun bir soru yaz.': 'Schreib eine etwas längere Frage.', 'Soru en fazla 140 karakter olabilir.': 'Eine Frage darf höchstens 140 Zeichen haben.', 'Bu soru zaten var.': 'Diese Frage gibt es schon.',
    'Konu adı en az 2 karakter olsun.': 'Der Themenname braucht mindestens 2 Zeichen.', 'Konu adı en fazla 24 karakter olabilir.': 'Der Themenname darf höchstens 24 Zeichen haben.', 'Bu konu zaten var.': 'Dieses Thema gibt es schon.',
    'Oyundan çıkılsın mı? Arşive eklemediğiniz cevaplar silinir.': 'Spiel verlassen? Nicht archivierte Antworten werden gelöscht.', 'Oyuna dön': 'Zurück zum Spiel', 'Çık': 'Verlassen', 'Vazgeç': 'Abbrechen',
    'Kapat': 'Schließen', 'Büyütülmüş çizim': 'Vergrößerte Zeichnung'
  };
  const SOZLUK = { en: EN, de: DE };

  function T(metin, yer) {
    const m = (SOZLUK[dil] && SOZLUK[dil][metin]) || metin;
    return yer ? m.replace(/\{(\w+)\}/g, (x, k) => (k in yer ? yer[k] : x)) : m;
  }
  const dilAyarla = d => { if (DILLER.includes(d)) dil = d; };
  const dilAl = () => dil;

  // Kayıtlı dil, yoksa eski kullanıcıya Türkçe, yoksa telefon dili, o da desteklenmiyorsa İngilizce.
  function ilkDil(kayit, eskiKullanici, telefon) {
    if (kayit && DILLER.includes(kayit.ad)) return kayit.ad;
    if (eskiKullanici) return 'tr';
    const t = String(telefon || '').slice(0, 2).toLowerCase();
    return DILLER.includes(t) ? t : 'en';
  }

  return { T, DILLER, YEREL, SOZLUK, dilAyarla, dilAl, ilkDil };
});

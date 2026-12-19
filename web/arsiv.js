(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Arsiv = kur(kok);
})(this, function () {
  const AD = 'ayni-kafa';
  const SURUM = 1;
  let baglanti = null; // Promise<IDBDatabase>

  // Hata metni ya da null. Özet ve denetim saf işlevlerdir.
  function denetle(oyun) {
    if (!oyun || typeof oyun !== 'object') return 'oyun nesne olmalı';
    if (typeof oyun.id !== 'string' || !oyun.id) return 'id eksik';
    if (typeof oyun.tarih !== 'string' || !oyun.tarih) return 'tarih eksik';
    if (!Array.isArray(oyun.isimler) || !oyun.isimler.length) return 'isimler eksik';
    if (!Array.isArray(oyun.turlar)) return 'turlar eksik';
    return null;
  }
  const gecerliMi = oyun => denetle(oyun) === null;

  function ozetle(oyun) {
    return {
      id: oyun.id,
      tarih: oyun.tarih,
      mod: oyun.mod,
      isimler: oyun.isimler,
      yuzde: typeof oyun.yuzde === 'number' ? oyun.yuzde : null,
      adet: oyun.turlar.length,
    };
  }

  function ac() {
    if (baglanti) return baglanti;
    baglanti = new Promise((coz, red) => {
      const idb = typeof indexedDB === 'undefined' ? null : indexedDB;
      if (!idb) return red(new Error('IndexedDB yok'));
      let istek;
      try { istek = idb.open(AD, SURUM); } catch (e) { return red(e); }
      istek.onupgradeneeded = () => {
        const db = istek.result;
        if (!db.objectStoreNames.contains('oyun')) db.createObjectStore('oyun', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('ozet')) db.createObjectStore('ozet', { keyPath: 'id' });
      };
      istek.onsuccess = () => {
        const db = istek.result;
        const birak = () => { baglanti = null; };
        db.onversionchange = () => { db.close(); birak(); };
        db.onclose = birak;
        coz(db);
      };
      istek.onerror = () => red(istek.error || new Error('Açılamadı'));
      istek.onblocked = () => red(new Error('Veritabanı başka sekmede engelli'));
    });
    baglanti.catch(() => { baglanti = null; }); // sonraki çağrı yeniden denesin
    return baglanti;
  }

  // islem tamamlanınca çözülür; is(depo) sonucu döndürür, istek sonucu için sonuc.deger yazılır.
  function islem(depolar, yaz, is) {
    return ac().then(db => new Promise((coz, red) => {
      const sonuc = {};
      let tx;
      try {
        tx = db.transaction(depolar, yaz ? 'readwrite' : 'readonly');
        tx.oncomplete = () => coz(sonuc.deger);
        tx.onabort = () => red(tx.error || new Error('İşlem iptal edildi'));
        tx.onerror = () => red(tx.error || new Error('İşlem hatası'));
        is(tx, sonuc);
      } catch (e) {
        try { tx && tx.abort(); } catch (_) { /* zaten bitmiş */ }
        red(e);
      }
    }));
  }

  function kaydet(oyun) {
    const hata = denetle(oyun);
    if (hata) return Promise.reject(new Error('Geçersiz kayıt: ' + hata));
    return islem(['oyun', 'ozet'], true, tx => {
      tx.objectStore('oyun').put(oyun);
      tx.objectStore('ozet').put(ozetle(oyun));
    });
  }

  function liste() {
    return islem(['ozet'], false, (tx, s) => {
      tx.objectStore('ozet').getAll().onsuccess = e => {
        s.deger = e.target.result.sort((a, b) => (a.tarih < b.tarih ? 1 : a.tarih > b.tarih ? -1 : 0));
      };
    }).then(l => l || []);
  }

  function getir(id) {
    return islem(['oyun'], false, (tx, s) => {
      tx.objectStore('oyun').get(id).onsuccess = e => { s.deger = e.target.result || null; };
    }).then(o => o || null);
  }

  function sil(id) {
    return islem(['oyun', 'ozet'], true, tx => {
      tx.objectStore('oyun').delete(id);
      tx.objectStore('ozet').delete(id);
    });
  }

  function hepsiniSil() {
    return islem(['oyun', 'ozet'], true, tx => {
      tx.objectStore('oyun').clear();
      tx.objectStore('ozet').clear();
    });
  }

  return { kaydet, liste, getir, sil, hepsiniSil, ozetle, gecerliMi };
});

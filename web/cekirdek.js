(function (kok, kur) {
  if (typeof module === 'object' && module.exports) module.exports = kur();
  else kok.Cekirdek = kur();
})(this, function () {
  const rastgele = (dizi, rng) => dizi[Math.floor(rng() * dizi.length)];

  // gorulen: eskiden yeniye sıralı kimlikler. kullanilan: bu oyunda çıkanlar.
  function soruSec(sorular, gorulen, kullanilan, tur, rng) {
    const kalan = sorular.filter(q => !kullanilan.includes(q.id));
    const ayniTur = kalan.filter(q => q.tur === tur);
    const havuz = ayniTur.length ? ayniTur : kalan;
    if (!havuz.length) return null;
    const yeni = havuz.filter(q => !gorulen.includes(q.id));
    const ozel = yeni.filter(q => q.ozel);
    if (ozel.length) return rastgele(ozel, rng);
    if (yeni.length) return rastgele(yeni, rng);
    return havuz.reduce((a, b) => gorulen.indexOf(b.id) < gorulen.indexOf(a.id) ? b : a);
  }

  function turSirasi(rng) {
    const t = ['kelime', 'kelime', 'kelime', 'cizim', 'cizim', 'birlikte', 'hangimiz', 'hangimiz', 'skala', 'skala'];
    for (let i = t.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [t[i], t[j]] = [t[j], t[i]];
    }
    return t;
  }

  function otomatikPuan(tur, a, b) {
    if (tur === 'hangimiz') return a === b ? 2 : 0;
    if (tur === 'skala') {
      const fark = Math.abs(a - b);
      return fark <= 1 ? 2 : fark <= 3 ? 1 : 0;
    }
    return null;
  }

  function yuzde(puanlar) {
    if (!puanlar.length) return 0;
    return Math.round(puanlar.reduce((a, b) => a + b, 0) / (puanlar.length * 2) * 100);
  }

  function seviye(y) {
    if (y >= 100) return 'Tek beyin, iki vücut';
    if (y >= 75) return 'Cümleleri birbirinize tamamlatıyorsunuz';
    if (y >= 50) return 'Aynı frekanstasınız';
    if (y >= 25) return 'Arada bir hat kesiliyor';
    return 'Zıt kutuplar, güçlü çekim';
  }

  const sade = m => m.trim().replace(/\s+/g, ' ');
  function soruDenetle(sorular, metin) {
    const m = sade(metin);
    if (m.length < 3) return { hata: 'Biraz daha uzun bir soru yaz.' };
    if (m.length > 140) return { hata: 'Soru en fazla 140 karakter olabilir.' };
    const kucuk = m.toLocaleLowerCase('tr');
    if (sorular.some(q => q.metin.toLocaleLowerCase('tr') === kucuk)) return { hata: 'Bu soru zaten var.' };
    return { metin: m };
  }

  // olc: yazının genişliğini veren işlev. Sığmayan uzun kelimeler harften bölünür.
  function satirlaraBol(metin, olc, genislik) {
    const satirlar = [];
    let satir = '';
    for (let kelime of metin.split(' ')) {
      const aday = satir ? satir + ' ' + kelime : kelime;
      if (olc(aday) <= genislik) { satir = aday; continue; }
      if (satir) satirlar.push(satir);
      while (olc(kelime) > genislik && kelime.length > 1) {
        let n = kelime.length - 1;
        while (n > 1 && olc(kelime.slice(0, n)) > genislik) n--;
        satirlar.push(kelime.slice(0, n));
        kelime = kelime.slice(n);
      }
      satir = kelime;
    }
    if (satir) satirlar.push(satir);
    return satirlar;
  }

  return { satirlaraBol, soruSec, turSirasi, otomatikPuan, yuzde, seviye, soruDenetle };
});

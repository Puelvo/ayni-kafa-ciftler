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

  // 2-5 kişilik puan: hangimiz için çoğunluk, skala için en uç iki cevabın farkı.
  function grupPuani(tur, cevaplar) {
    if (tur === 'hangimiz') {
      const en = Math.max(...cevaplar.map(c => cevaplar.filter(x => x === c).length));
      return en === cevaplar.length ? 2 : en * 2 > cevaplar.length ? 1 : 0;
    }
    if (tur === 'skala') {
      const fark = Math.max(...cevaplar) - Math.min(...cevaplar);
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

  function konuDenetle(konular, ad) {
    const a = sade(ad);
    if (a.length < 2) return { hata: 'Konu adı en az 2 karakter olsun.' };
    if (a.length > 24) return { hata: 'Konu adı en fazla 24 karakter olabilir.' };
    const kucuk = a.toLocaleLowerCase('tr');
    if (konular.some(k => sade(k.ad).toLocaleLowerCase('tr') === kucuk)) return { hata: 'Bu konu zaten var.' };
    return { ad: a };
  }

  // Konusuz eski sorular 'ozel' konusuna alınır. Girdiler değişmez.
  function ozelleriTasi(ozeller, ozelKonular) {
    const yeni = ozeller.map(q => q.konu ? q : { ...q, konu: 'ozel' });
    const konular = ozelKonular.slice();
    if (yeni.some((q, i) => q !== ozeller[i]) && !konular.some(k => k.id === 'ozel')) konular.push({ id: 'ozel', ad: 'Kendi sorularımız' });
    return { ozeller: yeni, ozelKonular: konular };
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

  return { satirlaraBol, soruSec, turSirasi, grupPuani, yuzde, seviye, soruDenetle, konuDenetle, ozelleriTasi };
});

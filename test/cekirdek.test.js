const test = require('node:test');
const assert = require('node:assert');
const C = require('../web/cekirdek.js');
const ilk = () => 0;
const s = (id, tur = 'kelime', ozel = false) => ({ id, tur, metin: id, ozel });

const IKILI = ['Ozan', 'Ece'];
const gor = (...ids) => ids.reduce((g, id, i) => C.gunlugeYaz(g, IKILI, id, i + 1), {});
const sec = (sorular, gunluk, kullanilan = [], tur = 'kelime', isimler = IKILI) => C.soruSec(sorular, gunluk, isimler, kullanilan, tur, ilk);

test('görülmemiş soru önce gelir', () => {
  assert.equal(sec([s('a'), s('b')], gor('a')).id, 'b');
});
test('görülmemiş özel soru hazır sorudan önce gelir', () => {
  assert.equal(sec([s('a'), s('b', 'kelime', true)], {}).id, 'b');
});
test('hepsi görüldüyse en eski görülen gelir', () => {
  assert.equal(sec([s('a'), s('b')], gor('b', 'a')).id, 'b');
});
test('çeşitte yeni soru kalmadıysa görülmüş yerine başka çeşitten yeni soru gelir', () => {
  assert.equal(sec([s('a'), s('c', 'cizim')], gor('a')).id, 'c');
});
test('çeşit bitince başka çeşide geçer, hiç yoksa null', () => {
  assert.equal(sec([s('a'), s('c', 'cizim')], {}, ['a']).id, 'c');
  assert.equal(sec([s('a')], {}, ['a']), null);
});
test('günlük isme bağlı: başka oyunculara etkisi yok, sıra ve yazım fark etmez', () => {
  const g = gor('a');
  assert.equal(sec([s('a'), s('b')], g, [], 'kelime', ['Ali', 'Can']).id, 'a');
  assert.equal(sec([s('a'), s('b')], g, [], 'kelime', [' ece', 'OZAN ']).id, 'b');
  assert.deepEqual(Object.keys(C.gunlugeYaz(C.gunlugeYaz({}, ['İrem  Su'], 'a', 1), ['irem su'], 'b', 2)), ['irem su']);
});
test('herkesin gördüğü yerine yalnızca bir kişinin gördüğü gelir', () => {
  const g = C.gunlugeYaz(gor('a'), ['Ozan', 'Can'], 'b', 99);
  assert.equal(sec([s('a'), s('b')], g).id, 'b');
});
test('gunlugeYaz girdiyi değiştirmez', () => {
  const g = gor('a'); C.gunlugeYaz(g, IKILI, 'b', 5);
  assert.deepEqual(Object.keys(g.ozan), ['a']);
});
test('1.7 listesi iki isme de sırasıyla taşınır, boş isim yazılmaz', () => {
  assert.deepEqual(C.eskiListeyiTasi(['x', 'y'], ['Ozan', 'Ece']), { ozan: { x: 1, y: 2 }, ece: { x: 1, y: 2 } });
  assert.deepEqual(C.eskiListeyiTasi(['x'], ['', '']), {});
});
test('gerçek sorularla: 216 soru bitmeden tekrar yok, 21 oyun', () => {
  const S = require('../web/sorular.js');
  let g = {}, zaman = 0; const cikan = [];
  for (let oyun = 0; oyun < 21; oyun++) {
    const kullanilan = [];
    for (const tur of C.turSirasi(Math.random)) {
      const q = C.soruSec(S, g, IKILI, kullanilan, tur, Math.random);
      kullanilan.push(q.id); cikan.push(q.id); g = C.gunlugeYaz(g, IKILI, q.id, ++zaman);
    }
  }
  assert.equal(new Set(cikan).size, 210);
});
test('iki oyuncuda puan', () => {
  assert.equal(C.grupPuani('hangimiz', [1, 1]), 2);
  assert.equal(C.grupPuani('hangimiz', [0, 1]), 0);
  assert.deepEqual([5, 6, 7, 8, 9].map(b => C.grupPuani('skala', [5, b])), [2, 2, 1, 1, 0]);
  assert.deepEqual([4, 3, 2, 1].map(b => C.grupPuani('skala', [5, b])), [2, 1, 1, 0]);
  assert.equal(C.grupPuani('kelime', ['x', 'x']), null);
});
test('yüzde ve seviye', () => {
  assert.equal(C.yuzde([]), 0);
  assert.equal(C.yuzde([2, 1, 0]), 50);
  assert.equal(C.yuzde([2, 2]), 100);
  for (const y of [0, 24, 25, 50, 75, 99, 100]) assert.ok(C.seviye(y).length > 3);
});
test('on turun çeşit dağılımı', () => {
  const t = C.turSirasi(Math.random);
  const say = x => t.filter(y => y === x).length;
  assert.deepEqual(['kelime', 'cizim', 'birlikte', 'hangimiz', 'skala'].map(say), [3, 2, 1, 2, 2]);
});
test('soru denetimi', () => {
  assert.ok(C.soruDenetle([], '  a ').hata);
  assert.ok(C.soruDenetle([], 'a'.repeat(141)).hata);
  assert.ok(C.soruDenetle([s('İlk film?')], 'ilk FİLM?').hata);
  assert.equal(C.soruDenetle([], '  İlk   film? ').metin, 'İlk film?');
});
test('yazı satırlara bölünür, uzun kelime taşmaz', () => {
  const olc = s => s.length;
  assert.deepEqual(C.satirlaraBol('bir iki üç', olc, 7), ['bir iki', 'üç']);
  assert.deepEqual(C.satirlaraBol('a bbbbbbb', olc, 3), ['a', 'bbb', 'bbb', 'b']);
});
test('konu denetimi: sınırlar', () => {
  assert.equal(C.konuDenetle([], ' a ').hata, 'Konu adı en az 2 karakter olsun.');
  assert.equal(C.konuDenetle([], '').hata, 'Konu adı en az 2 karakter olsun.');
  assert.equal(C.konuDenetle([], 'ab').ad, 'ab');
  assert.equal(C.konuDenetle([], 'a'.repeat(24)).ad, 'a'.repeat(24));
  assert.equal(C.konuDenetle([], 'a'.repeat(25)).hata, 'Konu adı en fazla 24 karakter olabilir.');
});
test('konu denetimi: boşluk sadeleşir, aynı ad Türkçe küçük harfle yakalanır', () => {
  assert.equal(C.konuDenetle([], '  Yaz   tatili ').ad, 'Yaz tatili');
  assert.equal(C.konuDenetle([{ id: 'k', ad: 'Işık İzi' }], ' ışık  izi').hata, 'Bu konu zaten var.');
  assert.equal(C.konuDenetle([{ id: 'k', ad: 'IŞIK' }], 'ışık').hata, 'Bu konu zaten var.');
  assert.equal(C.konuDenetle([{ id: 'k', ad: 'Film' }], 'Filmler').ad, 'Filmler');
});
test('özelleri taşı: konusuzlar ozel konusuna girer, girdi değişmez', () => {
  const ozeller = [{ id: 'o1', tur: 'kelime', metin: 'x', ozel: true }, { id: 'o2', konu: 'konu5', tur: 'kelime', metin: 'y', ozel: true }];
  const konular = [{ id: 'konu5', ad: 'Benim' }];
  const kopya = JSON.stringify([ozeller, konular]);
  const r = C.ozelleriTasi(ozeller, konular);
  assert.equal(JSON.stringify([ozeller, konular]), kopya);
  assert.equal(r.ozeller[0].konu, 'ozel');
  assert.equal(r.ozeller[1].konu, 'konu5');
  assert.deepEqual(r.ozelKonular, [{ id: 'konu5', ad: 'Benim' }, { id: 'ozel', ad: 'Kendi sorularımız' }]);
});
test('özelleri taşı: konusuz soru yoksa ozel konusu eklenmez, kayıp konuya karışılmaz', () => {
  const ozeller = [{ id: 'o2', konu: 'silinmis', tur: 'kelime', metin: 'y', ozel: true }];
  assert.deepEqual(C.ozelleriTasi(ozeller, []), { ozeller, ozelKonular: [] });
  assert.deepEqual(C.ozelleriTasi([], []), { ozeller: [], ozelKonular: [] });
});
test('özelleri taşı: ozel konusu varsa tekrarlanmaz, ikinci çalıştırma aynı sonucu verir', () => {
  const ozeller = [{ id: 'o1', tur: 'kelime', metin: 'x', ozel: true }];
  assert.equal(C.ozelleriTasi(ozeller, [{ id: 'ozel', ad: 'Kendi sorularımız' }]).ozelKonular.length, 1);
  const bir = C.ozelleriTasi(ozeller, []);
  assert.deepEqual(C.ozelleriTasi(bir.ozeller, bir.ozelKonular), bir);
});
test('grupPuani hangimiz: hepsi aynı 2, yarıdan çoğu 1, yoksa 0', () => {
  assert.equal(C.grupPuani('hangimiz', [0, 0]), 2);
  assert.equal(C.grupPuani('hangimiz', [1, 1, 1]), 2);
  assert.equal(C.grupPuani('hangimiz', [0, 0, 1]), 1);
  assert.equal(C.grupPuani('hangimiz', [0, 1, 0, 0]), 1);
  assert.equal(C.grupPuani('hangimiz', [0, 0, 1, 1]), 0);
  assert.equal(C.grupPuani('hangimiz', [2, 2, 2, 2, 2]), 2);
  assert.equal(C.grupPuani('hangimiz', [0, 0, 0, 1, 2]), 1);
  assert.equal(C.grupPuani('hangimiz', [0, 0, 1, 1, 2]), 0);
  assert.equal(C.grupPuani('hangimiz', [0, 1, 2]), 0);
});
test('grupPuani skala: en büyük ile en küçüğün farkına bakar', () => {
  assert.deepEqual([5, 6, 7, 8, 9].map(b => C.grupPuani('skala', [5, 5, b])), [2, 2, 1, 1, 0]);
  assert.deepEqual([[3, 4, 3, 4, 4], [3, 5, 4, 4, 4], [2, 5, 4, 4, 4], [1, 5, 4, 4, 4]].map(c => C.grupPuani('skala', c)), [2, 1, 1, 0]);
  assert.equal(C.grupPuani('skala', [4, 5, 6, 5]), 1);
});
test('grupPuani: kelime, cizim, birlikte null', () => {
  for (const t of ['kelime', 'cizim', 'birlikte']) assert.equal(C.grupPuani(t, ['a', 'b', 'c']), null);
});

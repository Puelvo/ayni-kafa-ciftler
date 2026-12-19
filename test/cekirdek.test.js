const test = require('node:test');
const assert = require('node:assert');
const C = require('../web/cekirdek.js');
const ilk = () => 0;
const s = (id, tur = 'kelime', ozel = false) => ({ id, tur, metin: id, ozel });

test('görülmemiş soru önce gelir', () => {
  assert.equal(C.soruSec([s('a'), s('b')], ['a'], [], 'kelime', ilk).id, 'b');
});
test('görülmemiş özel soru hazır sorudan önce gelir', () => {
  assert.equal(C.soruSec([s('a'), s('b', 'kelime', true)], [], [], 'kelime', ilk).id, 'b');
});
test('hepsi görüldüyse en eski görülen gelir', () => {
  assert.equal(C.soruSec([s('a'), s('b')], ['b', 'a'], [], 'kelime', ilk).id, 'b');
});
test('çeşit bitince başka çeşide geçer, hiç yoksa null', () => {
  assert.equal(C.soruSec([s('a'), s('c', 'cizim')], [], ['a'], 'kelime', ilk).id, 'c');
  assert.equal(C.soruSec([s('a')], [], ['a'], 'kelime', ilk), null);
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

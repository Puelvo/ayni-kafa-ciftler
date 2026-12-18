const test = require('node:test');
const assert = require('node:assert');
const C = require('../web/cekirdek.js');
const SORULAR = require('../web/sorular.js');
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
test('otomatik puan', () => {
  assert.equal(C.otomatikPuan('hangimiz', 1, 1), 2);
  assert.equal(C.otomatikPuan('hangimiz', 0, 1), 0);
  assert.deepEqual([5, 6, 7, 8, 9].map(b => C.otomatikPuan('skala', 5, b)), [2, 2, 1, 1, 0]);
  assert.equal(C.otomatikPuan('kelime', 'x', 'x'), null);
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
test('216 soru, tekrar yok, her konu bir oyunu doldurur', () => {
  assert.equal(SORULAR.length, 216);
  for (const k of SORULAR.KONULAR) assert.deepEqual(['kelime', 'cizim', 'hangimiz', 'skala', 'birlikte'].map(t => SORULAR.filter(q => q.konu === k.id && q.tur === t).length), [8, 4, 4, 4, 4], k.ad);
  assert.equal(new Set(SORULAR.map(q => q.id)).size, 216);
  assert.equal(new Set(SORULAR.map(q => q.metin)).size, 216);
  for (const q of SORULAR) assert.ok(!C.soruDenetle([], q.metin).hata, q.metin);
});
test('yazı satırlara bölünür, uzun kelime taşmaz', () => {
  const olc = s => s.length;
  assert.deepEqual(C.satirlaraBol('bir iki üç', olc, 7), ['bir iki', 'üç']);
  assert.deepEqual(C.satirlaraBol('a bbbbbbb', olc, 3), ['a', 'bbb', 'bbb', 'b']);
});

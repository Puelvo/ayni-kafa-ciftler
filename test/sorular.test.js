const test = require('node:test');
const assert = require('node:assert');
const S = require('../web/sorular.js');
const K = S.KONULAR;
const TURLER = ['kelime', 'cizim', 'hangimiz', 'skala', 'birlikte'];
const EN_AZ = { kelime: 8, cizim: 4, hangimiz: 4, skala: 4, birlikte: 4 };

test('kimlikler ve metinler benzersiz', () => {
  assert.equal(new Set(S.map(q => q.id)).size, S.length);
  assert.equal(new Set(S.map(q => q.metin)).size, S.length);
});
test('her metin 3-140 karakter, tür geçerli, ozel false', () => {
  for (const q of S) {
    assert.ok(q.metin.length >= 3 && q.metin.length <= 140, q.id);
    assert.ok(TURLER.includes(q.tur), q.id);
    assert.equal(q.ozel, false);
  }
});
test('konular benzersiz, soruların konusu var', () => {
  const idler = new Set(K.map(k => k.id));
  assert.equal(idler.size, K.length);
  for (const q of S) assert.ok(idler.has(q.konu), q.id);
});
test('soru biçimleri: hangimiz kim, skala ne kadar, çizim çiz., birlikte çizin.', () => {
  for (const q of S) {
    if (q.tur === 'hangimiz') assert.match(q.metin, /\bkim/i, q.id);
    if (q.tur === 'skala') assert.match(q.metin, /ne kadar/i, q.id);
    if (q.tur === 'cizim') assert.ok(q.metin.endsWith('çiz.'), q.id);
    if (q.tur === 'birlikte') assert.ok(q.metin.endsWith('çizin.'), q.id);
  }
});
test('her konuda en az sayılar var', () => {
  assert.equal(K.length, 9);
  for (const k of K) for (const t of TURLER) {
    const n = S.filter(q => q.konu === k.id && q.tur === t).length;
    assert.ok(n >= EN_AZ[t], k.id + ' ' + t + ' ' + n);
  }
});

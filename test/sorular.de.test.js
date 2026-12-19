const test = require('node:test');
const assert = require('node:assert');
const SORULAR = require('../web/sorular.js');
const DE = require('../web/sorular.de.js');

const metinler = DE.sorular;
const kimlikler = Object.keys(metinler);

test('kimlik kümesi sorular.js ile birebir aynı', () => {
  const beklenen = SORULAR.map(q => q.id).sort();
  assert.deepStrictEqual([...kimlikler].sort(), beklenen);
  assert.deepStrictEqual(Object.keys(DE.konular).sort(), SORULAR.KONULAR.map(k => k.id).sort());
});

test('boş ya da 140 karakteri aşan metin yok', () => {
  for (const id of kimlikler) {
    const m = metinler[id];
    assert.ok(typeof m === 'string' && m.trim().length > 0, id + ' boş');
    assert.ok(m.length <= 140, id + ' uzun: ' + m.length);
  }
});

test('metinler benzersiz', () => {
  const gorulen = new Map();
  for (const id of kimlikler) {
    const m = metinler[id].toLowerCase();
    assert.ok(!gorulen.has(m), id + ' = ' + gorulen.get(m));
    gorulen.set(m, id);
  }
});

test('konu adları en fazla 20 karakter', () => {
  for (const [id, ad] of Object.entries(DE.konular)) {
    assert.ok(ad.trim() && ad.length <= 20, id + ': ' + ad);
  }
});

test('tür başlangıç biçimleri', () => {
  for (const q of SORULAR) {
    const m = metinler[q.id];
    if (q.tur === 'hangimiz') assert.match(m, /^(Wer|Wem|Wen|Wessen) /, q.id);
    if (q.tur === 'skala') assert.match(m, /^Wie /, q.id);
    if (q.tur === 'cizim') assert.match(m, /^Zeichne\b/, q.id);
    if (q.tur === 'birlikte') assert.match(m, /^Zeichnet\b/, q.id);
  }
});

test('Du-Form, kein Sie; Türkçeye özgü harf yok', () => {
  for (const id of kimlikler) {
    assert.doesNotMatch(metinler[id], /[ğışçİ]/, id);
    assert.doesNotMatch(metinler[id], /\b(Sie|Ihnen|Ihr)\b/, id);
  }
  for (const ad of Object.values(DE.konular)) assert.doesNotMatch(ad, /[ğışçİ]/);
});

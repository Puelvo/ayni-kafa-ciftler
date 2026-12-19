'use strict';
const test = require('node:test');
const assert = require('node:assert');
const SORULAR = require('../web/sorular.js');
const EN = require('../web/sorular.en.js');
const KONULAR = SORULAR.KONULAR;

const turOf = (id) => id.split('-')[1].replace(/\d+$/, '');
const kayit = SORULAR.map((q) => ({ q, en: EN.sorular[q.id] }));

test('id sets match exactly', () => {
  const beklenen = SORULAR.map((q) => q.id).sort();
  assert.deepStrictEqual(Object.keys(EN.sorular).sort(), beklenen);
  assert.deepStrictEqual(Object.keys(EN.konular).sort(), KONULAR.map((k) => k.id).sort());
});

test('no empty or overlong text', () => {
  for (const { q, en } of kayit) {
    assert.ok(typeof en === 'string' && en.trim().length > 0, q.id);
    assert.ok(en.length <= 140, `${q.id} too long`);
  }
  for (const k of KONULAR) assert.ok(EN.konular[k.id].trim().length > 0, k.id);
});

test('texts are unique', () => {
  const gorulen = new Map();
  for (const { q, en } of kayit) {
    const anahtar = en.toLowerCase();
    assert.ok(!gorulen.has(anahtar), `${q.id} duplicates ${gorulen.get(anahtar)}`);
    gorulen.set(anahtar, q.id);
  }
});

test('type openings', () => {
  for (const { q, en } of kayit) {
    const tur = turOf(q.id);
    if (tur === 'hangimiz') assert.match(en, /^Who\b.*\?$/, q.id);
    if (tur === 'skala') assert.match(en, /^How\b.*\?$/, q.id);
    if (tur === 'cizim' || tur === 'birlikte') assert.match(en, /^Draw\b/, q.id);
  }
});

test('no Turkish-specific letters', () => {
  const tr = /[ğışçöüİĞŞÇÖÜ]/;
  for (const { q, en } of kayit) assert.ok(!tr.test(en), q.id);
  for (const k of KONULAR) assert.ok(!tr.test(EN.konular[k.id]), k.id);
});

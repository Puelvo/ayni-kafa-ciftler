const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const D = require('../web/diller.js');
const C = require('../web/cekirdek.js');

const oku = ad => fs.readFileSync(path.join(__dirname, '..', 'web', ad), 'utf8');
// Kaynaktaki T('...') sabitleri ve index.html'deki data-t / data-ta yazıları.
const kaynak = [...oku('oyun.js').matchAll(/\bT\('((?:[^'\\]|\\.)*)'/g)].map(m => m[1].replace(/\\'/g, "'"));
const html = [...oku('index.html').matchAll(/data-ta?="([^"]*)"/g)].map(m => m[1]);
// Çekirdekten dönen Türkçe metinler.
const cekirdek = new Set();
for (const y of [0, 30, 50, 80, 100]) cekirdek.add(C.seviye(y));
for (const m of ['', 'ab', 'x'.repeat(141)]) cekirdek.add(C.soruDenetle([], m).hata);
cekirdek.add(C.soruDenetle([{ metin: 'aynı soru' }], 'Aynı soru').hata);
for (const a of ['', 'x'.repeat(25)]) cekirdek.add(C.konuDenetle([], a).hata);
cekirdek.add(C.konuDenetle([{ ad: 'Yemek' }], 'yemek').hata);
const hepsi = [...new Set([...kaynak, ...html, ...cekirdek])];
const yerTutucular = m => (m.match(/\{\w+\}/g) || []).sort().join();

test('kaynakta çevrilecek yazılar bulundu', () => {
  assert.ok(kaynak.length > 100);
  assert.ok(html.length >= 6);
  assert.ok(cekirdek.size >= 11 && ![...cekirdek].includes(undefined));
});

for (const dil of ['en', 'de']) {
  test(`${dil}: bütün yazıların çevirisi var ve boş değil`, () => {
    const eksik = hepsi.filter(m => !D.SOZLUK[dil][m] || !D.SOZLUK[dil][m].trim());
    assert.deepEqual(eksik, []);
  });
  test(`${dil}: yer tutucular Türkçeyle aynı`, () => {
    const bozuk = hepsi.filter(m => yerTutucular(m) !== yerTutucular(D.SOZLUK[dil][m] || ''));
    assert.deepEqual(bozuk, []);
  });
  test(`${dil}: sözlükte kullanılmayan anahtar yok`, () => {
    const fazla = Object.keys(D.SOZLUK[dil]).filter(m => !hepsi.includes(m));
    assert.deepEqual(fazla, []);
  });
}

test('T: eksik çeviri Türkçe döner, yer tutucu doldurulur', () => {
  D.dilAyarla('de');
  assert.equal(D.T('Sıra: {ad}', { ad: 'Ali' }), 'Dran: Ali');
  assert.equal(D.T('Olmayan bir yazı'), 'Olmayan bir yazı');
  D.dilAyarla('tr');
  assert.equal(D.T('Sıra: {ad}', { ad: 'Ali' }), 'Sıra: Ali');
  D.dilAyarla('xx');
  assert.equal(D.dilAl(), 'tr');
});

test('başlangıç dili kuralı', () => {
  assert.equal(D.ilkDil({ ad: 'de' }, true, 'en-US'), 'de');
  assert.equal(D.ilkDil(null, true, 'de-DE'), 'tr');
  assert.equal(D.ilkDil(null, false, 'de-DE'), 'de');
  assert.equal(D.ilkDil(null, false, 'tr'), 'tr');
  assert.equal(D.ilkDil(null, false, 'fr-FR'), 'en');
  assert.equal(D.ilkDil({ ad: 'xx' }, false, undefined), 'en');
});

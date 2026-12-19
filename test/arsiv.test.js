const test = require('node:test');
const assert = require('node:assert');

const oyunYap = (id, tarih, ek) => ({ id, tarih, mod: 'cift', isimler: ['A', 'B'], yuzde: 80, turlar: [{}, {}, {}], ...ek });

// Yalnızca arsiv.js'in kullandığı parçalar: open, createObjectStore, transaction, put/get/getAll/delete/clear.
function sahteIdb(dolu) {
  const veri = { oyun: new Map(), ozet: new Map() };
  let kayitDb = false;
  const istek = (tx, f) => {
    const r = { result: undefined };
    queueMicrotask(() => { r.result = f(); r.onsuccess && r.onsuccess({ target: r }); });
    return r;
  };
  const db = {
    objectStoreNames: { contains: n => kayitDb && n in veri },
    createObjectStore() {},
    close() {},
    transaction(adlar) {
      const tx = { yazilan: [] };
      let iptal = false;
      tx.abort = () => { iptal = true; };
      tx.objectStore = ad => ({
        put: d => istek(tx, () => { if (dolu) { iptal = true; tx.error = new Error('QuotaExceeded'); } else tx.yazilan.push(() => veri[ad].set(d.id, structuredClone(d))); }),
        get: id => istek(tx, () => veri[ad].get(id)),
        getAll: () => istek(tx, () => [...veri[ad].values()]),
        delete: id => istek(tx, () => { tx.yazilan.push(() => veri[ad].delete(id)); }),
        clear: () => istek(tx, () => { tx.yazilan.push(() => veri[ad].clear()); }),
      });
      setTimeout(() => {
        if (iptal) return tx.onabort && tx.onabort();
        tx.yazilan.forEach(f => f());
        tx.oncomplete && tx.oncomplete();
      }, 5);
      return tx;
    },
  };
  return { veri, open() {
    const r = {};
    setTimeout(() => { kayitDb = false; r.result = db; r.onupgradeneeded && r.onupgradeneeded(); kayitDb = true; r.onsuccess && r.onsuccess(); }, 0);
    return r;
  } };
}

function yukle(idb) {
  delete require.cache[require.resolve('../web/arsiv.js')];
  if (idb) globalThis.indexedDB = idb; else delete globalThis.indexedDB;
  return require('../web/arsiv.js');
}

test('ozetle ve gecerliMi', () => {
  const A = yukle(null);
  assert.deepStrictEqual(A.ozetle(oyunYap('x', 't', { yuzde: undefined })), { id: 'x', tarih: 't', mod: 'cift', isimler: ['A', 'B'], yuzde: null, adet: 3 });
  assert.ok(A.gecerliMi(oyunYap('x', 't')));
  for (const k of ['id', 'tarih', 'isimler', 'turlar']) assert.ok(!A.gecerliMi({ ...oyunYap('x', 't'), [k]: 5 }), k);
  assert.ok(!A.gecerliMi(null));
});

test('indexedDB yokken çağrılar reddedilir', async () => {
  const A = yukle(null);
  await assert.rejects(A.liste());
  await assert.rejects(A.kaydet(oyunYap('x', 't')));
  await assert.rejects(A.kaydet({}), /Geçersiz/);
});

test('uçtan uca', async () => {
  const A = yukle(sahteIdb());
  await A.kaydet(oyunYap('a', '2026-01-01'));
  await A.kaydet(oyunYap('b', '2026-03-01'));
  await A.kaydet(oyunYap('a', '2026-02-01', { yuzde: 10 })); // üstüne yazma
  const l = await A.liste();
  assert.deepStrictEqual(l.map(o => o.id), ['b', 'a']);
  assert.strictEqual(l[1].yuzde, 10);
  assert.ok(!('turlar' in l[0]));
  assert.strictEqual((await A.getir('a')).yuzde, 10);
  assert.strictEqual(await A.getir('yok'), null);
  await A.sil('b');
  assert.deepStrictEqual((await A.liste()).map(o => o.id), ['a']);
  assert.strictEqual(await A.getir('b'), null);
  await A.hepsiniSil();
  assert.deepStrictEqual(await A.liste(), []);
});

test('işlem iptalinde reddeder', async () => {
  const A = yukle(sahteIdb(true));
  await assert.rejects(A.kaydet(oyunYap('a', 't')), /Quota/);
});

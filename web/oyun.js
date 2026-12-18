(function () {
  const C = window.Cekirdek;
  const TURLER = { kelime: 'Tek kelime', cizim: 'Çizim', hangimiz: 'Hangimiz?', skala: '1-10' };
  const ekran = document.getElementById('ekran');
  const cikis = document.getElementById('cikis');
  const buyuk = document.getElementById('buyuk');
  const RENKLER = [['Siyah', '#1C1B3A'], ['Kırmızı', '#E5383B'], ['Sarı', '#FFC300'], ['Yeşil', '#2BA84A'], ['Mavi', '#2176FF']];

  // --- kayıt ---
  const oku = (ad, yedek) => { try { return JSON.parse(localStorage.getItem(ad)) || yedek; } catch (e) { return yedek; } };
  const yaz = (ad, deger) => { try { localStorage.setItem(ad, JSON.stringify(deger)); } catch (e) { /* kayıt olmadan da oynanır */ } };
  let isimler = oku('isimler', ['', '']);
  let ozeller = oku('ozeller', []);
  let gorulen = oku('gorulen', []);
  const hepsi = () => window.SORULAR.concat(ozeller);
  const konuListesi = () => window.KONULAR.concat(ozeller.length ? { id: 'ozel', ad: 'Kendi sorularımız' } : []);
  let secili = oku('konular', null) || window.KONULAR.map(k => k.id).concat('ozel');
  const konusu = q => q.ozel ? 'ozel' : q.konu;
  const secilenSorular = () => hepsi().filter(q => secili.includes(konusu(q)));
  const konuAdi = q => konuListesi().find(k => k.id === konusu(q)).ad;

  let oyun = null;      // null: oyun yok
  let konum = 'giris';
  let zamanlayici = null;

  // --- yardımcılar ---
  function h(ad, oz, ...cocuk) {
    const e = document.createElement(ad);
    for (const [k, v] of Object.entries(oz || {})) {
      if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    e.append(...cocuk.flat().filter(c => c != null));
    return e;
  }
  function goster(sinif, ...icerik) {
    clearInterval(zamanlayici);
    document.body.className = sinif;
    ekran.replaceChildren(...icerik.filter(Boolean));
    window.scrollTo(0, 0);
    ekran.querySelectorAll('.tek').forEach(sigdir);
  }
  // Uzun isim alt satıra geçmesin: sığana kadar yazısı küçülür.
  function sigdir(e) {
    let boy = parseFloat(getComputedStyle(e).fontSize);
    while (e.scrollWidth > e.clientWidth && boy > 9) e.style.fontSize = --boy + 'px';
  }
  const dugme = (yazi, is, ek = '') => h('button', { class: 'dugme ' + ek, onclick: is }, yazi);

  // Oyunun işareti: iki baş yaklaştıkça ortadaki yeşil büyür.
  function venn(oran) {
    const ns = 'http://www.w3.org/2000/svg';
    const r = 58, d = (1 - oran) * 2 * r, x1 = 150 - d / 2, x2 = 150 + d / 2;
    const y = Math.sqrt(Math.max(0, r * r - d * d / 4));
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '30 0 240 124'); svg.setAttribute('class', 'venn'); svg.setAttribute('aria-hidden', 'true');
    const ekle = (ad, oz) => { const e = document.createElementNS(ns, ad); for (const k in oz) e.setAttribute(k, oz[k]); svg.append(e); };
    ekle('circle', { cx: x1, cy: 62, r, fill: '#FFC93C' });
    ekle('circle', { cx: x2, cy: 62, r, fill: '#86BCFF' });
    if (oran > 0) ekle('path', { d: `M150 ${62 - y}A${r} ${r} 0 0 1 150 ${62 + y}A${r} ${r} 0 0 1 150 ${62 - y}Z`, fill: '#43D192' });
    return svg;
  }

  // --- giriş ---
  function giris() {
    oyun = null; konum = 'giris';
    const alan = i => h('input', { type: 'text', maxlength: 14, value: isimler[i], autocomplete: 'off', oninput: e => { isimler[i] = e.target.value.trim(); yaz('isimler', isimler); } });
    const a = alan(0), b = alan(1);
    const hata = h('p', { class: 'hata', role: 'alert' });
    const basla = () => {
      const yeni = [a.value.trim(), b.value.trim()];
      if (!yeni[0] || !yeni[1]) { hata.textContent = 'İki ismi de yazın.'; return; }
      if (yeni[0].toLocaleLowerCase('tr') === yeni[1].toLocaleLowerCase('tr')) { hata.textContent = 'İsimler farklı olsun ki sıra karışmasın.'; return; }
      isimler = yeni; yaz('isimler', isimler);
      konuSec();
    };
    goster('', h('div', { class: 'it' },
      venn(0.35),
      h('h1', {}, 'Aynı Kafa'),
      h('p', {}, 'Aynı soruya gizlice cevap verin, sonra birlikte açın.'),
      h('label', { class: 'i0' }, 'Birinci oyuncu', a),
      h('label', { class: 'i1' }, 'İkinci oyuncu', b),
      hata),
      dugme('Konuları seç', basla),
      h('button', { class: 'metinli', onclick: soruListesi }, 'Kendi sorularımız'));
  }

  // --- konu seçimi ---
  function konuSec() {
    oyun = null; konum = 'konular';
    const konular = konuListesi();
    const bilgi = h('p', { class: 'kucuk', role: 'status' });
    const basla = dugme('Oyunu başlat', () => {
      const sorular = secilenSorular();
      oyun = { sorular, turlar: C.turSirasi(Math.random).slice(0, sorular.length), tur: 0, kullanilan: [], kayitlar: [] };
      yeniSoru(0);
    });
    const hepsiDugme = h('button', { class: 'metinli', onclick: () => { secili = tamMi() ? [] : konular.map(k => k.id); tazele(); } });
    const tamMi = () => konular.every(k => secili.includes(k.id));
    const kutular = konular.map(k => h('button', {
      class: 'konu', onclick: () => { secili = secili.includes(k.id) ? secili.filter(id => id !== k.id) : secili.concat(k.id); tazele(); }
    }, k.ad));
    function tazele() {
      yaz('konular', secili);
      kutular.forEach((d, i) => d.setAttribute('aria-pressed', secili.includes(konular[i].id)));
      const n = secilenSorular().length;
      basla.disabled = !n;
      hepsiDugme.textContent = tamMi() ? 'Seçimi temizle' : 'Hepsini seç';
      bilgi.textContent = n ? `${n} soru arasından ${Math.min(10, n)} tur oynanacak.` : 'En az bir konu seçin.';
    }
    goster('',
      h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, 'Geri'), hepsiDugme),
      h('div', { class: 'it' }, h('h2', {}, 'Bu akşam ne konuşalım?'), h('div', { class: 'konular' }, kutular), bilgi),
      basla);
    tazele();
  }

  // --- tur ---
  function yeniSoru(baslayan) {
    const q = C.soruSec(oyun.sorular, gorulen, oyun.kullanilan, oyun.turlar[oyun.tur], Math.random);
    if (!q) { if (oyun.kayitlar.length) son(); else konuSec(); return; }
    oyun.kullanilan.push(q.id);
    gorulen = gorulen.filter(id => id !== q.id).concat(q.id); yaz('gorulen', gorulen);
    oyun.soru = q; oyun.cevaplar = [null, null]; oyun.ilk = baslayan;
    soruEkrani(baslayan);
  }

  function soruEkrani(kim) {
    konum = 'soru';
    const q = oyun.soru;
    const gonder = dugme('Cevabımı gizle', () => bitir());
    gonder.disabled = true;
    let deger = null;
    const ayarla = v => { deger = v; gonder.disabled = v === null || v === ''; };
    const bitir = () => {
      if (gonder.disabled) return;
      oyun.cevaplar[kim] = typeof deger === 'function' ? deger() : deger;
      if (kim === oyun.ilk) perde(1 - kim); else geriSayim();
    };
    goster('o' + kim + (q.tur === 'cizim' ? ' dar' : ''),
      h('div', { class: 'ust' }, h('span', {}, `${isimler[kim]} cevaplıyor`), h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' },
        h('p', { class: 'kucuk' }, `${konuAdi(q)}, ${TURLER[q.tur].toLocaleLowerCase('tr')}`),
        h('h2', {}, q.metin),
        GIRDI[q.tur](ayarla, bitir)),
      gonder,
      h('button', { class: 'metinli', onclick: () => yeniSoru(kim) }, 'Bu soruyu geç'));
  }

  const GIRDI = {
    kelime(ayarla, bitir) {
      return h('input', {
        type: 'text', maxlength: 40, 'aria-label': 'Cevabın', placeholder: 'Kısa bir cevap', autocomplete: 'off', autocorrect: 'off', spellcheck: 'false',
        oninput: e => ayarla(e.target.value.trim()), onkeydown: e => { if (e.key === 'Enter') bitir(); }
      });
    },
    hangimiz(ayarla) {
      const ds = isimler.map((ad, i) => h('button', {
        class: 'dugme bos', 'aria-pressed': 'false',
        onclick: () => { ayarla(i); ds.forEach((d, j) => { d.className = 'dugme ' + (i === j ? '' : 'bos'); d.setAttribute('aria-pressed', i === j); }); }
      }, h('span', { class: 'tek' }, ad)));
      return h('div', { class: 'secim' }, ds);
    },
    skala(ayarla) {
      const sayi = h('div', { class: 'buyuksayi' }, '?');
      const sec = e => { sayi.textContent = e.target.value; ayarla(Number(e.target.value)); };
      return h('div', {}, sayi,
        h('input', { type: 'range', min: 1, max: 10, value: 5, 'aria-label': 'Puanın', oninput: sec, onpointerup: sec }),
        h('div', { class: 'uclar' }, h('span', {}, '1 hiç'), h('span', {}, '10 çok')));
    },
    cizim(ayarla) {
      const BOY = 960;
      const tuval = h('canvas', { width: BOY, height: BOY, 'aria-label': 'Çizim alanı' });
      const c = tuval.getContext('2d');
      const bilgi = h('span', {}, 'İlk çizgide 30 saniye başlar');
      let parmak = null, kalan = 30, basladi = false, renk = RENKLER[0][1];
      const boyalar = RENKLER.map(([ad, kod]) => h('button', {
        class: 'boya', style: 'background:' + kod, 'aria-label': ad, 'aria-pressed': kod === renk,
        onclick: () => { renk = kod; boyalar.forEach((d, i) => d.setAttribute('aria-pressed', RENKLER[i][1] === renk)); }
      }));
      const temizle = () => { c.fillStyle = '#fff'; c.fillRect(0, 0, BOY, BOY); ayarla(null); };
      const nokta = e => { const k = tuval.getBoundingClientRect(); return [(e.clientX - k.left) / k.width * BOY, (e.clientY - k.top) / k.height * BOY]; };
      const sil = h('button', { class: 'metinli', onclick: temizle }, 'Sil');
      tuval.addEventListener('pointerdown', e => {
        if (parmak !== null || kalan <= 0) return;
        parmak = e.pointerId;
        try { tuval.setPointerCapture(parmak); } catch (_) { /* yakalama olmadan da çizilir */ }
        c.strokeStyle = renk; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round';
        const [x, y] = nokta(e);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + .1, y); c.stroke();
        ayarla(() => tuval.toDataURL('image/png'));
        if (!basladi) {
          basladi = true; bilgi.textContent = '30 saniye';
          zamanlayici = setInterval(() => {
            kalan--; bilgi.textContent = kalan > 0 ? `${kalan} saniye` : 'Süre bitti';
            if (kalan <= 0) { clearInterval(zamanlayici); parmak = null; ayarla(() => tuval.toDataURL('image/png')); sil.disabled = true; boyalar.forEach(d => { d.disabled = true; }); sil.style.visibility = 'hidden'; }
          }, 1000);
        }
      });
      tuval.addEventListener('pointermove', e => { if (e.pointerId !== parmak) return; c.lineTo(...nokta(e)); c.stroke(); });
      const birak = e => { if (e.pointerId === parmak) parmak = null; };
      tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
      temizle();
      return h('div', {}, h('p', { class: 'sure' }, bilgi), tuval, h('div', { class: 'boyalar' }, boyalar, sil));
    }
  };

  function perde(kim) {
    konum = 'perde';
    goster('o' + kim, h('div', { class: 'it' },
      h('p', {}, 'Cevap gizlendi.'),
      h('h1', {}, 'Telefonu ver'),
      h('h2', { class: 'tek' }, `Sıra: ${isimler[kim]}`)),
      dugme('Telefon bende', () => soruEkrani(kim)));
  }

  function geriSayim() {
    konum = 'sayim';
    let n = 3;
    const sayi = h('div', { class: 'buyuksayi', role: 'status' }, '3');
    goster('', h('div', { class: 'it' }, h('h2', { style: 'text-align:center' }, 'İkiniz de ekrana bakın'), sayi));
    zamanlayici = setInterval(() => { n--; if (n) sayi.textContent = n; else acilis(); }, 800);
  }

  function buyut(q, src, ad) {
    document.getElementById('buyukSoru').textContent = q.metin;
    document.getElementById('buyukAd').textContent = ad;
    const r = document.getElementById('buyukResim');
    r.src = src; r.alt = `${ad} çizimi`;
    buyuk.showModal();
  }

  function cevapKutulari(q, cevaplar) {
    return h('div', { class: 'cevaplar' + (q.tur === 'kelime' || q.tur === 'hangimiz' ? ' alt' : '') }, [0, 1].map(i =>
      h('div', { class: `cevap s${i}` }, h('b', { class: 'tek' }, isimler[i]),
        q.tur === 'cizim' ? h('img', {
          src: cevaplar[i], alt: `${isimler[i]} çizimi, büyütmek için dokunun`, role: 'button', tabindex: 0,
          onclick: e => { e.stopPropagation(); buyut(q, cevaplar[i], isimler[i]); },
          onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); buyut(q, cevaplar[i], isimler[i]); } }
        })
          : h('span', { class: q.tur === 'hangimiz' ? 'tek' : null }, q.tur === 'hangimiz' ? isimler[cevaplar[i]] : String(cevaplar[i])))));
  }

  // --- çizimleri kaydetme ---
  const resimYukle = src => new Promise((tamam, hata) => { const r = new Image(); r.onload = () => tamam(r); r.onerror = hata; r.src = src; });

  async function kartCiz(k) {
    const resimler = await Promise.all(k.cevaplar.map(resimYukle));
    const t = document.createElement('canvas'), c = t.getContext('2d');
    const yazi = (boy, kalin) => `${kalin} ${boy}px system-ui, Roboto, sans-serif`;
    c.font = yazi(56, 800);
    const satirlar = C.satirlaraBol(k.soru.metin, s => c.measureText(s).width, 1080);
    const ust = 60 + satirlar.length * 68 + 24;
    t.width = 1200; t.height = ust + 640 + 100;
    c.fillStyle = '#F3F5FC'; c.fillRect(0, 0, t.width, t.height);
    c.fillStyle = '#1C1B3A'; c.textBaseline = 'top'; c.font = yazi(56, 800);
    satirlar.forEach((s, i) => c.fillText(s, 60, 60 + i * 68));
    resimler.forEach((r, i) => {
      const x = 60 + i * 550;
      c.fillStyle = i ? '#86BCFF' : '#FFC93C'; c.fillRect(x, ust, 530, 620);
      c.fillStyle = '#1C1B3A'; c.font = yazi(40, 800); c.fillText(k.isimler[i], x + 20, ust + 24, 490);
      c.drawImage(r, x + 20, ust + 90, 490, 490);
      c.strokeStyle = '#1C1B3A'; c.lineWidth = 5; c.strokeRect(x, ust, 530, 620);
    });
    c.font = yazi(30, 600);
    c.fillText('Aynı Kafa, ' + k.tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), 60, ust + 655);
    return t.toDataURL('image/png');
  }

  function kaydetDugmesi(k) {
    if (k.kaydedildi) return h('button', { class: 'metinli', disabled: true }, 'Galeriye kaydedildi');
    const d = h('button', { class: 'metinli', onclick: async () => {
      d.disabled = true;
      let sonuc = 'hata';
      try {
        const veri = await kartCiz(k);
        const ad = 'AyniKafa-' + Date.now() + '.png';
        if (window.Telefon) sonuc = window.Telefon.resimKaydet(veri.split(',')[1], ad);
        else { h('a', { href: veri, download: ad }).click(); sonuc = 'tamam'; }
      } catch (e) { /* sonuc 'hata' kalır */ }
      k.kaydedildi = sonuc === 'tamam';
      d.disabled = k.kaydedildi;
      d.textContent = { tamam: 'Galeriye kaydedildi', izin: 'İzin verip tekrar dokunun' }[sonuc] || 'Kaydedilemedi, tekrar deneyin';
    } }, 'Çizimleri kaydet');
    return d;
  }

  function acilis() {
    konum = 'acilis';
    const { soru, cevaplar } = oyun;
    const puan = C.otomatikPuan(soru.tur, cevaplar[0], cevaplar[1]);
    const kayit = { soru, cevaplar, isimler: isimler.slice(), tarih: new Date() };
    const kaydet = p => {
      oyun.kayitlar.push(Object.assign(kayit, { puan: p }));
      oyun.tur++;
      if (oyun.tur >= oyun.turlar.length) son(); else yeniSoru(oyun.tur % 2);
    };
    const kutular = cevapKutulari(soru, cevaplar); kutular.classList.add('patla');
    const sonraki = oyun.tur + 1 >= oyun.turlar.length ? 'Sonucu gör' : h('span', { class: 'tek' }, `Sıradaki: ${isimler[(oyun.tur + 1) % 2]}`);
    goster(puan === 2 ? 'ortak' : '',
      h('div', { class: 'ust' }, h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' }, h('h2', {}, soru.metin), kutular,
        soru.tur === 'cizim' ? h('p', { class: 'kucuk' }, 'Büyütmek için çizime dokunun.') : null,
        soru.tur === 'cizim' ? kaydetDugmesi(kayit) : null,
        h('h2', {}, puan === null ? 'Aynı kafada mısınız?' : ['Bu sefer değil', 'Yakın: 1 puan', 'Aynı kafa: 2 puan'][puan])),
      puan === null
        ? h('div', { class: 'karar' },
          dugme('Aynı kafa', () => kaydet(2)), dugme('Yakın', () => kaydet(1), 'bos'), dugme('Hiç', () => kaydet(0), 'bos'))
        : dugme(sonraki, () => kaydet(puan)));
  }

  // --- son ---
  function son() {
    konum = 'son';
    const y = C.yuzde(oyun.kayitlar.map(k => k.puan));
    const kartlar = oyun.kayitlar.map(k => {
      const kart = h('button', { class: 'kayit', 'aria-pressed': 'false', onclick: () => kartlar.forEach(d => d.setAttribute('aria-pressed', d === kart)) },
        h('p', {}, k.soru.metin), cevapKutulari(k.soru, k.cevaplar));
      return kart;
    });
    goster('', venn(y / 100),
      h('p', {}, 'Telepati seviyeniz'),
      h('h1', {}, `%${y}`),
      h('h2', {}, C.seviye(y)),
      dugme('Yeniden oyna', konuSec),
      kartlar.length ? h('p', { style: 'font-weight:700' }, 'Gecenin en komiği hangisiydi? Dokunup seçin.') : null,
      ...kartlar.flatMap((kart, i) => oyun.kayitlar[i].soru.tur === 'cizim' ? [kart, kaydetDugmesi(oyun.kayitlar[i])] : [kart]));
  }

  // --- kendi soruları ---
  function soruListesi() {
    konum = 'liste';
    const metin = h('textarea', { rows: 3, maxlength: 140 });
    const tur = h('select', {}, Object.entries(TURLER).map(([k, v]) => h('option', { value: k }, v)));
    const hata = h('p', { class: 'hata', role: 'alert' });
    const ekle = () => {
      const s = C.soruDenetle(hepsi(), metin.value);
      if (s.hata) { hata.textContent = s.hata; return; }
      ozeller = ozeller.concat({ id: 'ozel' + Date.now(), tur: tur.value, metin: s.metin, ozel: true });
      yaz('ozeller', ozeller);
      if (!secili.includes('ozel')) { secili = secili.concat('ozel'); yaz('konular', secili); }
      soruListesi();
    };
    const sil = q => { ozeller = ozeller.filter(o => o.id !== q.id); yaz('ozeller', ozeller); soruListesi(); };
    goster('',
      h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, 'Geri')),
      h('h2', {}, 'Kendi sorularımız'),
      h('label', {}, 'Soru', metin), h('label', {}, 'Cevap şekli', tur), hata,
      dugme('Soruyu ekle', ekle),
      ozeller.length ? null : h('p', {}, 'Eklediğiniz sorular bir sonraki oyunda öne geçer.'),
      ...ozeller.map(q => h('div', { class: 'satir' }, h('span', {}, q.metin), h('button', { class: 'metinli', onclick: () => sil(q) }, 'Sil'))));
  }

  document.getElementById('kal').onclick = () => cikis.close();
  document.getElementById('cik').onclick = () => { cikis.close(); giris(); };
  buyuk.onclick = () => buyuk.close(); // nereye dokunulsa kapanır
  // Android geri tuşu. 'cik' dönerse uygulama kapanır.
  window.geriTusu = function () {
    if (buyuk.open) { buyuk.close(); return ''; }
    if (cikis.open) { cikis.close(); return ''; }
    if (konum === 'giris') return 'cik';
    if (konum === 'liste' || konum === 'son' || konum === 'konular') { giris(); return ''; }
    cikis.showModal(); return '';
  };
  giris();
})();

(function () {
  const C = window.Cekirdek;
  const TURLER = { kelime: 'Tek kelime', cizim: 'Çizim', hangimiz: 'Hangimiz?', skala: '1-10', birlikte: 'Birlikte çiz' };
  const cizimMi = q => q.tur === 'cizim' || q.tur === 'birlikte';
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

  // --- ses, titreşim, kutlama ---
  let sesAcik = oku('ses', { acik: true }).acik;
  let sesAygiti = null;
  function cal(...notalar) { // [frekans, başlangıç, süre]
    if (!sesAcik) return;
    try {
      sesAygiti = sesAygiti || new AudioContext();
      sesAygiti.resume();
      for (const [f, bas, sure] of notalar) {
        const t = sesAygiti.currentTime + bas, o = sesAygiti.createOscillator(), g = sesAygiti.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.25, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
        o.connect(g).connect(sesAygiti.destination); o.start(t); o.stop(t + sure);
      }
    } catch (e) { /* ses olmadan da oynanır */ }
  }
  const titret = desen => { if (navigator.vibrate) navigator.vibrate(desen); };
  function kutla() {
    titret([60, 50, 60, 50, 180]);
    cal([523, 0, .18], [659, .1, .18], [784, .2, .18], [1047, .3, .45]);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const kat = h('div', { class: 'konfeti', 'aria-hidden': 'true' });
    document.body.append(kat);
    for (let i = 0; i < 44; i++) {
      const p = h('i', { style: `background:${['#FFC93C', '#86BCFF', '#1C1B3A', '#fff'][i % 4]}` });
      kat.append(p);
      const x = (Math.random() - .5) * innerWidth * 1.1, y = -innerHeight * (.25 + Math.random() * .45);
      p.animate([
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${x * .7}px,${y}px) rotate(${Math.random() * 500}deg)`, opacity: 1, offset: .4, easing: 'ease-in' },
        { transform: `translate(${x}px,${innerHeight * .6}px) rotate(${Math.random() * 1200}deg)`, opacity: 0 }
      ], { duration: 1300 + Math.random() * 500, easing: 'ease-out', fill: 'forwards' });
    }
    setTimeout(() => kat.remove(), 1900);
  }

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
      h('div', { class: 'altsira' }, h('button', { class: 'metinli', 'aria-pressed': sesAcik, onclick: e => {
        sesAcik = !sesAcik; yaz('ses', { acik: sesAcik });
        e.currentTarget.textContent = sesAcik ? 'Ses açık' : 'Ses kapalı'; e.currentTarget.setAttribute('aria-pressed', sesAcik);
        cal([784, 0, .15]);
      } }, sesAcik ? 'Ses açık' : 'Ses kapalı'),
      h('button', { class: 'metinli', onclick: soruListesi }, 'Kendi sorularımız')));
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
    goster('o' + kim + (cizimMi(q) ? ' dar' : ''),
      h('div', { class: 'ust' }, h('span', {}, `${isimler[kim]} cevaplıyor`), h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' },
        h('p', { class: 'kucuk' }, `${konuAdi(q)}, ${TURLER[q.tur].toLocaleLowerCase('tr')}`),
        h('h2', {}, q.metin),
        GIRDI[q.tur](ayarla, bitir, kim)),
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
      return cizimAlani(960, tuval => ayarla(() => tuval.toDataURL('image/png')));
    },
    // İlk çizen üst yarıyı yapar. İkinci yalnızca birleşme yerindeki ince şeridi görür.
    birlikte(ayarla, bitir, kim) {
      const ust = kim === oyun.ilk;
      const alan = cizimAlani(YARIM, tuval => ayarla(() => tuval));
      if (!ust) {
        const serit = h('canvas', { width: EN, height: SERIT, class: 'serit', 'aria-label': 'Üst yarının alt kenarı' });
        serit.getContext('2d').drawImage(oyun.cevaplar[oyun.ilk], 0, YARIM - SERIT, EN, SERIT, 0, 0, EN, SERIT);
        alan.querySelector('canvas').before(serit);
      }
      return h('div', {}, h('p', { class: 'kucuk' }, ust
        ? 'Sen üst yarıyı çiz. Çizgilerin alt kenara kadar insin.'
        : 'Sen alt yarıyı çiz. Şeritteki çizgilerden devam et.'), alan);
    }
  };

  const EN = 960, YARIM = 640, SERIT = 70;
  function cizimAlani(BOY, degisti) {
    const SURE = 40;
    const tuval = h('canvas', { width: EN, height: BOY, style: `aspect-ratio:${EN} / ${BOY}`, 'aria-label': 'Çizim alanı' });
    const c = tuval.getContext('2d');
    const bilgi = h('span', {}, `İlk çizgide ${SURE} saniye başlar`);
    let parmak = null, kalan = SURE, basladi = false, renk = RENKLER[0][1];
    const boyalar = RENKLER.map(([ad, kod]) => h('button', {
      class: 'boya', style: 'background:' + kod, 'aria-label': ad, 'aria-pressed': kod === renk,
      onclick: () => { renk = kod; boyalar.forEach((d, i) => d.setAttribute('aria-pressed', RENKLER[i][1] === renk)); }
    }));
    c.fillStyle = '#fff'; c.fillRect(0, 0, EN, BOY);
    const nokta = e => { const k = tuval.getBoundingClientRect(); return [(e.clientX - k.left) / k.width * EN, (e.clientY - k.top) / k.height * BOY]; };
    tuval.addEventListener('pointerdown', e => {
      if (parmak !== null || kalan <= 0) return;
      parmak = e.pointerId;
      try { tuval.setPointerCapture(parmak); } catch (_) { /* yakalama olmadan da çizilir */ }
      c.strokeStyle = renk; c.lineWidth = 15; c.lineCap = c.lineJoin = 'round';
      const [x, y] = nokta(e);
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + .1, y); c.stroke();
      degisti(tuval);
      if (!basladi) {
        basladi = true; bilgi.textContent = `${SURE} saniye`;
        zamanlayici = setInterval(() => {
          kalan--; bilgi.textContent = kalan > 0 ? `${kalan} saniye` : 'Süre bitti';
          if (kalan <= 0) { clearInterval(zamanlayici); parmak = null; boyalar.forEach(d => { d.disabled = true; }); }
        }, 1000);
      }
    });
    tuval.addEventListener('pointermove', e => { if (e.pointerId !== parmak) return; c.lineTo(...nokta(e)); c.stroke(); });
    const birak = e => { if (e.pointerId === parmak) parmak = null; };
    tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
    return h('div', {}, h('p', { class: 'sure' }, bilgi), tuval, h('div', { class: 'boyalar' }, boyalar));
  }

  function birlestir(ust, alt) {
    const t = h('canvas', { width: EN, height: YARIM * 2 }), c = t.getContext('2d');
    c.drawImage(ust, 0, 0); c.drawImage(alt, 0, YARIM);
    return t.toDataURL('image/png');
  }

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
    const vur = () => { titret(50); cal([330, 0, .15]); };
    goster('', h('div', { class: 'it' }, h('h2', { style: 'text-align:center' }, 'İkiniz de ekrana bakın'), sayi));
    vur();
    zamanlayici = setInterval(() => { n--; if (n) { sayi.textContent = n; vur(); } else { titret(160); cal([660, 0, .35]); acilis(); } }, 800);
  }

  function buyut(q, src, ad) {
    document.getElementById('buyukSoru').textContent = q.metin;
    document.getElementById('buyukAd').textContent = ad;
    const r = document.getElementById('buyukResim');
    r.src = src; r.alt = `${ad} çizimi`;
    buyuk.showModal();
  }

  function cizimResmi(q, src, ad) {
    const ac = e => { e.stopPropagation(); buyut(q, src, ad); };
    return h('img', {
      src, alt: `${ad} çizimi, büyütmek için dokunun`, role: 'button', tabindex: 0,
      onclick: ac, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); ac(e); } }
    });
  }

  function cevapKutulari({ soru: q, cevaplar, birlesik, ust }) {
    if (q.tur === 'birlikte') return h('div', { class: 'birlesik' },
      h('b', { class: `tek s${ust}` }, `Üst: ${isimler[ust]}`),
      cizimResmi(q, birlesik, `${isimler[ust]} ve ${isimler[1 - ust]}`),
      h('b', { class: `tek s${1 - ust}` }, `Alt: ${isimler[1 - ust]}`));
    return h('div', { class: 'cevaplar' + (q.tur === 'kelime' || q.tur === 'hangimiz' ? ' alt' : '') }, [0, 1].map(i =>
      h('div', { class: `cevap s${i}` }, h('b', { class: 'tek' }, isimler[i]),
        q.tur === 'cizim' ? cizimResmi(q, cevaplar[i], isimler[i])
          : h('span', { class: q.tur === 'hangimiz' ? 'tek' : null }, q.tur === 'hangimiz' ? isimler[cevaplar[i]] : String(cevaplar[i])))));
  }

  // --- çizimleri kaydetme ---
  const resimYukle = src => new Promise((tamam, hata) => { const r = new Image(); r.onload = () => tamam(r); r.onerror = hata; r.src = src; });

  async function kartCiz(k) {
    const resimler = await Promise.all((k.birlesik ? [k.birlesik] : k.cevaplar).map(resimYukle));
    const kutuBoy = k.birlesik ? 1140 : 620;
    const t = document.createElement('canvas'), c = t.getContext('2d');
    const yazi = (boy, kalin) => `${kalin} ${boy}px system-ui, Roboto, sans-serif`;
    c.font = yazi(56, 800);
    const satirlar = C.satirlaraBol(k.soru.metin, s => c.measureText(s).width, 1080);
    const ust = 60 + satirlar.length * 68 + 24;
    t.width = 1200; t.height = ust + kutuBoy + 120;
    c.fillStyle = '#F3F5FC'; c.fillRect(0, 0, t.width, t.height);
    c.fillStyle = '#1C1B3A'; c.textBaseline = 'top'; c.font = yazi(56, 800);
    satirlar.forEach((s, i) => c.fillText(s, 60, 60 + i * 68));
    if (k.birlesik) {
      c.drawImage(resimler[0], 210, ust + 70, 780, 1000);
      [k.ust, 1 - k.ust].forEach((kim, i) => {
        const y = ust + i * 1070;
        c.fillStyle = kim ? '#86BCFF' : '#FFC93C'; c.fillRect(210, y, 780, 70);
        c.fillStyle = '#1C1B3A'; c.font = yazi(40, 800); c.fillText(`${i ? 'Alt' : 'Üst'}: ${k.isimler[kim]}`, 230, y + 14, 740);
      });
      c.strokeStyle = '#1C1B3A'; c.lineWidth = 5; c.strokeRect(210, ust, 780, kutuBoy);
    } else resimler.forEach((r, i) => {
      const x = 60 + i * 550;
      c.fillStyle = i ? '#86BCFF' : '#FFC93C'; c.fillRect(x, ust, 530, 620);
      c.fillStyle = '#1C1B3A'; c.font = yazi(40, 800); c.fillText(k.isimler[i], x + 20, ust + 24, 490);
      c.drawImage(r, x + 20, ust + 90, 490, 490);
      c.strokeStyle = '#1C1B3A'; c.lineWidth = 5; c.strokeRect(x, ust, 530, 620);
    });
    c.font = yazi(30, 600);
    c.fillText('Aynı Kafa, ' + k.tarih.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), 60, ust + kutuBoy + 35);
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
    } }, k.birlesik ? 'Çizimi kaydet' : 'Çizimleri kaydet');
    return d;
  }

  function acilis() {
    konum = 'acilis';
    const { soru, cevaplar, ilk } = oyun;
    const birlikte = soru.tur === 'birlikte';
    const puan = C.otomatikPuan(soru.tur, cevaplar[0], cevaplar[1]);
    const kayit = { soru, cevaplar: birlikte ? null : cevaplar, birlesik: birlikte ? birlestir(cevaplar[ilk], cevaplar[1 - ilk]) : null, ust: ilk, isimler: isimler.slice(), tarih: new Date() };
    const kaydet = p => {
      oyun.kayitlar.push(Object.assign(kayit, { puan: p }));
      oyun.tur++;
      if (oyun.tur >= oyun.turlar.length) son(); else yeniSoru(oyun.tur % 2);
    };
    // Oylanan sorularda kutlama biter, sonra sıradaki soru gelir.
    const oyla = p => {
      if (p < 2) { kaydet(p); return; }
      document.body.classList.add('ortak');
      ekran.querySelectorAll('.karar button').forEach(d => { d.disabled = true; });
      kutla();
      zamanlayici = setTimeout(() => kaydet(2), 1300);
    };
    const kutular = cevapKutulari(kayit); kutular.classList.add('patla');
    const sonraki = oyun.tur + 1 >= oyun.turlar.length ? 'Sonucu gör' : h('span', { class: 'tek' }, `Sıradaki: ${isimler[(oyun.tur + 1) % 2]}`);
    goster((puan === 2 ? 'ortak' : '') + (birlikte ? ' dar' : ''),
      h('div', { class: 'ust' }, h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' }, h('h2', {}, soru.metin), kutular,
        cizimMi(soru) ? h('div', { class: 'altsira' }, h('span', { class: 'kucuk' }, 'Büyütmek için dokunun'), kaydetDugmesi(kayit)) : null,
        h('h2', {}, birlikte ? 'Nasıl oldu?' : puan === null ? 'Aynı kafada mısınız?' : ['Bu sefer değil', 'Yakın: 1 puan', 'Aynı kafa: 2 puan'][puan])),
      puan === null
        ? h('div', { class: 'karar' },
          ...(birlikte ? ['Şaheser', 'Fena değil', 'Felaket'] : ['Aynı kafa', 'Yakın', 'Hiç']).map((y, i) => dugme(y, () => oyla(2 - i), i ? 'bos' : '')))
        : dugme(sonraki, () => kaydet(puan)));
    if (puan === 2) kutla();
  }

  // --- son ---
  function son() {
    konum = 'son';
    const y = C.yuzde(oyun.kayitlar.map(k => k.puan));
    const kartlar = oyun.kayitlar.map(k => {
      const kart = h('button', { class: 'kayit', 'aria-pressed': 'false', onclick: () => kartlar.forEach(d => d.setAttribute('aria-pressed', d === kart)) },
        h('p', {}, k.soru.metin), cevapKutulari(k));
      return kart;
    });
    goster('', venn(y / 100),
      h('p', {}, 'Telepati seviyeniz'),
      h('h1', {}, `%${y}`),
      h('h2', {}, C.seviye(y)),
      dugme('Yeniden oyna', konuSec),
      kartlar.length ? h('p', { style: 'font-weight:700' }, 'Gecenin en komiği hangisiydi? Dokunup seçin.') : null,
      ...kartlar.flatMap((kart, i) => cizimMi(oyun.kayitlar[i].soru) ? [kart, kaydetDugmesi(oyun.kayitlar[i])] : [kart]));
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

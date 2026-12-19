(function () {
  const C = window.Cekirdek;
  const { T, DILLER, YEREL } = window.Diller;
  const TURLER = { kelime: () => T('Tek kelime'), cizim: () => T('Çizim'), hangimiz: () => T('Hangimiz?'), skala: () => T('1-10'), birlikte: () => T('Birlikte çiz') };
  const cizimMi = q => q.tur === 'cizim' || q.tur === 'birlikte';
  const ekran = document.getElementById('ekran');
  const cikis = document.getElementById('cikis');
  const buyuk = document.getElementById('buyuk');
  const onay = document.getElementById('onay');
  const RENKLER = [[() => T('Siyah'), '#1C1B3A'], [() => T('Kırmızı'), '#E5383B'], [() => T('Sarı'), '#FFC300'], [() => T('Yeşil'), '#2BA84A'], [() => T('Mavi'), '#2176FF']];
  const OYUNCU_RENK = ['#FFC93C', '#86BCFF', '#FF9EAE', '#C9B1FF', '#FFA866'];
  const SIRALAR = [() => T('Birinci oyuncu'), () => T('İkinci oyuncu')];
  const PARCA = { 2: 640, 3: 480, 4: 360, 5: 300 }; // birlikte çizimde bir parçanın yüksekliği (en 960)
  const EN = 960, SERIT = 70;

  // --- kayıt ---
  const oku = (ad, yedek) => { try { return JSON.parse(localStorage.getItem(ad)) || yedek; } catch (e) { return yedek; } };
  const yaz = (ad, deger) => { try { localStorage.setItem(ad, JSON.stringify(deger)); } catch (e) { /* kayıt olmadan da oynanır */ } };
  let dil = window.Diller.ilkDil(oku('dil', null), (() => { try { return localStorage.getItem('isimler') !== null; } catch (e) { return false; } })(), navigator.language);
  window.Diller.dilAyarla(dil);
  document.documentElement.lang = dil;
  const isimler = oku('isimler', ['', '']).slice(0, 2);
  while (isimler.length < 2) isimler.push('');
  const adlariKaydet = () => yaz('isimler', isimler);
  let ozeller = oku('ozeller', []);
  let ozelKonular = oku('ozelKonular', []);
  // Kime hangi soru ne zaman soruldu. Yalnızca bu telefonda durur.
  let gunluk = oku('gunluk', null);
  if (!gunluk) { gunluk = C.eskiListeyiTasi(oku('gorulen', []), isimler); yaz('gunluk', gunluk); }
  // 1.7'den gelen konusuz sorular 'Kendi sorularımız' konusuna taşınır.
  const tasindi = C.ozelleriTasi(ozeller, ozelKonular);
  if (JSON.stringify(tasindi) !== JSON.stringify({ ozeller, ozelKonular })) {
    ({ ozeller, ozelKonular } = tasindi);
    yaz('ozeller', ozeller); yaz('ozelKonular', ozelKonular);
  }
  const tumKonular = () => window.KONULAR.concat(ozelKonular);
  const tumSorular = () => window.SORULAR.concat(ozeller);
  // Seçilebilen konular: hazır konular ve en az bir sorusu olan kendi konuları.
  const konuListesi = () => window.KONULAR.concat(ozelKonular.filter(k => ozeller.some(q => q.konu === k.id)));
  let secili = oku('konular', null) || tumKonular().map(k => k.id);
  const secilenSorular = () => {
    const gorunen = konuListesi().map(k => k.id);
    return tumSorular().filter(q => secili.includes(q.konu) && gorunen.includes(q.konu));
  };

  // --- dil: soru ve konu çevirileri kimlikle eşlenir, yoksa Türkçesi görünür ---
  const ceviri = () => (dil === 'en' ? window.SORU_EN : dil === 'de' ? window.SORU_DE : null) || {};
  const soruMetni = q => (!q.ozel && ceviri().sorular && ceviri().sorular[q.id]) || q.metin;
  const hazirKonu = k => window.KONULAR.some(x => x.id === k.id);
  const konuAdiGoster = k => hazirKonu(k) ? (ceviri().konular && ceviri().konular[k.id]) || k.ad : k.id === 'ozel' && k.ad === 'Kendi sorularımız' ? T(k.ad) : k.ad;
  const konuAdi = q => { const k = tumKonular().find(k => k.id === q.konu); return k ? konuAdiGoster(k) : T('Kendi sorularımız'); };
  // Yinelenen denetimi hem Türkçe hem görünen metne bakar.
  const denetimSorulari = () => tumSorular().flatMap(q => soruMetni(q) === q.metin ? [q] : [q, { ...q, metin: soruMetni(q) }]);
  const denetimKonulari = () => tumKonular().flatMap(k => konuAdiGoster(k) === k.ad ? [k] : [k, { ...k, ad: konuAdiGoster(k) }]);
  const yerel = () => YEREL[dil];
  function htmlCevir() {
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); });
    document.querySelectorAll('[data-ta]').forEach(e => e.setAttribute('aria-label', T(e.dataset.ta)));
  }
  htmlCevir();

  let oyun = null;      // null: oyun yok
  let konum = 'giris';
  let zamanlayici = null;
  let ekranNo = 0;      // her ekran değişiminde artar; geç gelen sonuç eski ekrana yazılmasın
  let form = { konu: null, tur: 'kelime' }; // art arda soru yazılırken konu ve cevap şekli kalır

  // --- ses, titreşim, kutlama ---
  let sesAcik = oku('ses', { acik: true }).acik;
  let titresimAcik = oku('titresim', { acik: true }).acik;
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
  // Düğme sesi. Yakalama evresinde çalar: Ses kapatılırken son kez duyulur, açılırken yalnızca deneme sesi çıkar.
  function tik() {
    if (!sesAcik) return;
    try {
      sesAygiti = sesAygiti || new AudioContext();
      sesAygiti.resume();
      const t = sesAygiti.currentTime, o = sesAygiti.createOscillator(), g = sesAygiti.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(760, t + .07);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.35, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + .07);
      o.connect(g).connect(sesAygiti.destination); o.start(t); o.stop(t + .08);
    } catch (e) { /* ses olmadan da oynanır */ }
  }
  document.addEventListener('click', e => { if (e.target.closest('button')) tik(); }, true);
  const titret = desen => { if (titresimAcik && navigator.vibrate) navigator.vibrate(desen); };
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
    ekranNo++;
    document.body.className = sinif;
    ekran.replaceChildren(...icerik.flat().filter(Boolean));
    window.scrollTo(0, 0);
    ekran.querySelectorAll('.tek').forEach(sigdir);
  }
  // Uzun isim alt satıra geçmesin: sığana kadar yazısı küçülür.
  function sigdir(e) {
    let boy = parseFloat(getComputedStyle(e).fontSize);
    while (e.scrollWidth > e.clientWidth && boy > 9) e.style.fontSize = --boy + 'px';
  }
  const dugme = (yazi, is, ek = '') => h('button', { class: 'dugme ' + ek, onclick: is }, yazi);
  const yuzdeYazi = y => (y / 100).toLocaleString(yerel(), { style: 'percent' });
  const tarihYazi = (t, uzun) => new Date(t).toLocaleDateString(yerel(), { day: 'numeric', month: 'long', year: 'numeric' }) + (uzun ? ' ' + new Date(t).toLocaleTimeString(yerel(), { hour: '2-digit', minute: '2-digit' }) : '');

  function onayIste(yazi, is) {
    document.getElementById('onayYazi').textContent = yazi;
    document.getElementById('onayTamam').onclick = () => { onay.close(); is(); };
    onay.showModal();
  }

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
    const girdiler = isimler.map((ad, i) => h('input', { type: 'text', maxlength: 14, value: ad, autocomplete: 'off', oninput: e => { isimler[i] = e.target.value.trim(); adlariKaydet(); } }));
    const hata = h('p', { class: 'hata', role: 'alert' });
    const basla = () => {
      const yeni = girdiler.map(a => a.value.trim());
      if (yeni.some(a => !a)) { hata.textContent = T('İki ismi de yazın.'); return; }
      if (new Set(yeni.map(a => a.toLocaleLowerCase('tr'))).size < 2) { hata.textContent = T('İsimler farklı olsun ki sıra karışmasın.'); return; }
      isimler.splice(0, 2, ...yeni); adlariKaydet();
      konuSec();
    };
    goster('', h('div', { class: 'it giris' },
      venn(0.35),
      h('h1', {}, 'Aynı Kafa'),
      h('p', {}, T('Aynı soruya gizlice cevap verin, sonra birlikte açın.')),
      girdiler.map((a, i) => h('label', { class: 'i' + i }, SIRALAR[i](), a)),
      hata),
      dugme(T('Konuları seç'), basla),
      h('div', { class: 'altsira sik' },
        h('button', { class: 'metinli', onclick: ayarlar }, T('Ayarlar')),
        h('button', { class: 'metinli', onclick: () => arsivListe() }, T('Arşiv')),
        h('button', { class: 'metinli', onclick: () => soruListesi() }, T('Kendi sorularımız'))));
  }

  // --- ayarlar ---
  function ayarlar() {
    konum = 'ayarlar';
    const anahtar = (ad, acik, degis) => {
      const d = h('button', {
        class: 'anahtar', role: 'switch', 'aria-checked': String(acik), 'aria-label': ad,
        onclick: () => { acik = !acik; degis(acik); d.setAttribute('aria-checked', String(acik)); d.textContent = acik ? T('Açık') : T('Kapalı'); }
      }, acik ? T('Açık') : T('Kapalı'));
      return h('div', { class: 'satir' }, h('span', {}, ad), d);
    };
    const adlari = { tr: 'Türkçe', en: 'English', de: 'Deutsch' };
    goster('',
      h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, T('Geri'))),
      h('h2', {}, T('Ayarlar')),
      anahtar(T('Ses'), sesAcik, a => { sesAcik = a; yaz('ses', { acik: a }); cal([784, 0, .15]); }),
      anahtar(T('Titreşim'), titresimAcik, a => { titresimAcik = a; yaz('titresim', { acik: a }); titret(80); }),
      h('div', { class: 'diller', role: 'group', 'aria-label': T('Dil') }, DILLER.map(k => h('button', {
        class: 'mod', lang: k, 'aria-pressed': String(dil === k),
        onclick: () => {
          dil = k; window.Diller.dilAyarla(k); yaz('dil', { ad: k });
          document.documentElement.lang = k; htmlCevir(); ayarlar();
        }
      }, adlari[k]))));
  }

  // --- konu seçimi ---
  function konuSec() {
    oyun = null; konum = 'konular';
    const konular = konuListesi();
    const bilgi = h('p', { class: 'kucuk', role: 'status' });
    const basla = dugme(T('Oyunu başlat'), () => {
      const sorular = secilenSorular();
      oyun = {
        id: 'oyun' + Date.now(), tarih: new Date().toISOString(), isimler: isimler.slice(), sorular,
        turlar: C.turSirasi(Math.random).slice(0, sorular.length), tur: 0, kullanilan: [], kayitlar: [], arsivli: [], bitti: false, hepsiArsivde: false
      };
      yeniSoru(0);
    });
    const gorunen = konular.map(k => k.id);
    const hepsiDugme = h('button', { class: 'metinli', onclick: () => { secili = tamMi() ? secili.filter(id => !gorunen.includes(id)) : secili.concat(gorunen.filter(id => !secili.includes(id))); tazele(); } });
    const tamMi = () => konular.every(k => secili.includes(k.id));
    const kutular = konular.map(k => h('button', {
      class: 'konu', onclick: () => { secili = secili.includes(k.id) ? secili.filter(id => id !== k.id) : secili.concat(k.id); tazele(); }
    }, konuAdiGoster(k)));
    function tazele() {
      yaz('konular', secili);
      kutular.forEach((d, i) => d.setAttribute('aria-pressed', secili.includes(konular[i].id)));
      const n = secilenSorular().length;
      basla.disabled = !n;
      hepsiDugme.textContent = tamMi() ? T('Seçimi temizle') : T('Hepsini seç');
      bilgi.textContent = n ? T('{n} soru arasından {m} tur oynanacak.', { n, m: Math.min(10, n) }) : T('En az bir konu seçin.');
    }
    goster('',
      h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, T('Geri')), hepsiDugme),
      h('div', { class: 'it' }, h('h2', {}, T('Bu akşam ne konuşalım?')), h('div', { class: 'konular' }, kutular), bilgi),
      basla);
    tazele();
  }

  // --- tur ---
  // baslayan: bu soruyu ilk cevaplayan. Sıra baslayandan başlayıp herkesi dolaşır.
  function yeniSoru(baslayan) {
    const q = C.soruSec(oyun.sorular, gunluk, oyun.isimler, oyun.kullanilan, oyun.turlar[oyun.tur], Math.random);
    if (!q) { if (oyun.kayitlar.length) son(); else konuSec(); return; }
    const n = oyun.isimler.length;
    oyun.kullanilan.push(q.id);
    gunluk = C.gunlugeYaz(gunluk, oyun.isimler, q.id, Date.now()); yaz('gunluk', gunluk);
    oyun.soru = q; oyun.cevaplar = new Array(n).fill(null); oyun.ilk = baslayan; oyun.adim = 0;
    oyun.sira = Array.from({ length: n }, (_, i) => (baslayan + i) % n);
    soruEkrani();
  }

  function soruEkrani() {
    konum = 'soru';
    const q = oyun.soru, kim = oyun.sira[oyun.adim], n = oyun.isimler.length;
    const gonder = dugme(T('Cevabımı gizle'), () => bitir());
    gonder.disabled = true;
    let deger = null;
    const ayarla = v => { deger = v; gonder.disabled = v === null || v === ''; };
    const bitir = () => {
      if (gonder.disabled) return;
      oyun.cevaplar[kim] = typeof deger === 'function' ? deger() : deger;
      oyun.adim++;
      if (oyun.adim < n) perde(oyun.sira[oyun.adim]); else geriSayim();
    };
    goster('o' + kim + (cizimMi(q) ? ' dar' : ''),
      h('div', { class: 'ust' }, h('span', {}, T('{ad} cevaplıyor', { ad: oyun.isimler[kim] })), h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' },
        h('p', { class: 'kucuk' }, T('{konu} · {tur}', { konu: konuAdi(q), tur: TURLER[q.tur]() })),
        h('h2', {}, soruMetni(q)),
        GIRDI[q.tur](ayarla, bitir)),
      gonder,
      h('button', { class: 'metinli', onclick: () => yeniSoru(kim) }, T('Bu soruyu geç')));
  }

  const GIRDI = {
    kelime(ayarla, bitir) {
      return h('input', {
        type: 'text', maxlength: 40, 'aria-label': T('Cevabın'), placeholder: T('Kısa bir cevap'), autocomplete: 'off', autocorrect: 'off', spellcheck: 'false',
        oninput: e => ayarla(e.target.value.trim()), onkeydown: e => { if (e.key === 'Enter') bitir(); }
      });
    },
    hangimiz(ayarla) {
      const ds = oyun.isimler.map((ad, i) => h('button', {
        class: 'dugme bos', 'aria-pressed': 'false',
        onclick: () => { ayarla(i); ds.forEach((d, j) => { d.className = 'dugme ' + (i === j ? '' : 'bos'); d.setAttribute('aria-pressed', i === j); }); }
      }, h('span', { class: 'tek' }, ad)));
      return h('div', { class: 'secim' + (ds.length > 3 ? ' cok' : '') }, ds);
    },
    skala(ayarla) {
      const sayi = h('div', { class: 'buyuksayi' }, '?');
      const sec = e => { sayi.textContent = e.target.value; ayarla(Number(e.target.value)); };
      return h('div', {}, sayi,
        h('input', { type: 'range', min: 1, max: 10, value: 5, 'aria-label': T('Puanın'), oninput: sec, onpointerup: sec }),
        h('div', { class: 'uclar' }, h('span', {}, T('1 hiç')), h('span', {}, T('10 çok'))));
    },
    cizim(ayarla) {
      return cizimAlani(960, tuval => ayarla(() => tuval.toDataURL('image/png')));
    },
    // Her çizen yalnızca bir öncekinin parçasının alt şeridini görür.
    birlikte(ayarla) {
      const n = oyun.isimler.length, p = oyun.adim, boy = PARCA[n];
      const alan = cizimAlani(boy, tuval => ayarla(() => tuval));
      if (p > 0) {
        const serit = h('canvas', { width: EN, height: SERIT, class: 'serit', 'aria-label': T('Önceki parçanın alt kenarı') });
        serit.getContext('2d').drawImage(oyun.cevaplar[oyun.sira[p - 1]], 0, boy - SERIT, EN, SERIT, 0, 0, EN, SERIT);
        alan.querySelector('canvas').before(serit);
      }
      return h('div', {}, h('p', { class: 'kucuk' }, p === 0
        ? T('Sen üst parçayı çiz. Çizgilerin alt kenara kadar insin.')
        : p === n - 1 ? T('Sen alt parçayı çiz. Şeritteki çizgilerden devam et.')
          : T('Sen ortadaki parçayı çiz. Şeritten devam et, çizgilerin alt kenara kadar insin.')), alan);
    }
  };

  function cizimAlani(BOY, degisti) {
    const SURE = 40;
    const tuval = h('canvas', { width: EN, height: BOY, style: `aspect-ratio:${EN} / ${BOY}`, 'aria-label': T('Çizim alanı') });
    const c = tuval.getContext('2d');
    const bilgi = h('span', {}, T('İlk çizgide {s} saniye başlar', { s: SURE }));
    let parmak = null, kalan = SURE, basladi = false, renk = RENKLER[0][1];
    const boyalar = RENKLER.map(([ad, kod]) => h('button', {
      class: 'boya', style: 'background:' + kod, 'aria-label': ad(), 'aria-pressed': kod === renk,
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
        basladi = true; bilgi.textContent = T('{s} saniye', { s: SURE });
        zamanlayici = setInterval(() => {
          kalan--; bilgi.textContent = kalan > 0 ? T('{s} saniye', { s: kalan }) : T('Süre bitti');
          if (kalan <= 0) { clearInterval(zamanlayici); parmak = null; boyalar.forEach(d => { d.disabled = true; }); }
        }, 1000);
      }
    });
    tuval.addEventListener('pointermove', e => { if (e.pointerId !== parmak) return; c.lineTo(...nokta(e)); c.stroke(); });
    const birak = e => { if (e.pointerId === parmak) parmak = null; };
    tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
    return h('div', {}, h('p', { class: 'sure' }, bilgi), tuval, h('div', { class: 'boyalar' }, boyalar));
  }

  // parcalar: yukarıdan aşağıya canvas dizisi
  function birlestir(parcalar) {
    const t = h('canvas', { width: EN, height: parcalar.reduce((s, p) => s + p.height, 0) }), c = t.getContext('2d');
    let y = 0;
    for (const p of parcalar) { c.drawImage(p, 0, y); y += p.height; }
    return t.toDataURL('image/png');
  }

  function perde(kim) {
    konum = 'perde';
    goster('o' + kim, h('div', { class: 'it' },
      h('p', {}, T('Cevap gizlendi.')),
      h('h1', {}, T('Telefonu ver')),
      h('h2', { class: 'tek' }, T('Sıra: {ad}', { ad: oyun.isimler[kim] }))),
      dugme(T('Telefon bende'), soruEkrani));
  }

  function geriSayim() {
    konum = 'sayim';
    let n = 3;
    const sayi = h('div', { class: 'buyuksayi', role: 'status' }, '3');
    const vur = () => { titret(50); cal([330, 0, .15]); };
    goster('', h('div', { class: 'it' }, h('h2', { style: 'text-align:center' }, T('Hepiniz ekrana bakın')), sayi));
    vur();
    zamanlayici = setInterval(() => { n--; if (n) { sayi.textContent = n; vur(); } else { titret(160); cal([660, 0, .35]); acilis(); } }, 800);
  }

  function buyut(q, src, ad) {
    document.getElementById('buyukSoru').textContent = q.metin;
    document.getElementById('buyukAd').textContent = ad;
    const r = document.getElementById('buyukResim');
    r.src = src; r.alt = T('{ad} çizimi', { ad });
    buyuk.showModal();
  }

  function cizimResmi(q, src, ad) {
    const ac = e => { e.stopPropagation(); buyut(q, src, ad); };
    return h('img', {
      src, alt: T('{ad} çizimi, büyütmek için dokunun', { ad }), role: 'button', tabindex: 0,
      onclick: ac, onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); ac(e); } }
    });
  }

  // k: { soru: { metin, tur }, isimler, cevaplar, birlesik, sira }. Hem canlı turdan hem arşivden gelir; isimleri kayıttan alır.
  function cevapKutulari(k) {
    const { soru: q, isimler, cevaplar, birlesik, sira } = k;
    if (q.tur === 'birlikte') {
      const ad = sira.map(i => isimler[i]).join(', ');
      if (sira.length === 2) return h('div', { class: 'birlesik' },
        h('b', { class: `tek s${sira[0]}` }, T('Üst: {ad}', { ad: isimler[sira[0]] })),
        cizimResmi(q, birlesik, ad),
        h('b', { class: `tek s${sira[1]}` }, T('Alt: {ad}', { ad: isimler[sira[1]] })));
      return h('div', { class: 'birlesik' }, cizimResmi(q, birlesik, ad),
        sira.map((i, j) => h('b', { class: `tek s${i}` }, T('{n}. {ad}', { n: j + 1, ad: isimler[i] }))));
    }
    const tek = q.tur === 'kelime' || q.tur === 'hangimiz';
    return h('div', { class: 'cevaplar' + (tek ? ' alt' : '') + (isimler.length > 2 ? ' cok' : '') }, isimler.map((ad, i) =>
      h('div', { class: `cevap s${i}` }, h('b', { class: 'tek' }, ad),
        q.tur === 'cizim' ? cizimResmi(q, cevaplar[i], ad)
          : h('span', { class: q.tur === 'hangimiz' ? 'tek' : null }, q.tur === 'hangimiz' ? isimler[cevaplar[i]] : String(cevaplar[i])))));
  }

  // --- çizimleri kaydetme ---
  const resimYukle = src => new Promise((tamam, hata) => { const r = new Image(); r.onload = () => tamam(r); r.onerror = hata; r.src = src; });

  async function kartCiz(k) {
    const resimler = await Promise.all((k.birlesik ? [k.birlesik] : k.cevaplar).map(resimYukle));
    const n = k.isimler.length;
    const parca = PARCA[n] * 780 / EN; // birlikte çizimde bir parçanın kartta kapladığı yükseklik
    const satir = Math.ceil(n / 2);
    const kutuBoy = k.birlesik ? Math.round(parca * k.sira.length) : satir * 620 + (satir - 1) * 20;
    const t = document.createElement('canvas'), c = t.getContext('2d');
    const yazi = (boy, kalin) => `${kalin} ${boy}px system-ui, Roboto, sans-serif`;
    c.font = yazi(56, 800);
    const satirlar = C.satirlaraBol(k.soru.metin, s => c.measureText(s).width, 1080);
    const ust = 60 + satirlar.length * 68 + 24;
    t.width = 1200; t.height = ust + kutuBoy + 120;
    c.fillStyle = '#F3F5FC'; c.fillRect(0, 0, t.width, t.height);
    c.fillStyle = '#1C1B3A'; c.textBaseline = 'top'; c.font = yazi(56, 800);
    satirlar.forEach((s, i) => c.fillText(s, 60, 60 + i * 68));
    c.strokeStyle = '#1C1B3A'; c.lineWidth = 5;
    if (k.birlesik) {
      c.drawImage(resimler[0], 360, ust, 780, kutuBoy);
      c.strokeRect(360, ust, 780, kutuBoy);
      k.sira.forEach((kim, j) => {
        const y = ust + j * parca;
        c.fillStyle = OYUNCU_RENK[kim]; c.fillRect(60, y, 300, parca); c.strokeRect(60, y, 300, parca);
        c.fillStyle = '#1C1B3A'; c.font = yazi(40, 800);
        c.fillText(k.sira.length === 2 ? T(j ? 'Alt: {ad}' : 'Üst: {ad}', { ad: k.isimler[kim] }) : T('{n}. {ad}', { n: j + 1, ad: k.isimler[kim] }), 80, y + 20, 260);
      });
    } else resimler.forEach((r, i) => {
      const x = 60 + (i % 2) * 550, y = ust + Math.floor(i / 2) * 640;
      c.fillStyle = OYUNCU_RENK[i]; c.fillRect(x, y, 530, 620);
      c.fillStyle = '#1C1B3A'; c.font = yazi(40, 800); c.fillText(k.isimler[i], x + 20, y + 24, 490);
      c.drawImage(r, x + 20, y + 90, 490, 490);
      c.strokeRect(x, y, 530, 620);
    });
    c.fillStyle = '#1C1B3A'; c.font = yazi(30, 600);
    c.fillText('Aynı Kafa, ' + tarihYazi(k.tarih), 60, ust + kutuBoy + 35);
    return t.toDataURL('image/png');
  }

  function kaydetDugmesi(k) {
    if (k.kaydedildi) return h('button', { class: 'metinli', disabled: true }, T('Galeriye kaydedildi'));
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
      d.textContent = { tamam: T('Galeriye kaydedildi'), izin: T('İzin verip tekrar dokunun') }[sonuc] || T('Kaydedilemedi, tekrar deneyin');
    } }, k.birlesik ? T('Çizimi kaydet') : T('Çizimleri kaydet'));
    return d;
  }

  // --- arşiv: yalnızca kullanıcı isterse yazılır ---
  const arsivVar = () => !!window.Arsiv;
  let arsivSirasi = Promise.resolve(); // yazmalar sırayla gider; hızlı basışta yarış olmaz
  function arsivOyunu() {
    const turlar = oyun.arsivli.slice().sort((a, b) => a.no - b.no)
      .map(k => ({ soru: k.soru, cevaplar: k.cevaplar, birlesik: k.birlesik, sira: k.sira, puan: k.puan }));
    return {
      id: oyun.id, tarih: oyun.tarih, mod: 'cift', dil, isimler: oyun.isimler.slice(), turlar,
      yuzde: oyun.bitti ? C.yuzde(oyun.kayitlar.map(k => k.puan)) : null
    };
  }
  function arsivYaz() {
    if (!arsivVar()) return Promise.reject(new Error('Arşiv yok'));
    const veri = arsivOyunu();
    const is = arsivSirasi.then(() => window.Arsiv.kaydet(veri));
    arsivSirasi = is.catch(() => {});
    return is;
  }
  // eklenecek: arşive girecek turlar. Hata olursa eklenenler geri alınır.
  function arsivDugmesi(yazi, eklenecek, bittiyse) {
    const d = h('button', { class: 'metinli', onclick: () => {
      const o = oyun; // düğme basıldıktan sonra oyundan çıkılsa da hata yolu bozulmasın
      const eklenen = eklenecek().filter(k => !o.arsivli.includes(k));
      o.arsivli.push(...eklenen);
      d.disabled = true; d.textContent = T('Kaydediliyor');
      arsivYaz().then(() => { bittiyse(o); d.textContent = T('Arşivde'); }, () => {
        o.arsivli = o.arsivli.filter(k => !eklenen.includes(k));
        d.disabled = false; d.textContent = T('Kaydedilemedi, tekrar deneyin');
      });
    } }, yazi);
    return d;
  }

  function acilis() {
    konum = 'acilis';
    const { soru, cevaplar, isimler, sira } = oyun;
    const n = isimler.length;
    const birlikte = soru.tur === 'birlikte';
    const puan = C.grupPuani(soru.tur, cevaplar);
    const kayit = {
      no: oyun.tur, puan, tarih: new Date(), isimler: isimler.slice(),
      soru: { metin: soruMetni(soru), tur: soru.tur, konuAdi: konuAdi(soru) },
      cevaplar: birlikte ? null : cevaplar,
      birlesik: birlikte ? birlestir(sira.map(i => cevaplar[i])) : null,
      sira: birlikte ? sira.slice() : null
    };
    const kaydet = p => {
      oyun.kayitlar.push(Object.assign(kayit, { puan: p }));
      if (oyun.arsivli.includes(kayit)) arsivYaz().catch(() => {}); // puan belli oldu, arşivdeki kayıt güncellenir
      oyun.tur++;
      if (oyun.tur >= oyun.turlar.length) son(); else yeniSoru(oyun.tur % n);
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
    const sonraki = oyun.tur + 1 >= oyun.turlar.length ? T('Sonucu gör') : h('span', { class: 'tek' }, T('Sıradaki: {ad}', { ad: isimler[(oyun.tur + 1) % n] }));
    const arsiv = arsivVar() ? (oyun.arsivli.includes(kayit) ? h('button', { class: 'metinli', disabled: true }, T('Arşivde'))
      : arsivDugmesi(T('Arşive ekle'), () => [kayit], () => {})) : null;
    const puanYazi = puan === null ? T('Aynı kafada mısınız?')
      : puan === 1 && soru.tur === 'hangimiz' && n > 2 ? T('Çoğunluk aynı: 1 puan')
        : [T('Bu sefer değil'), T('Yakın: 1 puan'), T('Aynı kafa: 2 puan')][puan];
    goster((puan === 2 ? 'ortak' : '') + (cizimMi(soru) ? ' dar' : ''),
      h('div', { class: 'ust' }, h('span', {}, `${oyun.tur + 1} / ${oyun.turlar.length}`)),
      h('div', { class: 'it' }, h('h2', {}, kayit.soru.metin), kutular,
        cizimMi(soru) ? h('span', { class: 'kucuk' }, T('Büyütmek için dokunun')) : null,
        h('div', { class: 'altsira' }, arsiv, cizimMi(soru) ? kaydetDugmesi(kayit) : null),
        h('h2', {}, birlikte ? T('Nasıl oldu?') : puanYazi)),
      puan === null
        ? h('div', { class: 'karar' },
          ...(birlikte ? [T('Şaheser'), T('Fena değil'), T('Felaket')] : [T('Aynı kafa'), T('Yakın'), T('Hiç')]).map((y, i) => dugme(y, () => oyla(2 - i), i ? 'bos' : '')))
        : dugme(sonraki, () => kaydet(puan)));
    if (puan === 2) kutla();
  }

  // --- son ---
  function son() {
    konum = 'son';
    oyun.bitti = true;
    if (oyun.arsivli.length) arsivYaz().catch(() => {}); // kayıtlı turların yüzdesi yazılır
    const y = C.yuzde(oyun.kayitlar.map(k => k.puan));
    const kartlar = oyun.kayitlar.map(k => {
      const kart = h('button', { class: 'kayit', 'aria-pressed': 'false', onclick: () => kartlar.forEach(d => d.setAttribute('aria-pressed', d === kart)) },
        h('p', {}, k.soru.metin), cevapKutulari(k));
      return kart;
    });
    const hepsi = arsivVar() ? (oyun.hepsiArsivde ? h('button', { class: 'metinli', disabled: true }, T('Arşivde'))
      : arsivDugmesi(T('Bütün oyunu arşive kaydet'), () => oyun.kayitlar, o => { o.hepsiArsivde = true; })) : null;
    goster('', venn(y / 100),
      h('p', {}, T('Telepati seviyeniz')),
      h('h1', {}, yuzdeYazi(y)),
      h('h2', {}, T(C.seviye(y))),
      dugme(T('Yeniden oyna'), konuSec),
      hepsi,
      kartlar.length ? h('p', { style: 'font-weight:700' }, T('Gecenin en komiği hangisiydi? Dokunup seçin.')) : null,
      ...kartlar.flatMap((kart, i) => cizimMi(oyun.kayitlar[i].soru) ? [kart, kaydetDugmesi(oyun.kayitlar[i])] : [kart]));
  }

  // --- arşiv ekranları ---
  function arsivListe(bilgi) {
    konum = 'arsiv';
    const geri = h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, T('Geri')));
    goster('', geri, h('h2', {}, T('Arşiv')), h('p', { role: 'status' }, arsivVar() ? T('Yükleniyor') : T('Arşiv bu cihazda açılamadı.')));
    if (!arsivVar()) return;
    const no = ekranNo;
    window.Arsiv.liste().then(liste => {
      if (no !== ekranNo) return; // ekran değişti, geç gelen sonuç yazılmasın
      goster('', geri, h('h2', {}, T('Arşiv')),
        bilgi ? h('p', { class: 'hata', role: 'status' }, bilgi) : null,
        liste.length ? liste.map(o => h('button', { class: 'kayit', onclick: () => arsivAyrinti(o.id) },
          h('p', {}, tarihYazi(o.tarih, true)),
          h('p', { class: 'kucuk' }, o.isimler.join(', ')),
          h('p', { class: 'kucuk' }, (o.yuzde === null ? '' : yuzdeYazi(o.yuzde) + ' · ') + T('Soru sayısı: {n}', { n: o.adet }))))
          : h('p', {}, T('Arşiv boş. Bir turdan sonra Arşive ekle düğmesine dokunabilirsiniz.')),
        liste.length ? h('button', { class: 'metinli', onclick: () => onayIste(T('Bütün arşiv silinsin mi? Bu geri alınamaz.'), () => window.Arsiv.hepsiniSil().then(() => arsivListe(), () => arsivListe(T('Silinemedi, tekrar deneyin')))) }, T('Bütün arşivi sil')) : null);
    }, () => { if (no === ekranNo) goster('', geri, h('h2', {}, T('Arşiv')), h('p', { class: 'hata', role: 'status' }, T('Arşiv bu cihazda açılamadı.'))); });
  }

  function arsivAyrinti(id) {
    konum = 'arsivAyrinti';
    const geri = h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: () => arsivListe() }, T('Geri')));
    goster('', geri, h('p', { role: 'status' }, T('Yükleniyor')));
    const no = ekranNo;
    window.Arsiv.getir(id).then(o => {
      if (no !== ekranNo) return;
      if (!o) { arsivListe(); return; }
      goster('', geri, h('h2', {}, tarihYazi(o.tarih, true)),
        h('p', { class: 'kucuk' }, o.isimler.join(', ') + (o.yuzde === null ? '' : ' · ' + yuzdeYazi(o.yuzde))),
        o.turlar.map(t => h('div', { class: 'kayit' }, h('p', {}, t.soru.metin), cevapKutulari({ ...t, isimler: o.isimler }))),
        h('button', { class: 'metinli', onclick: () => onayIste(T('Bu kayıt silinsin mi?'), () => window.Arsiv.sil(id).then(() => arsivListe(), () => arsivListe(T('Silinemedi, tekrar deneyin')))) }, T('Kaydı sil')));
    }, () => { if (no === ekranNo) arsivListe(T('Kayıt açılamadı.')); });
  }

  // --- sorular ve konular ---
  const YENI = '+yeni';

  function soruListesi(bilgi) {
    konum = 'liste';
    const secenekler = tumKonular();
    if (form.konu !== YENI && !secenekler.some(k => k.id === form.konu)) form.konu = secenekler[0].id;
    const metin = h('textarea', { rows: 3, maxlength: 140 });
    const konuAd = h('input', { type: 'text', maxlength: 24, autocomplete: 'off' });
    const konuAdEtiket = h('label', { hidden: form.konu !== YENI }, T('Yeni konunun adı'), konuAd);
    const konu = h('select', { onchange: () => { konuAdEtiket.hidden = konu.value !== YENI; } },
      secenekler.map(k => h('option', { value: k.id }, konuAdiGoster(k))), h('option', { value: YENI }, T('+ Yeni konu aç')));
    konu.value = form.konu;
    const tur = h('select', {}, Object.entries(TURLER).map(([k, v]) => h('option', { value: k }, v())));
    tur.value = form.tur;
    const soruHata = h('p', { class: 'hata', role: 'alert' });
    const konuHata = h('p', { class: 'hata', role: 'alert' });
    const durum = h('p', { class: 'kucuk', role: 'status' }, bilgi);
    const ekle = () => {
      durum.textContent = '';
      const yeni = konu.value === YENI;
      const s = C.soruDenetle(denetimSorulari(), metin.value);
      const k = yeni ? C.konuDenetle(denetimKonulari(), konuAd.value) : null;
      soruHata.textContent = s.hata ? T(s.hata) : ''; konuHata.textContent = k && k.hata ? T(k.hata) : '';
      if (s.hata || (k && k.hata)) return; // biri hatalıysa hiçbir şey kaydedilmez
      let konuId = konu.value;
      if (yeni) {
        konuId = 'konu' + Date.now();
        ozelKonular = ozelKonular.concat({ id: konuId, ad: k.ad }); yaz('ozelKonular', ozelKonular);
      }
      ozeller = ozeller.concat({ id: 'ozel' + Date.now(), konu: konuId, tur: tur.value, metin: s.metin, ozel: true });
      yaz('ozeller', ozeller);
      if (!secili.includes(konuId)) { secili = secili.concat(konuId); yaz('konular', secili); }
      form = { konu: konuId, tur: tur.value };
      soruListesi(T('Eklendi'));
    };
    const sil = q => { ozeller = ozeller.filter(o => o.id !== q.id); yaz('ozeller', ozeller); form = { konu: konu.value, tur: tur.value }; soruListesi(); };
    const konuyuSil = k => onayIste(T('"{ad}" konusu ve içindeki sorular silinsin mi?', { ad: konuAdiGoster(k) }), () => {
      ozelKonular = ozelKonular.filter(o => o.id !== k.id); yaz('ozelKonular', ozelKonular);
      ozeller = ozeller.filter(q => q.konu !== k.id); yaz('ozeller', ozeller);
      secili = secili.filter(id => id !== k.id); yaz('konular', secili);
      soruListesi();
    });
    const satir = q => h('div', { class: 'satir' }, h('span', {}, q.metin),
      h('button', { class: 'metinli', 'aria-label': T('Sil: {metin}', { metin: q.metin }), onclick: () => sil(q) }, T('Sil')));
    const grup = (ad, sorular, k) => h('div', { class: 'grup' },
      h('div', { class: 'ust' }, h('h3', {}, ad), k ? h('button', { class: 'metinli', onclick: () => konuyuSil(k) }, T('Konuyu sil')) : null),
      sorular.length ? sorular.map(satir) : h('p', { class: 'kucuk' }, T('Henüz soru yok')));
    const konulu = tumKonular().map(k => [k, ozeller.filter(q => q.konu === k.id)])
      .filter(([k, sorular]) => sorular.length || ozelKonular.includes(k));
    const yetim = ozeller.filter(q => !tumKonular().some(k => k.id === q.konu));
    goster('',
      h('div', { class: 'ust' }, h('button', { class: 'metinli', onclick: giris }, T('Geri'))),
      h('h2', {}, T('Sorular ve konular')),
      h('label', {}, T('Soru'), metin), soruHata,
      h('label', {}, T('Konu'), konu), konuAdEtiket, konuHata,
      h('label', {}, T('Cevap şekli'), tur),
      dugme(T('Soruyu ekle'), ekle),
      durum,
      ...konulu.map(([k, sorular]) => grup(konuAdiGoster(k), sorular, ozelKonular.includes(k) ? k : null)),
      yetim.length ? grup(T('Kendi sorularımız'), yetim, null) : null);
  }

  document.getElementById('kal').onclick = () => cikis.close();
  document.getElementById('onayVazgec').onclick = () => onay.close();
  document.getElementById('cik').onclick = () => { cikis.close(); giris(); };
  buyuk.onclick = () => buyuk.close(); // nereye dokunulsa kapanır
  // Android geri tuşu. 'cik' dönerse uygulama kapanır.
  window.geriTusu = function () {
    if (onay.open) { onay.close(); return ''; }
    if (buyuk.open) { buyuk.close(); return ''; }
    if (cikis.open) { cikis.close(); return ''; }
    if (konum === 'giris') return 'cik';
    if (konum === 'arsivAyrinti') { arsivListe(); return ''; }
    if (konum === 'liste' || konum === 'son' || konum === 'konular' || konum === 'ayarlar' || konum === 'arsiv') { giris(); return ''; }
    cikis.showModal(); return '';
  };
  giris();
})();

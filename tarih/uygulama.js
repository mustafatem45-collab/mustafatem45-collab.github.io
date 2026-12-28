{
'use strict';
const $ = s => document.querySelector(s), app = $('#app');
const { RENK, nesne } = CIZIM;
const KONU = {}, KART = {};
KONULAR.forEach(k => { KONU[k.id] = k; k.ids = k.kart.map(([on, arka, e, yil], n) => { const id = k.id + (n + 1); KART[id] = { id, on, arka, e, yil, k: k.id }; return id; }); });
const TUM = Object.keys(KART), CIKAN = TUM.filter(i => KART[i].yil);

/* Kayıt: c[kart] = [kutu, tekrarGünü, zaman, ilkGün]. Kutu 0-1: bilemedi, 2 ve üstü: biliyor. Yalnız bu telefonda durur. */
const ANAHTAR = 'oabt-tarih-v1', ARALIK = [0, 1, 3, 7, 16, 35, 60], GUNLUK_YENI = 20;
const gun = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
function temizle(x) {
  const c = {};
  Object.entries(x && x.c || {}).forEach(([k, v]) => { if (KART[k] && Array.isArray(v) && v.length === 4 && v.every(Number.isFinite) && v[0] in ARALIK) c[k] = v; });
  return { v: 1, c };
}
let S = temizle(); try { S = temizle(JSON.parse(localStorage.getItem(ANAHTAR))); } catch (e) {}
let kayitHata = false;
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); kayitHata = false; } catch (e) { kayitHata = true; } };

const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bilinen = ids => ids.filter(i => S.c[i] && S.c[i][0] > 1).length;
const GRUP = [['Tarih', 'abcdefghijkl'], ['Coğrafya', 'mnop'], ['Vatandaşlık ve toplum', 'qrst']];
const sinav = y => { const p = y.split(', '), o = p.filter(x => !x.startsWith('AGS')), a = p.filter(x => x.startsWith('AGS')); return [o.length ? 'ÖABT ' + o.join(', ') : '', ...a].filter(Boolean).join(', '); };
const zor = () => TUM.filter(i => S.c[i] && S.c[i][0] < 2);
function bugunku() {
  const g = gun(), eski = TUM.filter(i => S.c[i] && S.c[i][1] <= g), acilan = TUM.filter(i => S.c[i] && S.c[i][3] === g).length;
  const yeni = TUM.filter(i => !S.c[i]), ilk = karistir(yeni.filter(i => KART[i].yil)), son = karistir(yeni.filter(i => !KART[i].yil)), sec = [];
  // Üç yeni karttan ikisi sınavda çıkmış konulardan gelir
  while (sec.length < GUNLUK_YENI - acilan && (ilk.length || son.length)) sec.push((sec.length % 3 < 2 && ilk.length || !son.length ? ilk : son).shift());
  return [...karistir(eski), ...sec];
}
function yaz(id, bildi) {
  const g = gun(), e = S.c[id], kutu = bildi ? Math.min(ARALIK.length - 1, e ? e[0] + 1 : 2) : 0;
  S.c[id] = [kutu, g + ARALIK[kutu], Date.now(), e ? e[3] : g]; kaydet();
}

/* Oyunlar: yalnız alıştırma, kart ilerlemesine yazmaz */
const sonuc = (yuz, b, m, is, ad) => `<section class="sahne">${CIZIM.sahne(yuz)}<h1>${b}</h1><p>${m}</p></section><div class="yigin"><button class="btn ana" id="yine" data-is="${is}">${ad}</button><button class="btn" id="don" data-is="ana">Ana ekrana dön</button></div>`;
const SRENK = 'abcdfhjkil', ERENK = 'daeigfjkl';
function siraTur(tur, hata, eski) {
  let i; do i = Math.floor(Math.random() * OLAY.length); while (eski.includes(i));
  const o = karistir(OLAY[i].o).slice(0, 4);
  return { ad: 'sira', d: OLAY[i], renk: SRENK[i], o, dogru: [...o].sort((a, b) => a[0] - b[0]), yer: 0, kotu: -1, tur, hata, eski: [...eski, i] };
}
let sonEs = -1;
const sade = s => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f’']/g, '').replace(/ı/g, 'i');
let DIZIN;
function araYaz() {
  const k = sade($('#q').value).split(/\s+/).filter(Boolean); DIZIN = DIZIN || TUM.map(i => [i, sade([KART[i].on, KART[i].arka, KART[i].e].join(' '))]);
  const v = k.join('').length < 2 ? null : DIZIN.filter(([, m]) => k.every(x => m.includes(x))).map(x => x[0]);
  $('#adet').textContent = !v ? '' : !v.length ? 'Bu kelimeyle kart yok.' : v.length > 30 ? `${v.length} kart bulundu, ilk 30 tanesi aşağıda.` : `${v.length} kart bulundu.`;
  $('#bul').innerHTML = (v || []).slice(0, 30).map(i => `<article class="bulunan" ${rk(KART[i].k)}><span class="soft kucuk">${KONU[KART[i].k].ad}</span><h3>${KART[i].on}</h3><b>${KART[i].arka}</b><p>${KART[i].e}</p></article>`).join('');
}

/* Görünümler */
let G = { ad: 'ana' };
const rk = k => `style="--r:${RENK[k]}"`, cubuk = (a, b) => `<div class="cubuk" aria-hidden="true"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;
const SIMGEDEN = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const E = {
  ana() {
    const b = bugunku().length, z = zor().length, n = bilinen(TUM), biten = KONULAR.filter(k => bilinen(k.ids) >= k.ids.length / 2).map(k => RENK[k.id]);
    return `<section class="kapak">${CIZIM.kapak(biten)}<div class="balon"><h1>${b ? 'Biraz çalışalım mı?' : 'Bugünlük bitti'}</h1><p>${n ? `${TUM.length} kartın ${n} tanesini biliyorsun.` : `${TUM.length} kart seni bekliyor.`}</p></div>
      <button class="ayar" id="ayar" data-is="ayarlar" aria-label="Ayarlar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button></section>
    ${SIMGEDEN || navigator.standalone === undefined ? '' : '<div class="not"><h3>Önce ana ekrana ekle</h3><p>Safari’de Paylaş düğmesine, sonra Ana Ekrana Ekle’ye bas ve hep o simgeden aç. Burada baktıkların simgeye geçmez.</p></div>'}
    ${kayitHata ? '<div class="not"><h3>İlerlemen kaydedilemiyor</h3><p>Gizli sekmede olabilirsin. Linki normal sekmede aç.</p></div>' : ''}
    <section class="yigin"><button class="btn ana" id="basla" data-is="${b ? 'bugun' : 'karisik'}">${b ? `Bugünkü ${b} karta başla` : 'Karışık 20 kart'}</button>
    <div class="ikili"><button class="sayi" id="b-cikan" data-is="cikan">${nesne('kart')}<b>${CIKAN.length}</b><span>çıkmış konu</span></button><button class="sayi" id="b-zor" data-is="zor" ${z ? '' : 'disabled'}>${nesne('yildiz')}<b>${z}</b><span>bilemediğim</span></button></div><button class="btn ince" id="b-ara" data-is="ara">Kartlarda ara</button></section>
    <section class="yigin"><h2>Tarih oyunları</h2><div class="ikili"><button class="oyun" id="b-sira" data-is="sira" ${rk('i')}><b>Sıraya diz</b>Hangisi önce oldu?</button><button class="oyun" id="b-esle" data-is="esle" ${rk('f')}><b>Eşleştir</b>Çiftleri bul</button></div></section>
    <section class="yigin">${GRUP.map(([ad, h]) => `<h2>${ad}</h2><div class="konular">${KONULAR.filter(k => h.includes(k.id)).map(k => { const n = bilinen(k.ids); return `<button class="konu" id="u-${k.id}" data-konu="${k.id}" ${rk(k.id)}><b>${k.ad}</b>${nesne(k.id)}<span class="ilr"><span>${n}/${k.ids.length}</span>${cubuk(n, k.ids.length)}</span></button>`; }).join('')}</div>`).join('')}</section>`;
  },
  kart() {
    if (!G.sira.length) {
      const y = G.y.size, kn = KONU[G.k];
      return `<section class="sahne">${CIZIM.sahne(y > G.top / 2 ? 'normal' : 'mutlu')}<h1>Kartlar bitti</h1><p>${G.top} karttan ${G.top - y} tanesini ilk seferde bildin.${y ? ' Bilemediklerin yarın yine gelecek.' : ''}</p></section>
      <div class="yigin"><button class="btn ana" id="don" data-is="ana">Ana ekrana dön</button>${kn ? `<button class="btn" id="yine" data-konu="${kn.id}">${kn.ad}, yeniden</button>` : ''}</div>`;
    }
    const k = KART[G.sira[0]];
    return `<div class="ust" ${rk(k.k)}><div class="sat"><button class="geri" id="cik" data-is="ana">Çık</button><span class="etiket">${KONU[k.k].ad}</span></div><h2 class="soft" style="font-size:15px">${G.sira.length} kart kaldı</h2>${cubuk(G.top - G.sira.length, G.top)}</div>
    <button class="kart ${G.acik ? 'acildi' : ''}" id="kart" data-is="cevir" aria-live="polite" ${rk(k.k)}><span class="on">${nesne(k.k)}<strong>${k.on}</strong>${k.yil && !G.acik ? `<span class="yil">Bu konu çıktı: ${sinav(k.yil)}</span>` : ''}</span>${G.acik ? `<span class="arka"><b>${k.arka}</b><span>${k.e}</span></span>` : ''}</button>
    <div class="alt"><div>${G.acik ? '<button class="btn" id="yok" data-cevap="0">Bilemedim</button><button class="btn ana" id="bildim" data-cevap="1">Bildim</button>' : '<button class="btn ana" id="cevir" data-is="cevir">Cevabı göster</button>'}</div></div>`;
  },
  sira() {
    if (G.tur > 5) return sonuc(G.hata < 5 ? 'mutlu' : 'normal', 'Sıralama bitti', G.hata ? `5 sıralamada ${G.hata} kez yanıldın.` : 'Hiç yanılmadın.', 'sira', 'Yeniden oyna');
    const bitti = G.yer === G.dogru.length;
    return `<div class="ust" ${rk(G.renk)}><div class="sat"><button class="geri" id="cik" data-is="ana">Çık</button><span class="etiket">${G.d.ad}</span></div><h2>En eskiden başla</h2><p class="soft">${G.tur}. sıralama, toplam 5</p></div>
    <div class="yigin">${G.o.map((x, i) => { const s = G.dogru.indexOf(x), tamam = s < G.yer; return `<button class="sec ${tamam ? 'dogru' : G.kotu === i ? 'yanlis' : ''}" id="s${i}" data-s="${i}" ${tamam ? 'disabled' : ''}>${x[2]}${tamam ? `<small>${s + 1}. sırada, ${x[1]}</small>` : ''}</button>`; }).join('')}</div>
    <p class="mesaj" role="status">${bitti ? 'Sıra tamam.' : G.kotu >= 0 ? 'Ondan önce olan var.' : ''}</p>${bitti ? `<button class="btn ana" id="ileri" data-is="siraIleri">${G.tur < 5 ? 'Sonraki' : 'Bitir'}</button>` : ''}`;
  },
  esle() {
    const bitti = G.tamam.size === G.p.length, dg = (y, i) => { const no = y ? G.sag[i] : i, ok = G.tamam.has(no), k = G.kotu && G.kotu[y] === i; return `<button class="sec ${ok ? 'dogru' : k ? 'yanlis' : ''}" id="e${y}${i}" data-e="${y}${i}" aria-pressed="${G.sec[y] === i}" ${ok ? 'disabled' : ''}>${G.p[no][y]}</button>`; };
    return `<div class="ust" ${rk(G.renk)}><div class="sat"><button class="geri" id="cik" data-is="ana">Çık</button><span class="etiket">${G.d.ad}</span></div><h2>Çiftleri bul</h2><p class="soft">Soldan birine, sonra sağdaki eşine dokun.</p></div>
    <div class="esler"><div>${G.p.map((_, i) => dg(0, i)).join('')}</div><div>${G.p.map((_, i) => dg(1, i)).join('')}</div></div>
    <p class="mesaj" role="status">${bitti ? (G.hata ? `Hepsi tamam, ${G.hata} kez yanıldın.` : 'Hepsi tamam, hiç yanılmadın.') : G.kotu ? 'Bu ikisi eş değil.' : ''}</p>${bitti ? '<button class="btn ana" id="ileri" data-is="esle">Yeni eşleştirme</button><button class="btn" id="don" data-is="ana">Ana ekrana dön</button>' : ''}`;
  },
  ara() { return `<div><button class="geri" id="geri" data-is="ana">Geri</button><h1>Kartlarda ara</h1></div><label for="q">Kelime yaz<input type="search" id="q" placeholder="Örnek: Lozan" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label><p class="soft" id="adet" role="status"></p><section class="yigin" id="bul"></section>`; },
  ayarlar() {
    return `<div><button class="geri" id="geri" data-is="ana">Geri</button><h1>Ayarlar</h1></div>
    <section class="yigin"><h2>Yedek</h2><p>İlerlemen yalnız bu telefonda duruyor. Simgeyi silersen ya da telefon değiştirirsen gider. Arada bir kodu kopyalayıp notlarında sakla.</p>
      <button class="btn" id="kopya" data-is="kopya">Yedek kodunu kopyala</button><label>Yedekten geri yükle<textarea id="kod" placeholder="Kodu buraya yapıştır" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></label><button class="btn" id="yukle" data-is="yukle">Geri yükle</button><p id="ymsj" aria-live="polite"></p></section>
    <section class="yigin"><h2>Kartlar hakkında</h2><p>Kartlar bu uygulama için yapay zekâyla yazıldı, çıkmış soruların kendisi değildir. Sınav yılı yazan kartların konusu o sınavda soruldu. 2021 ve sonrasında ÖSYM soruların yalnız bir kısmını açıkladığı için o yıllar eksiktir. Ders kitabında farklı bir bilgi görürsen kitabı esas al.</p>
      <h3>ÖSYM kitapçıkları</h3><ul><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2014/KPSS/SINAVSORULARI/2014KPSSOABTSosyalBilgiler.pdf">ÖABT 2014</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2015/KPSS/SINAVSORULARI/2015KPSSOABTSosyalBilgiler.pdf">ÖABT 2015</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2016/KPSS/OABT/SOSYALBILGILER20082016.pdf">ÖABT 2016</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2017/KPSS/SINAVSORULARI/2017KPSSOABTSosyalBilgileri.pdf">ÖABT 2017</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2018/KPSS/SINAVSORULARI/2018KPSSOABTSosyalBilgiler12112019.pdf">ÖABT 2018</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2019/KPSS/SINAVSORULARI/2019_OABT_Sosyal_Bilgiler.pdf">ÖABT 2019</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2020/KPSS/SINAVSORULARI/2020_OABT_Sosyal_Bilgiler.pdf">ÖABT 2020</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2025/MEB-AGS/ags_kitapcik13072025.pdf">AGS 2025</a></li></ul></section>
    <button class="btn ince" id="sifirla" data-is="sifirla" style="color:var(--no)">Bütün ilerlemeyi sil</button>`;
  }
};
function ciz() { app.className = G.ad === 'ana' ? 'hero' : G.ad === 'kart' && G.sira.length ? 'tam' : ''; app.innerHTML = E[G.ad](); }
function git(g) { G = g; ciz(); scrollTo(0, 0); const h = $('#app h1, #app h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
const kartlar = (ids, k) => ids.length && git({ ad: 'kart', sira: ids, top: ids.length, y: new Set(), k, acik: false });
// Konuda önce bilinmeyenler sırayla gelir. Hepsi biliniyorsa konu baştan karışık döner.
const konuKart = k => { const a = KONU[k].ids.filter(i => !S.c[i] || S.c[i][0] < 2); kartlar(a.length ? a : karistir(KONU[k].ids), k); };

const IS = {
  sira: () => git(siraTur(1, 0, [])), siraIleri: () => git(G.tur < 5 ? siraTur(G.tur + 1, G.hata, G.eski) : { ...G, tur: 6 }),
  esle() { let i; do i = Math.floor(Math.random() * CIFT.length); while (i === sonEs); sonEs = i; git({ ad: 'esle', d: CIFT[i], renk: ERENK[i], p: karistir(CIFT[i].o).slice(0, 5), sag: karistir([0, 1, 2, 3, 4]), sec: [-1, -1], tamam: new Set(), kotu: null, hata: 0 }); },
  ara() { git({ ad: 'ara' }); $('#q').addEventListener('input', araYaz); $('#q').focus(); },
  ana: () => git({ ad: 'ana' }), ayarlar: () => git({ ad: 'ayarlar' }),
  bugun: () => kartlar(bugunku()), karisik: () => kartlar(karistir(TUM).slice(0, 20)), cikan: () => { const a = karistir(CIKAN); kartlar([...a.filter(i => !S.c[i] || S.c[i][0] < 2), ...a.filter(i => S.c[i] && S.c[i][0] > 1)].slice(0, 20)); }, zor: () => kartlar(karistir(zor()).slice(0, 30)),
  cevir() { G.acik = !G.acik; ciz(); $(G.acik ? '#bildim' : '#cevir').focus({ preventScroll: true }); },
  async kopya() { const k = btoa(JSON.stringify(S)); try { await navigator.clipboard.writeText(k); $('#ymsj').textContent = 'Kod kopyalandı.'; } catch (e) { $('#kod').value = k; $('#kod').select(); $('#ymsj').textContent = 'Kod kutuya yazıldı, oradan kopyala.'; } },
  yukle() {
    let g; try { g = JSON.parse(atob($('#kod').value.replace(/\s/g, ''))); if (g.v !== 1 || !g.c) throw 0; } catch (e) { $('#ymsj').textContent = 'Bu kod okunamadı. Kodun tamamını yapıştırdığından emin ol.'; return; }
    Object.entries(temizle(g).c).forEach(([k, v]) => { if (!S.c[k] || v[2] > S.c[k][2]) S.c[k] = v; }); kaydet(); $('#ymsj').textContent = 'Yedek yüklendi.';
  },
  sifirla() { $('#sor-b').textContent = 'Bütün ilerleme silinsin mi?'; $('#sor-m').textContent = 'Bildiğin ve bilemediğin kartların kaydı silinir. Geri alınamaz.'; $('#sor-e').textContent = 'Sil'; $('#sor-e').onclick = () => { $('#sor').close(); S = temizle(); kaydet(); IS.ana(); }; $('#sor').showModal(); }
};
$('#sor-h').onclick = () => $('#sor').close();
document.addEventListener('click', o => {
  const b = o.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.konu) return konuKart(b.dataset.konu);
  if (b.dataset.s) {
    const i = +b.dataset.s; if (G.dogru[G.yer] === G.o[i]) { G.yer++; G.kotu = -1; if (G.yer === 3) G.yer = 4; } else { G.kotu = i; G.hata++; }
    ciz(); const n = $('#ileri') || (G.kotu < 0 ? $('.sec:not(:disabled)') : $('#s' + i)); n.focus({ preventScroll: true }); return;
  }
  if (b.dataset.e) {
    const y = +b.dataset.e[0], i = +b.dataset.e[1]; G.kotu = null; G.sec[y] = G.sec[y] === i ? -1 : i;
    if (G.sec[0] >= 0 && G.sec[1] >= 0) { if (G.sag[G.sec[1]] === G.sec[0]) G.tamam.add(G.sec[0]); else { G.kotu = [...G.sec]; G.hata++; } G.sec = [-1, -1]; }
    ciz(); const n = $('#ileri') || $('#e' + y + i); (n.disabled ? $('.sec:not(:disabled)') : n).focus({ preventScroll: true }); return;
  }
  if (b.dataset.cevap) {
    const id = G.sira.shift(), ok = b.dataset.cevap === '1';
    // Bu turda bir kez bilinemeyen kart sonradan bilinse de yarın yine gelsin
    if (!ok) { G.y.add(id); yaz(id, false); G.sira.push(id); } else if (G.y.has(id)) { const g = gun(); S.c[id] = [1, g + 1, Date.now(), S.c[id] ? S.c[id][3] : g]; kaydet(); } else yaz(id, true);
    G.acik = false; ciz(); scrollTo(0, 0); const n = $('#cevir') || $('h1'); if (n) n.focus({ preventScroll: true }); return;
  }
  if (b.dataset.is) IS[b.dataset.is]();
});
// Uygulama ertesi gün arka plandan dönerse ana ekran tazelensin
document.addEventListener('visibilitychange', () => { if (!document.hidden && G.ad === 'ana') ciz(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
ciz();
}

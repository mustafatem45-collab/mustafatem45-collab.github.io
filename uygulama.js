{
'use strict';
const $ = (s, k = document) => k.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const app = $('#app'), menu = $('#menu');
const { RENK, nesne } = CIZIM, SIMGEDEN = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

/* ---------- İçerik dizinleri ---------- */
// Tarih, coğrafya ve toplum konuları da eğitim konularıyla aynı düzene girer (alan: 1). Bunlarda ilerleme karta göre sayılır.
KONULAR.forEach(k => UNITELER.push({ id: k.id, ad: k.ad, alan: 1, ozet: [], soru: ALANSORU[k.id].map((s, n) => [k.id + 'q' + (n + 1), ...s]), kart: k.kart.map(([on, arka, e, yil], n) => [k.id + (n + 1), on, arka, e, yil]) }));
const SORU = {}, KART = {}, UNITE = {};
UNITELER.forEach(u => {
  UNITE[u.id] = u;
  u.soru.forEach(([id, q, o, e]) => SORU[id] = { id, q, o, e, u: u.id });
  u.kart.forEach(([id, on, arka, e, yil]) => KART[id] = { id, on, arka, e, yil, u: u.id });
});
// Hangisi: karıştırılan kavram çiftleri, her örnek ayrı bir kart
const HANGI = {}, HKONU = {};
HANGISI.forEach(([p, u, a, b, fark, ornek]) => ornek.forEach(([q, c, e], n) => { const id = p + '-' + n; HANGI[id] = { id, p, u, ad: [a, b], fark, q, c, e }; (HKONU[u] = HKONU[u] || []).push(id); }));

// Ders seçimi: ana ekran, konular ve kartlar yalnız seçilen dersi gösterir. Boşsa hepsi.
const DERSLER = { tarih: ['Tarih', 'abcdefghijkl'], cografya: ['Coğrafya', 'mnop'], toplum: ['Vatandaşlık', 'qrst'], egitim: ['Eğitim', ''] };
Object.entries(DERSLER).forEach(([d, x]) => UNITELER.forEach(u => { if (u.alan ? x[1].includes(u.id) : d === 'egitim') u.ders = d; }));
const DERSADI = { tarih: 'Tarih', cografya: 'Coğrafya', toplum: 'Vatandaşlık ve toplum', egitim: 'Eğitim bilimleri' };
let DERS = ''; try { DERS = localStorage.getItem('ders-secimi') || ''; } catch (e) {} if (!DERSLER[DERS]) DERS = '';
const dersli = u => !DERS || UNITE[u].ders === DERS;
const dersSec = () => `<div class="dersler" role="group" aria-label="Ders seç">${[['', ['Hepsi']], ...Object.entries(DERSLER)].map(([d, x]) => `<button id="ders-${d || 'hepsi'}" data-ders="${d}" aria-pressed="${d === DERS}">${x[0]}</button>`).join('')}</div>`;

/* ---------- Tarih ---------- */
const gunNo = (t = Date.now()) => Math.floor((t - new Date(t).getTimezoneOffset() * 6e4) / 864e5);
const dakika = sn => { sn = Math.max(0, Math.round(sn)); const s = Math.floor(sn / 3600), d = Math.floor(sn / 60) % 60; return (s ? s + ':' + String(d).padStart(2, '0') : d) + ':' + String(sn % 60).padStart(2, '0'); };
const sayi = n => (Math.round(n * 100) / 100).toLocaleString('tr-TR');

/* ---------- Kayıt ----------
 q[id] = [çözülme, doğru, sonDoğruMu, ts]   c[id] = [kutu, tekrarGünü, ts, ilkGün]
 w[id] = [kalanDoğru, ts]   r[ünite] = ts   h[hangisi örneği] = [çözülme, sonDoğruMu, ts]   d[gün] = [soru, kart]
 m = denemeler   run = yarım kalan çalışma   sil = sıfırlama zamanı */
const YENI = () => ({ v: 1, q: {}, c: {}, w: {}, r: {}, h: {}, d: {}, m: [], run: { ts: 0 }, sil: 0 });
const ANAHTAR = 'egitim-bilimleri-v1';
let S = YENI();

const say = x => typeof x === 'number' && isFinite(x);
// Dışarıdan gelen kaydı (veritabanı, yedek kodu) denetleyip yalnız tanıdığımız alanları alır.
function temizle(x) {
  const T = YENI();
  if (!x || typeof x !== 'object') return T;
  const al = (ad, bilinen, n) => Object.entries(x[ad] || {}).forEach(([k, v]) => { if (bilinen[k] && Array.isArray(v) && v.length === n && v.every(say)) T[ad][k] = v; });
  al('q', SORU, 4); al('c', KART, 4); al('w', SORU, 2); al('h', HANGI, 3);
  Object.entries(x.r || {}).forEach(([k, v]) => { if (UNITE[k] && say(v)) T.r[k] = v; });
  Object.entries(x.d || {}).forEach(([k, v]) => { if (/^\d+$/.test(k) && Array.isArray(v) && v.every(say)) T.d[k] = [v[0] || 0, v[1] || 0]; });
  if (Array.isArray(x.m)) T.m = x.m.filter(m => m && say(m.t) && DENEME[m.tur] && Array.isArray(m.ids) && m.ids.every(i => SORU[i]) && m.c && say(m.sure))
    .map(m => ({ t: m.t, tur: m.tur, ids: m.ids, c: cevapSuz(m.c), sure: m.sure }));
  const r = x.run;
  if (r && say(r.ts)) T.run = Array.isArray(r.ids) && r.ids.length && r.ids.every(i => SORU[i]) && r.sira
    ? { tur: r.tur, ids: r.ids, sira: Object.fromEntries(r.ids.map(i => [i, /^[0-4]{5}$/.test(r.sira[i]) && new Set(r.sira[i]).size === 5 ? r.sira[i] : '01234'])), i: Math.min(Math.max(0, r.i | 0), r.ids.length - 1), c: cevapSuz(r.c), bas: r.bas || r.ts, bit: say(r.bit) ? r.bit : 0, u: UNITE[r.u] ? r.u : '', ts: r.ts }
    : { ts: r.ts };
  T.sil = say(x.sil) ? x.sil : 0;
  return T;
}
const cevapSuz = c => Object.fromEntries(Object.entries(c || {}).filter(([k, v]) => SORU[k] && Number.isInteger(v) && v >= 0 && v < 5));

// İki kaydı birleştirir: her öge için en son yazılan kazanır.
function birlestir(A, B) {
  const R = YENI(), sil = R.sil = Math.max(A.sil, B.sil);
  [['q', 3], ['c', 2], ['w', 1], ['h', 2]].forEach(([ad, z]) => [A, B].forEach(X => Object.entries(X[ad]).forEach(([k, v]) => { if (v[z] > sil && (!R[ad][k] || v[z] > R[ad][k][z])) R[ad][k] = v; })));
  [A, B].forEach(X => {
    Object.entries(X.r).forEach(([k, v]) => { if (Math.abs(v) > sil && Math.abs(v) > Math.abs(R.r[k] || 0)) R.r[k] = v; });
    if (X.sil === sil) Object.entries(X.d).forEach(([k, v]) => { const o = R.d[k] || [0, 0]; R.d[k] = [Math.max(o[0], v[0]), Math.max(o[1], v[1])]; });
    X.m.forEach(m => { if (m.t > sil && !R.m.some(n => n.t === m.t)) R.m.push(m); });
    if (X.run.ts > R.run.ts && X.run.ts > sil) R.run = X.run;
  });
  R.m.sort((a, b) => a.t - b.t); R.m = R.m.slice(-30);
  return R;
}

// Silme işleminden önce alınmış bir yedeğin geri yüklenebilmesi için eski zamanları silmeden sonraya taşır.
function tazele(g, sil) {
  if (g.sil >= sil) return g;
  const t = v => v > sil ? v : sil + 1;
  Object.values(g.q).forEach(v => v[3] = t(v[3])); Object.values(g.c).forEach(v => v[2] = t(v[2])); Object.values(g.w).forEach(v => v[1] = t(v[1])); Object.values(g.h).forEach(v => v[2] = t(v[2]));
  Object.keys(g.r).forEach(k => { g.r[k] = Math.sign(g.r[k]) * t(Math.abs(g.r[k])); });
  g.m.forEach((m, i) => { if (m.t <= sil) m.t = sil + 1 + i; });
  g.sil = sil; return g;
}

let kayitHata = false;
const oku = a => { try { return temizle(JSON.parse(localStorage.getItem(a))); } catch (e) { return YENI(); } };
// Eski Sosyal kartlar uygulamasının kaydı (oabt-tarih-v1) da aynı kart biçimindedir, açılışta içeri alınır.
const yerelOku = () => birlestir(oku(ANAHTAR), oku('oabt-tarih-v1'));
function kaydet() { try { localStorage.setItem(ANAHTAR, JSON.stringify(S)); kayitHata = false; } catch (e) { kayitHata = true; } }
const durumHtml = () => kayitHata ? '<div class="not"><h3>İlerlemen kaydedilemiyor</h3><p>Gizli sekmede olabilirsin. Linki normal sekmede aç.</p></div>'
  : SIMGEDEN || navigator.standalone === undefined ? '' : '<div class="not"><h3>Önce ana ekrana ekle</h3><p>Safari’de Paylaş düğmesine, sonra Ana Ekrana Ekle’ye bas ve hep o simgeden aç. Burada çözdüklerin simgeye geçmez.</p></div>';

/* ---------- Çalışma mantığı ---------- */
const karistir = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gunluk = i => { const g = gunNo(), d = S.d[g] || [0, 0]; S.d[g] = i ? [d[0], d[1] + 1] : [d[0] + 1, d[1]]; };
function sonucYaz(id, dogru) {
  const t = Date.now(), e = S.q[id] || [0, 0, 0, 0];
  S.q[id] = [e[0] + 1, e[1] + (dogru ? 1 : 0), dogru ? 1 : 0, t];
  if (!dogru) S.w[id] = [2, t]; else if (S.w[id] && S.w[id][0] > 0) S.w[id] = [S.w[id][0] - 1, t];
  gunluk(0);
}
const yanlislar = () => Object.keys(S.w).filter(k => S.w[k][0] > 0).sort((a, b) => S.w[b][1] - S.w[a][1]);
const dogruSay = ids => ids.filter(i => S.q[i] && S.q[i][2]).length;
const unSoru = u => u.soru.map(s => s[0]);
const TUM = Object.keys(SORU), KARTLAR = Object.keys(KART), CIKAN = KARTLAR.filter(i => KART[i].yil);
const bilinen = ids => ids.filter(i => S.c[i] && S.c[i][0] > 1).length;
const zor = () => KARTLAR.filter(i => S.c[i] && S.c[i][0] < 2 && dersli(KART[i].u));
// Konunun ilerlemesi [bilinen, toplam]: eğitimde soru, diğer derslerde kart
const ilerle = u => u.alan ? [bilinen(u.kart.map(k => k[0])), u.kart.length] : [dogruSay(unSoru(u)), u.soru.length];

const DENEME = {
  tam: { ad: 'Eğitim denemesi', sn: 41 * 60, n: 30, not: '30 soru, 41 dakika. Eğitim bilimleri konularından karışık.', renk: '#b8294f' },
  kisa: { ad: 'Kısa eğitim denemesi', sn: 20 * 60, n: 15, not: '15 soru, 20 dakika.', renk: '#74489b' },
  alan: { ad: 'Alan denemesi', sn: 45 * 60, n: 30, not: '30 soru, 45 dakika. Tarih, coğrafya ve vatandaşlıktan karışık.', renk: '#17727a', alan: 1 }
};
// Üniteler arasında dengeli, az çözülmüş soruları öne alan seçim
function sec(ids, n) {
  const grup = {};
  karistir(ids).sort((a, b) => (S.q[a] ? S.q[a][0] : 0) - (S.q[b] ? S.q[b][0] : 0)).forEach(i => (grup[SORU[i].u] = grup[SORU[i].u] || []).push(i));
  const c = [], g = karistir(Object.values(grup));
  while (c.length < n && g.some(x => x.length)) g.forEach(x => { if (x.length && c.length < n) c.push(x.shift()); });
  return c;
}
function basla(tur, ids, u = '') {
  if (!ids.length) return;
  const t = Date.now(), D = DENEME[tur];
  S.run = { tur, ids, sira: Object.fromEntries(ids.map(i => [i, karistir([0, 1, 2, 3, 4]).join('')])), i: 0, c: {}, bas: t, bit: D ? t + D.sn * 1000 : 0, u, ts: t };
  kaydet(); git('soru');
}
function gunlukSet() {
  const T = TUM.filter(i => dersli(SORU[i].u)), y = karistir(yanlislar().filter(i => T.includes(i))).slice(0, 3), bilinmeyen = T.filter(i => !y.includes(i) && !(S.q[i] && S.q[i][2]));
  const yeni = sec(bilinmeyen, 10 - y.length);
  yeni.push(...sec(T.filter(i => !y.includes(i) && !yeni.includes(i)), 10 - y.length - yeni.length));
  return karistir([...y, ...yeni]);
}
const puanla = m => {
  const r = { d: 0, y: 0, b: 0, bol: {} };
  m.ids.forEach(i => { const x = r.bol[SORU[i].u] = r.bol[SORU[i].u] || { d: 0, y: 0, b: 0 }, k = !(i in m.c) ? 'b' : m.c[i] === 0 ? 'd' : 'y'; r[k]++; x[k]++; });
  r.net = r.d - r.y / 4; return r;
};
function denemeBitir() {
  const R = S.run; if (!R.ids) return;
  const t = Date.now(), m = { t, tur: R.tur, ids: R.ids, c: R.c, sure: Math.round((Math.min(t, R.bit) - R.bas) / 1000) };
  R.ids.forEach(i => { if (i in R.c) sonucYaz(i, R.c[i] === 0); });
  S.m.push(m); S.m = S.m.slice(-30); S.run = { ts: t }; kaydet(); git('sonuc', { t });
}
const yarim = () => S.run.ids && !(S.run.bit === 0 && S.run.ids.every(i => i in S.run.c));

const ARALIK = [0, 1, 3, 7, 16, 35, 60];
const GUNLUK_YENI = 20;
function kartSirasi(u) {
  const g = gunNo(), hepsi = KARTLAR.filter(i => u ? KART[i].u === u : dersli(KART[i].u));
  const eski = hepsi.filter(i => S.c[i] && S.c[i][1] <= g), yeni = hepsi.filter(i => !S.c[i]);
  if (u) return [...karistir(eski), ...yeni];
  // Üç yeni karttan ikisi sınavda çıkmış konulardan gelir
  const n = GUNLUK_YENI - hepsi.filter(i => S.c[i] && S.c[i][3] === g).length, ilk = karistir(yeni.filter(i => KART[i].yil)), son = karistir(yeni.filter(i => !KART[i].yil)), sira = [];
  while (sira.length < n && (ilk.length || son.length)) sira.push((sira.length % 3 < 2 && ilk.length || !son.length ? ilk : son).shift());
  return [...karistir(eski), ...sira];
}
function kartYaz(id, p) {
  const g = gunNo(), e = S.c[id], k = e ? e[0] : 0;
  const kutu = p === 0 ? 0 : p === 1 ? Math.max(1, k - 1) : Math.min(ARALIK.length - 1, k + (e ? 1 : 2));
  S.c[id] = [kutu, g + (p === 1 ? 1 : ARALIK[kutu]), Date.now(), e ? e[3] : g];
  if (p) gunluk(1); kaydet();
}

// Hangisi turu: önce hiç görülmeyen ve son seferde bilinemeyen örnekler
const hBilinen = ids => ids.filter(i => S.h[i] && S.h[i][1]).length;
function oyunBasla(u) {
  const o = i => S.h[i] ? S.h[i][1] * 100 + S.h[i][0] : 0;
  const sira = karistir(karistir(u ? HKONU[u] : Object.keys(HANGI)).sort((a, b) => o(a) - o(b)).slice(0, 10));
  git('oyun', { sira, yon: sira.map(() => Math.random() < .5 ? 1 : 0), i: 0, c: -1, y: [], u: u || '' });
}

/* Oyunlar: yalnız alıştırma, kart ilerlemesine yazmaz */
const sonuc = (yuz, b, m, is, ad) => `<section class="sahne">${CIZIM.sahne(yuz)}<h1>${b}</h1><p>${m}</p></section><div class="yigin"><button class="btn ana" id="yine" data-is="${is}">${ad}</button><button class="btn" id="don" data-git="hangisi">Oyunlara dön</button></div>`;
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
  // Kartların yanında eğitim konu özetlerinde de arar: [konu, başlık, cevap, açıklama]
  DIZIN = DIZIN || [...KARTLAR.map(i => [KART[i].u, KART[i].on, KART[i].arka, KART[i].e]), ...UNITELER.flatMap(u => u.ozet.map(([b, m]) => [u.id, b, '', m]))].map(x => [x, sade(x.slice(1).join(' '))]);
  const k = sade($('#q').value).split(/\s+/).filter(Boolean), v = k.join('').length < 2 ? null : DIZIN.filter(([, m]) => k.every(x => m.includes(x))).map(x => x[0]);
  $('#adet').textContent = !v ? '' : !v.length ? 'Bu kelimeyle sonuç yok.' : v.length > 30 ? `${v.length} sonuç bulundu, ilk 30 tanesi aşağıda.` : `${v.length} sonuç bulundu.`;
  $('#bul').innerHTML = (v || []).slice(0, 30).map(([u, b, c, e]) => `<article class="bulunan" ${rk(u)}><span class="soft kucuk">${UNITE[u].ad}</span><h3>${b}</h3>${c ? `<b>${c}</b><p>${e}</p>` : maddeler(e)}</article>`).join('');
}

const sinav = y => { const p = y.split(', '), o = p.filter(x => !x.startsWith('AGS')), a = p.filter(x => x.startsWith('AGS')); return [o.length ? 'ÖABT ' + o.join(', ') : '', ...a].filter(Boolean).join(', '); };

/* ---------- Görünümler ---------- */
let gorunum = { ad: 'bugun' }, sayac = 0;
const IK = {
  bugun: '<path d="M3 11.2 12 3l9 8.2V20a1.5 1.5 0 0 1-1.5 1.5H15V15H9v6.5H4.5A1.5 1.5 0 0 1 3 20z"/>',
  konular: '<path d="M2.5 4.5c3.4-.8 6.4-.3 8.5 1.500v14c-2.1-1.8-5.1-2.3-8.5-1.500zM21.5 4.500c-3.4-.8-6.4-.3-8.5 1.500v14c2.1-1.8 5.1-2.3 8.5-1.500z"/>',
  kartlar: '<path d="M8 2.500h11A2.5 2.5 0 0 1 21.5 5v11h-3V8A2.5 2.5 0 0 0 16 5.500H8z"/><rect x="2.5" y="7.5" width="14" height="14" rx="2.5"/>',
  hangisi: '<path fill-rule="evenodd" d="M4.5 4H11v16H4.5A2.5 2.5 0 0 1 2 17.500v-11A2.5 2.5 0 0 1 4.500 4zM13 4h6.500A2.5 2.5 0 0 1 22 6.500v11a2.5 2.5 0 0 1-2.5 2.500H13zm2.200 2.200v11.600h4.300a.3.3 0 0 0 .3-.3v-11a.3.3 0 0 0-.3-.3z"/>',
  yanlislar: '<path fill-rule="evenodd" d="M6.5 2.500h11A2.5 2.5 0 0 1 20 5v14a2.5 2.5 0 0 1-2.5 2.500h-11A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.500zM9.3 7.9 7.9 9.300l2.7 2.7-2.7 2.7 1.4 1.4 2.7-2.7 2.7 2.7 1.4-1.4-2.7-2.7 2.7-2.7-1.4-1.4-2.7 2.700z"/>',
  deneme: '<path fill-rule="evenodd" d="M9 1.500h6v2.500H9zM12 5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zm-1.2 3.500v6l4.6 2.7 1.1-1.9-3.3-1.900V8.500z"/>'
};
const ikon = p => `<svg class="ik" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const SEKME = { bugun: 'Bugün', konular: 'Konular', kartlar: 'Kartlar', hangisi: 'Oyunlar', yanlislar: 'Yanlış', deneme: 'Deneme' };
$('div', menu).innerHTML = Object.entries(SEKME).map(([k, a]) => `<button id="s-${k}" data-git="${k}">${ikon(IK[k])}${a}</button>`).join('');

function git(ad, ek = {}) { gorunum = { ad, ...ek }; ciz(); scrollTo(0, 0); const h = $('h1,h2', app); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
function ciz() {
  clearInterval(sayac);
  const g = gorunum.ad, tam = g === 'soru' || (g === 'oyun' && gorunum.i < gorunum.sira.length) || (g === 'kartlar' && gorunum.sira && gorunum.sira.length);
  menu.hidden = tam;
  app.className = (g === 'bugun' ? 'hero ' : '') + (tam ? 'tam' : '');
  const sek = { unite: 'konular', oyun: 'hangisi', sira: 'hangisi', esle: 'hangisi', ara: 'kartlar', sonuc: 'deneme', incele: 'deneme', ayarlar: 'bugun' }[g] || g;
  menu.querySelectorAll('button').forEach(b => b.dataset.git === sek ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  app.innerHTML = E[g]();
  if (E[g + 'Son']) E[g + 'Son']();
}
const rk = u => `style="--r:${RENK[u]}"`;
const cubuk = (a, b) => `<div class="cubuk" aria-hidden="true"><i style="width:${b ? Math.round(a / b * 100) : 0}%"></i></div>`;

function kapak() {
  const k = KARTLAR.filter(i => dersli(KART[i].u)), n = bilinen(k), biten = UNITELER.filter(u => { const [a, b] = ilerle(u); return a >= b / 2; }).map(u => RENK[u.id]);
  return `<section class="kapak">${CIZIM.kapak(biten)}<div class="balon"><h1>Biraz çalışalım mı?</h1><p>${n ? `${k.length} kartın ${n} tanesini biliyorsun.` : `${k.length} kart ve ${TUM.filter(i => dersli(SORU[i].u)).length} soru seni bekliyor.`}</p></div><button class="ayar" id="ayar" data-git="ayarlar" aria-label="Ayarlar">${ikon('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/>')}</button></section>`;
}
const sahne = (hal, b, p) => `<section class="sahne">${CIZIM.sahne(hal)}<h1>${b}</h1><p>${p}</p></section>`;

const konuKutu = (u, ek = '') => { const [n, top] = ilerle(u); return `<button class="konu ${ek}" id="u-${u.id}" data-unite="${u.id}" ${rk(u.id)}><b>${u.ad}</b>${nesne(u.id)}<span class="ilr"><span>${n}/${top}</span>${cubuk(n, top)}</span></button>`; };
const uniteListe = () => Object.keys(DERSLER).filter(d => !DERS || d === DERS).map(d => `<section class="yigin"><h2>${DERSADI[d]}</h2><div class="konular">${UNITELER.filter(u => u.ders === d).map(u => konuKutu(u)).join('')}</div></section>`).join('');
// Başlanıp bitmemiş konu, yoksa hiç başlanmamış ilk konu
function siradaki() {
  const o = u => { const [a, b] = ilerle(u); return a / b; }, D = UNITELER.filter(u => dersli(u.id)), a = D.filter(u => o(u) < 1);
  return a.filter(u => u.soru.some(s => S.q[s[0]]) || u.kart.some(k => S.c[k[0]])).sort((x, y) => o(y) - o(x))[0] || a[0] || D[0];
}
const maddeler = m => m.split('\n').length < 2 ? `<p>${m}</p>` : `<ul>${m.split('\n').map(x => `<li>${x.replace(/^([^:.]{2,48}):/, '<b>$1:</b>')}</li>`).join('')}</ul>`;

const E = {
  bugun() {
    const d = S.d[gunNo()] || [0, 0], y = yanlislar().length, k = kartSirasi().length, z = zor().length, ym = yarim();
    return kapak() + `<div id="durum">${durumHtml()}</div>${dersSec()}
    <section class="yigin">${ym ? `<button class="btn ana" id="devam" data-git="soru">Kaldığın yerden devam et</button>` : ''}
    <button class="btn ${ym ? '' : 'ana'}" id="kbasla" data-is="${k ? 'kart-basla' : 'karisik'}">${k ? `Bugünkü ${k} karta başla` : 'Karışık 20 kart'}</button>
    <button class="btn" id="gunluk" data-is="gunluk">${d[0] ? '10 soru daha çöz' : '10 soru çöz'}</button>
    <div class="ikili"><button class="sayi" id="b-zor" data-is="zor" ${z ? '' : 'disabled'}>${nesne('yildiz')}<b>${z}</b><span>bilemediğim</span></button><button class="sayi" id="b-yan" data-git="yanlislar">${nesne('defter')}<b>${y}</b><span>yanlış soru</span></button></div></section>
    <section class="yigin"><h2>Sıradaki konu</h2>${konuKutu(siradaki(), 'genis')}</section>`;
  },

  konular() {
    return `<div class="yigin"><h1>Konular</h1><p>Konuyu aç, kartlarına bak, sonra sorularını çöz.</p></div>${dersSec()}${uniteListe()}`;
  },
  unite() {
    if (UNITE[gorunum.id].alan) {
      const u = UNITE[gorunum.id], [n, top] = ilerle(u);
      return `<header class="kbas" ${rk(u.id)}><button class="geri" id="geri" data-git="konular">Konular</button><h1>${u.ad}</h1>${nesne(u.id)}<span class="ilr"><span>${n}/${top} kart</span>${cubuk(n, top)}</span></header>
      <div class="yigin"><button class="btn ana" id="ukart" data-is="unite-kart">Kartlara başla</button><button class="btn" id="hepsi" data-is="unite-hepsi">${u.soru.length} soru çöz</button></div>
      <details><summary class="btn ince">Kartları liste olarak oku</summary><section class="ozet">${u.kart.map(k => `<div><h3>${k[1]}</h3><p><b>${k[2]}</b></p><p>${k[3]}</p></div>`).join('')}</section></details>`;
    }
    const u = UNITE[gorunum.id], ids = unSoru(u), ok = S.r[u.id] > 0, n = dogruSay(ids);
    return `<header class="kbas" ${rk(u.id)}><button class="geri" id="geri" data-git="konular">Konular</button><h1>${u.ad}</h1>${nesne(u.id)}<span class="ilr"><span>${n}/${ids.length} soru</span>${cubuk(n, ids.length)}</span></header>
    <div class="yigin"><button class="btn ana" id="coz" data-is="unite-soru">10 soru çöz</button>
    <div class="ikili"><button class="btn" id="ukart" data-is="unite-kart">${u.kart.length} kart</button><button class="btn" id="hepsi" data-is="unite-hepsi">${ids.length} soru</button></div>
    <button class="btn" id="uhangi" data-hangi="${u.id}">Hangisi oyna</button></div>
    <section class="ozet" ${rk(u.id)}><h2>Özet</h2>${u.ozet.map(([b, m]) => `<div><h3>${b}</h3>${maddeler(m)}</div>`).join('')}</section>
    <button class="btn ince" id="okundu" data-is="okundu" aria-pressed="${ok}">${ok ? 'Okundu, işareti kaldır' : 'Okudum olarak işaretle'}</button>`;
  },

  hangisi() {
    const hep = Object.keys(HANGI);
    return `<h1>Oyunlar</h1><section class="yigin"><h2>Tarih</h2><div class="ikili"><button class="oyun" id="b-sira" data-is="sira" ${rk('i')}><b>Sıraya diz</b>Hangisi önce oldu?</button><button class="oyun" id="b-esle" data-is="esle" ${rk('f')}><b>Eşleştir</b>Çiftleri bul</button></div></section>
    <div class="yigin"><h2>Eğitim: Hangisi?</h2><p>Kartta bir örnek, altında sık karıştırılan iki kavram var. Örnek hangisine uyuyorsa onu seç.</p></div>
    <button class="btn ana" id="hkarisik" data-hangi="">Karışık 10 kart</button>
    <div class="konular">${UNITELER.filter(u => HKONU[u.id]).map(u => { const a = HKONU[u.id], n = hBilinen(a); return `<button class="konu" id="g-${u.id}" data-hangi="${u.id}" ${rk(u.id)}><b>${u.ad}</b>${nesne(u.id)}<span class="ilr"><span>${n}/${a.length}</span>${cubuk(n, a.length)}</span></button>`; }).join('')}</div>
    <p class="soft kucuk">${HANGISI.length} kavram çifti, ${hep.length} örnek. Bilemediğin örnekler sonraki turda öne geçer.</p>`;
  },
  oyun() {
    const G = gorunum, n = G.sira.length;
    if (G.i >= n) {
      const d = n - G.y.length, cift = [...new Set(G.y.map(i => HANGI[i].p))].map(p => HANGISI.find(x => x[0] === p));
      return `${sahne(d >= G.y.length ? 'mutlu' : 'normal', cift.length ? `${n} kartın ${d} tanesini bildin` : 'Hepsini bildin, eline sağlık', cift.length ? 'Karıştırdıklarının farkı aşağıda.' : 'Bu turda hiçbirini karıştırmadın.')}
      ${cift.length ? `<section class="ozet">${cift.map(x => `<div><h3>${x[2]} ile ${x[3].toLocaleLowerCase('tr-TR')}</h3><p>${x[4]}</p></div>`).join('')}</section>` : ''}
      <div class="yigin"><button class="btn ana" id="hyine" data-hangi="${G.u}">${G.u ? 'Yeniden oyna' : '10 kart daha'}</button><button class="btn" id="don" ${G.u ? `data-unite="${G.u}"` : 'data-git="hangisi"'}>${G.u ? 'Konuya git' : 'Konulara dön'}</button></div>`;
    }
    const k = HANGI[G.sira[G.i]], ok = G.c === k.c, sec = [G.yon[G.i], 1 - G.yon[G.i]];
    return `<div class="ust" ${rk(k.u)}><div class="sat"><button class="geri" id="cik" data-git="hangisi">Çık</button><span class="etiket">${UNITE[k.u].ad}</span></div><h2 class="soft" style="font-size:15px">Kart ${G.i + 1} / ${n}</h2>${cubuk(G.i + (G.c < 0 ? 0 : 1), n)}</div>
    <div class="kart ${G.c < 0 ? '' : 'acildi'}" id="hkart" ${rk(k.u)}><div class="on">${nesne(k.u)}<strong>${k.q}</strong></div><div id="acik" aria-live="polite">${G.c < 0 ? '' : `<div class="arka"><div class="bas ${ok ? 'd' : 'y'}">${CIZIM.kafa(ok ? 'mutlu' : 'uzgun')}<b>${ok ? 'Doğru: ' : 'Doğrusu: '}${k.ad[k.c]}</b></div><p><strong>Neden?</strong> ${k.e}</p><p><strong>Farkı:</strong> ${k.fark}</p></div>`}</div></div>
    <div class="alt"><div>${G.c < 0 ? sec.map(o => `<button class="btn iki" id="z${o}" data-sec="${o}">${k.ad[o]}</button>`).join('') : `<button class="btn ana" id="hsonra" data-is="oyun-sonra">${G.i === n - 1 ? 'Bitir' : 'Sonraki kart'}</button>`}</div></div>`;
  },

  soru() {
    const R = S.run; if (!R.ids) { gorunum = { ad: 'bugun' }; menu.hidden = false; app.className = 'hero'; return E.bugun(); }
    const den = !!DENEME[R.tur], id = R.ids[R.i], s = SORU[id], c = R.c[id], var_ = id in R.c, son = R.i === R.ids.length - 1;
    if (gorunum.harita) return `<h1>Sorular</h1><p class="soft">${Object.keys(R.c).length} soru işaretli, ${R.ids.length - Object.keys(R.c).length} soru boş.</p><div class="harita">${R.ids.map((x, n) => `<button id="h${n}" data-soru="${n}" class="${x in R.c ? 'sec' : ''}" aria-label="Soru ${n + 1}, ${x in R.c ? 'işaretli' : 'boş'}">${n + 1}</button>`).join('')}</div>
      <div class="alt"><div><button class="btn" id="hgeri" data-is="harita">Soruya dön</button><button class="btn ana" id="bitir" data-is="bitir">Sınavı bitir</button></div></div>`;
    return `<div class="ust" ${den ? '' : rk(s.u)}><div class="sat"><button class="geri" id="cik" data-is="cik">Çık</button>${den ? `<span class="sure" id="sure" role="timer"></span><button class="geri" style="padding:0" id="harita" data-is="harita">Sorular</button>` : `<span class="etiket">${UNITE[s.u].ad}</span>`}</div>
      <h2 class="soft" style="font-size:15px">Soru ${R.i + 1} / ${R.ids.length}</h2>${cubuk(R.i + (var_ ? 1 : 0), R.ids.length)}</div>
      <p class="soru">${s.q}</p><div class="yigin" role="group" aria-label="Seçenekler">${[...R.sira[id]].map((o, n) => { o = +o; const cl = den ? (var_ && c === o ? 'sec' : '') : var_ ? (o === 0 ? 'dogru' : c === o ? 'yanlis' : '') : ''; return `<button class="sik ${cl}" id="o${n}" data-sik="${o}" ${!den && var_ ? 'disabled' : ''} ${den ? `aria-pressed="${var_ && c === o}"` : ''}><em>${'ABCDE'[n]}</em><span>${s.o[o]}</span></button>`; }).join('')}</div>
      <div id="acik" aria-live="polite">${!den && var_ ? `<div class="acik ${c === 0 ? 'd' : 'y'}">${CIZIM.kafa(c === 0 ? 'mutlu' : 'uzgun')}<b>${c === 0 ? 'Doğru' : 'Doğrusu: ' + s.o[0]}</b><p><strong>Neden?</strong> ${s.e}</p></div>` : ''}</div>
      <div class="alt"><div>${den ? `<button class="btn" id="onceki" data-is="onceki" ${R.i ? '' : 'disabled'}>Önceki</button><button class="btn ana" id="sonraki" data-is="${son ? 'harita' : 'sonraki'}">${son ? 'Kontrol et' : var_ ? 'Sonraki' : 'Boş geç'}</button>` : `<button class="btn ana" id="sonraki" data-is="sonraki" ${var_ ? '' : 'disabled'}>${son ? 'Bitir' : 'Sonraki soru'}</button>`}</div></div>`;
  },
  soruSon() {
    const R = S.run; if (!R.ids || !R.bit) return;
    const tik = () => { const k = (R.bit - Date.now()) / 1000, n = $('#sure'); if (k <= 0) { clearInterval(sayac); if ($('#sor').open) $('#sor').close(); denemeBitir(); return; } if (n) { n.textContent = dakika(k); n.classList.toggle('az', k < 300); } };
    sayac = setInterval(tik, 1000); tik();
  },
  calisSonu() {
    const { ids, c, tur, u } = gorunum, d = ids.filter(i => c[i] === 0).length, y = ids.length - d;
    return `${sahne(d >= y ? 'mutlu' : 'normal', d === ids.length ? 'Hepsi doğru, eline sağlık' : 'Çalışma bitti', y ? 'Yanlışların defterine eklendi. İki kez doğru çözünce defterden çıkar.' : tur === 'yanlis' ? 'Yanlışlar defterin hafifledi.' : 'Bu soruları bildin.')}
    <div class="ikili"><div class="sayi"><b>${d}</b><span>doğru</span></div><div class="sayi"><b>${y}</b><span>yanlış</span></div></div>
    <div class="yigin">${y ? '<button class="btn ana" id="yincele" data-git="yanlislar">Yanlışlara bak</button>' : ''}<button class="btn ${y ? '' : 'ana'}" id="don" ${u ? `data-unite="${u}"` : 'data-git="bugun"'}>${u ? 'Konuya dön' : 'Ana ekrana dön'}</button></div>`;
  },

  kartlar() {
    const G = gorunum;
    if (!G.sira) {
      const k = kartSirasi(), g = gunNo(), z = zor().length, c = CIKAN.filter(i => dersli(KART[i].u)).length;
      const yarin = Object.entries(S.c).filter(([i, c]) => c[1] === g + 1 && dersli(KART[i].u)).length;
      return `${k.length ? '<div class="yigin"><h1>Kartlar</h1><p>Bildiğin kart daha geç, bilemediğin kart daha erken karşına çıkar.</p></div>' : sahne('normal', 'Bugünkü kartlar bitti', yarin ? `Yarın en az ${yarin} kart seni bekliyor.` : 'Yarın yeni kartlar gelecek.')}
      ${dersSec()}
      <div class="yigin"><button class="btn ana" id="kbasla" data-is="${k.length ? 'kart-basla' : 'karisik'}">${k.length ? `Bugünkü ${k.length} karta başla` : 'Karışık 20 kart'}</button>
      <div class="ikili"><button class="sayi" id="b-cikan" data-is="cikan" ${c ? '' : 'disabled'}>${nesne('kart')}<b>${c}</b><span>çıkmış konu</span></button><button class="sayi" id="b-zor" data-is="zor" ${z ? '' : 'disabled'}>${nesne('yildiz')}<b>${z}</b><span>bilemediğim</span></button></div>
      <button class="btn ince" id="b-ara" data-is="ara">Konularda ara</button></div>
      <p class="soft kucuk">Her gün en çok ${GUNLUK_YENI} yeni kart açılır. Belirli bir konunun kartları için Konular bölümüne girebilirsin.</p>`;
    }
    if (!G.sira.length) return `${sahne('mutlu', 'Kartlar bitti', `${G.top} kartı tamamladın.`)}<button class="btn ana" id="don" ${G.u ? `data-unite="${G.u}"` : 'data-git="bugun"'}>${G.u ? 'Konuya dön' : 'Ana ekrana dön'}</button>`;
    const k = KART[G.sira[0]], e = S.c[k.id], say2 = n => n === 1 ? 'yarın' : n + ' gün sonra', bil = ARALIK[Math.min(ARALIK.length - 1, (e ? e[0] + 1 : 2))];
    return `<div class="ust" ${rk(k.u)}><div class="sat"><button class="geri" id="cik" ${G.u ? `data-unite="${G.u}"` : 'data-git="kartlar"'}>Çık</button><span class="etiket">${UNITE[k.u].ad}</span></div><h2 class="soft" style="font-size:15px">${G.sira.length} kart kaldı</h2>${cubuk(G.top - G.sira.length, G.top)}</div>
    <button class="kart ${G.acik ? 'acildi' : ''}" id="kart" data-is="cevir" aria-live="polite" ${rk(k.u)}><span class="on">${nesne(k.u)}<strong>${k.on}</strong>${k.yil && !G.acik ? `<span class="yil">Bu konu çıktı: ${sinav(k.yil)}</span>` : ''}</span>${G.acik ? `<span class="arka"><b>${k.arka}</b><span>${k.e}</span></span>` : ''}</button>
    <div class="alt"><div>${G.acik ? `<div class="uclu"><button class="btn" id="k0" data-kart="0">Bilemedim<small>birazdan</small></button><button class="btn" id="k1" data-kart="1">Zorlandım<small>yarın</small></button><button class="btn ana" id="k2" data-kart="2">Bildim<small>${say2(bil)}</small></button></div>` : '<button class="btn ana" id="cevir" data-is="cevir">Cevabı göster</button>'}</div></div>`;
  },

  yanlislar() {
    const y = yanlislar();
    return (y.length ? `<div class="yigin"><h1>Yanlışlar</h1><p>Yanlış yaptığın soru buraya gelir, iki kez doğru çözünce çıkar.</p></div><button class="btn ana" id="ycoz" data-is="yanlis-coz">${Math.min(20, y.length)} yanlışı yeniden çöz</button>
    <div class="liste">${y.map(i => soruOzet(i, null, `${S.w[i][0]} doğru kaldı`)).join('')}</div>` : `${sahne('uyku', 'Yanlış defterin boş', 'Yanlış yaptığın sorular açıklamalarıyla burada birikecek.')}<button class="btn ana" id="gunluk" data-is="gunluk">10 soru çöz</button>`);
  },

  deneme() {
    return `<div class="yigin"><h1>Deneme</h1><p>Dört yanlış bir doğruyu götürür. Çıksan da süre işlemeye devam eder.</p></div>
    ${yarim() && S.run.bit ? '<button class="btn ana" id="devam" data-git="soru">Yarım kalan denemeye dön</button>' : ''}
    <div class="yigin">${Object.entries(DENEME).map(([k, d]) => `<button class="konu genis" id="d-${k}" data-deneme="${k}" style="--r:${d.renk}"><b>${d.ad}</b>${nesne('saat')}<span class="not2">${d.not}</span></button>`).join('')}</div>
    <p class="soft kucuk">Önce az çözdüğün sorular gelir, sonra tanıdık sorular tekrar eder.</p>
    ${S.m.length ? `<section class="yigin"><h2>Önceki denemeler</h2><div class="liste">${S.m.map((m, no) => { const p = puanla(m); return `<button class="oge" id="m${m.t}" data-sonuc="${m.t}"><span class="sat"><b>${no + 1}. ${DENEME[m.tur].ad.toLocaleLowerCase('tr-TR')}</b><span><b>${sayi(p.net)}</b> net</span></span><span class="soft kucuk">${p.d} doğru, ${p.y} yanlış, ${p.b} boş</span></button>`; }).reverse().join('')}</div></section>` : ''}`;
  },
  sonuc() {
    const m = S.m.find(x => x.t === gorunum.t); if (!m) return E.deneme();
    const p = puanla(m);
    return `<div><button class="geri" id="geri" data-git="deneme">Denemelere dön</button><h1>${DENEME[m.tur].ad}</h1></div>
    <div><div class="net">${sayi(p.net)}</div><p>net, ${m.ids.length} soruda. Süre: ${dakika(m.sure)}</p></div>
    <div class="uc"><div><b>${p.d}</b>doğru</div><div><b>${p.y}</b>yanlış</div><div><b>${p.b}</b>boş</div></div>
    <section class="yigin"><h2>Konulara göre</h2><div class="liste">${Object.entries(p.bol).map(([b, x]) => { const n = x.d + x.y + x.b; return `<div class="oge"><span class="sat"><b>${UNITE[b].ad}</b><span class="soft kucuk">${n} soruda ${sayi(x.d - x.y / 4)} net</span></span>${cubuk(x.d, n)}</div>`; }).join('')}</div></section>
    <section class="yigin"><h2>Cevaplar</h2><div class="liste">${m.ids.map((i, n) => soruOzet(i, m.c[i], `${n + 1}. soru, ${!(i in m.c) ? 'boş' : m.c[i] === 0 ? 'doğru' : 'yanlış'}`)).join('')}</div></section>`;
  },

  sira() {
    if (gorunum.tur > 5) return sonuc(gorunum.hata < 5 ? 'mutlu' : 'normal', 'Sıralama bitti', gorunum.hata ? `5 sıralamada ${gorunum.hata} kez yanıldın.` : 'Hiç yanılmadın.', 'sira', 'Yeniden oyna');
    const bitti = gorunum.yer === gorunum.dogru.length;
    return `<div class="ust" ${rk(gorunum.renk)}><div class="sat"><button class="geri" id="cik" data-git="hangisi">Çık</button><span class="etiket">${gorunum.d.ad}</span></div><h2>En eskiden başla</h2><p class="soft">${gorunum.tur}. sıralama, toplam 5</p></div>
    <div class="yigin">${gorunum.o.map((x, i) => { const s = gorunum.dogru.indexOf(x), tamam = s < gorunum.yer; return `<button class="sec ${tamam ? 'dogru' : gorunum.kotu === i ? 'yanlis' : ''}" id="s${i}" data-s="${i}" ${tamam ? 'disabled' : ''}>${x[2]}${tamam ? `<small>${s + 1}. sırada, ${x[1]}</small>` : ''}</button>`; }).join('')}</div>
    <p class="mesaj" role="status">${bitti ? 'Sıra tamam.' : gorunum.kotu >= 0 ? 'Ondan önce olan var.' : ''}</p>${bitti ? `<button class="btn ana" id="ileri" data-is="siraIleri">${gorunum.tur < 5 ? 'Sonraki' : 'Bitir'}</button>` : ''}`;
  },
  esle() {
    const bitti = gorunum.tamam.size === gorunum.p.length, dg = (y, i) => { const no = y ? gorunum.sag[i] : i, ok = gorunum.tamam.has(no), k = gorunum.kotu && gorunum.kotu[y] === i; return `<button class="sec ${ok ? 'dogru' : k ? 'yanlis' : ''}" id="e${y}${i}" data-e="${y}${i}" aria-pressed="${gorunum.sec[y] === i}" ${ok ? 'disabled' : ''}>${gorunum.p[no][y]}</button>`; };
    return `<div class="ust" ${rk(gorunum.renk)}><div class="sat"><button class="geri" id="cik" data-git="hangisi">Çık</button><span class="etiket">${gorunum.d.ad}</span></div><h2>Çiftleri bul</h2><p class="soft">Soldan birine, sonra sağdaki eşine dokun.</p></div>
    <div class="esler"><div>${gorunum.p.map((_, i) => dg(0, i)).join('')}</div><div>${gorunum.p.map((_, i) => dg(1, i)).join('')}</div></div>
    <p class="mesaj" role="status">${bitti ? (gorunum.hata ? `Hepsi tamam, ${gorunum.hata} kez yanıldın.` : 'Hepsi tamam, hiç yanılmadın.') : gorunum.kotu ? 'Bu ikisi eş değil.' : ''}</p>${bitti ? '<button class="btn ana" id="ileri" data-is="esle">Yeni eşleştirme</button><button class="btn" id="don" data-git="hangisi">Oyunlara dön</button>' : ''}`;
  },
  ara() { return `<div><button class="geri" id="geri" data-git="kartlar">Geri</button><h1>Konularda ara</h1></div><label for="q">Kelime yaz<input type="search" id="q" placeholder="Örnek: Lozan" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></label><p class="soft" id="adet" role="status"></p><section class="yigin" id="bul"></section>`; },
  ayarlar() {
    return `<div><button class="geri" id="geri" data-git="bugun">Geri</button><h1>Ayarlar</h1></div><div id="durum">${durumHtml()}</div>
    <section class="yigin"><h2>Yedek</h2><p>İlerlemen yalnız bu telefonda duruyor. Simgeyi silersen ya da telefon değiştirirsen gider. Arada bir kodu kopyalayıp notlarında sakla.</p>
      <button class="btn" id="kopya" data-is="kopya">Yedek kodunu kopyala</button><label>Yedekten geri yükle<textarea id="kod" placeholder="Kodu buraya yapıştır" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea></label><button class="btn" id="yukle" data-is="yukle">Geri yükle</button><p id="ymsj" aria-live="polite"></p></section>
    <section class="yigin"><h2>Hakkında</h2><p>Kartlar ve sorular bu uygulama için yapay zekâyla yazıldı, çıkmış soruların kendisi değildir. Sınav yılı yazan kartların konusu o sınavda soruldu. 2021 ve sonrasında ÖSYM soruların yalnız bir kısmını açıkladığı için o yıllar eksiktir. Ders kitabında farklı bir bilgi görürsen kitabı esas al.</p>
      <h3>Kaynaklar</h3><ul><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2014/KPSS/SINAVSORULARI/2014KPSSOABTSosyalBilgiler.pdf">ÖABT 2014</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2015/KPSS/SINAVSORULARI/2015KPSSOABTSosyalBilgiler.pdf">ÖABT 2015</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2016/KPSS/OABT/SOSYALBILGILER20082016.pdf">ÖABT 2016</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2017/KPSS/SINAVSORULARI/2017KPSSOABTSosyalBilgileri.pdf">ÖABT 2017</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2018/KPSS/SINAVSORULARI/2018KPSSOABTSosyalBilgiler12112019.pdf">ÖABT 2018</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2019/KPSS/SINAVSORULARI/2019_OABT_Sosyal_Bilgiler.pdf">ÖABT 2019</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2020/KPSS/SINAVSORULARI/2020_OABT_Sosyal_Bilgiler.pdf">ÖABT 2020</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2025/MEB-AGS/ags_kitapcik13072025.pdf">AGS 2025</a></li><li><a href="https://dokuman.osym.gov.tr/pdfdokuman/2026/MEB-AGS/konudagilimi08012026.pdf">ÖSYM konu listesi</a></li><li><a href="https://tymm.meb.gov.tr/upload/brosur/2024programortakmetinOnayli.pdf">Türkiye Yüzyılı Maarif Modeli Ortak Metni</a></li><li><a href="https://www.mevzuat.gov.tr/MevzuatMetin/1.5.1739.pdf">1739 sayılı Millî Eğitim Temel Kanunu</a></li></ul></section>
    <button class="btn ince" id="sifirla" data-is="sifirla" style="color:var(--no)">Bütün ilerlemeyi sil</button>`;
  }
};
E.sonucSon = E.yanlislarSon = null;
// Açılır soru özeti: soru, doğru cevap, varsa verilen cevap, açıklama
function soruOzet(i, c, alt) {
  const s = SORU[i];
  return `<details class="oge" style="display:block"><summary style="cursor:pointer;min-height:44px"><span class="soft kucuk">${alt}, ${UNITE[s.u].ad}</span><br>${s.q}</summary><div class="acik" style="margin-top:12px">${c > 0 ? `<p style="margin-bottom:8px">Senin cevabın: ${s.o[c]}</p>` : ''}<b>Doğru cevap: ${s.o[0]}</b><p><strong>Neden?</strong> ${s.e}</p></div></details>`;
}

/* ---------- Olaylar ---------- */
function sor(b, m, e, f) { $('#sor-b').textContent = b; $('#sor-m').textContent = m; $('#sor-e').textContent = e; $('#sor-e').onclick = () => { $('#sor').close(); f(); }; $('#sor').showModal(); }
$('#sor-h').onclick = () => $('#sor').close();
const yeniCalisma = f => yarim() && S.run.bit ? sor('Yarım kalan denemen var', 'Yeni bir çalışma başlatırsan yarım kalan deneme silinir.', 'Yeniden başla', f) : f();

const gits = g => git('sira', g), kartAc = ids => { if (ids.length) git('kartlar', { sira: ids, top: ids.length }); };
const IS = {
  sira: () => gits(siraTur(1, 0, [])), siraIleri: () => gits(gorunum.tur < 5 ? siraTur(gorunum.tur + 1, gorunum.hata, gorunum.eski) : { ...gorunum, tur: 6 }),
  esle() { let i; do i = Math.floor(Math.random() * CIFT.length); while (i === sonEs); sonEs = i; git('esle', { d: CIFT[i], renk: ERENK[i], p: karistir(CIFT[i].o).slice(0, 5), sag: karistir([0, 1, 2, 3, 4]), sec: [-1, -1], tamam: new Set(), kotu: null, hata: 0 }); },
  ara() { git('ara'); $('#q').addEventListener('input', araYaz); $('#q').focus(); },
  karisik: () => kartAc(karistir(KARTLAR.filter(i => dersli(KART[i].u))).slice(0, 20)), zor: () => kartAc(karistir(zor()).slice(0, 30)),
  cikan() { const a = karistir(CIKAN.filter(i => dersli(KART[i].u))), b = i => S.c[i] && S.c[i][0] > 1; kartAc([...a.filter(i => !b(i)), ...a.filter(b)].slice(0, 20)); },
  gunluk: () => yeniCalisma(() => basla('gunluk', gunlukSet())),
  'unite-soru': () => yeniCalisma(() => basla('unite', sec(unSoru(UNITE[gorunum.id]), 10), gorunum.id)),
  'unite-hepsi': () => yeniCalisma(() => basla('unite', karistir(unSoru(UNITE[gorunum.id])), gorunum.id)),
  'unite-kart'() { const u = gorunum.id, s = kartSirasi(u), k = s.length ? s : UNITE[u].kart.map(x => x[0]); git('kartlar', { sira: k, top: k.length, u }); },
  'kart-basla'() { const k = kartSirasi(); git('kartlar', { sira: k, top: k.length }); },
  'yanlis-coz': () => yeniCalisma(() => basla('yanlis', yanlislar().slice(0, 20))),
  okundu() { S.r[gorunum.id] = Date.now() * (S.r[gorunum.id] > 0 ? -1 : 1); kaydet(); ciz(); },
  cevir() { gorunum.acik = !gorunum.acik; ciz(); $(gorunum.acik ? '#k2' : '#cevir').focus({ preventScroll: true }); },
  'oyun-sonra'() { git('oyun', { ...gorunum, i: gorunum.i + 1, c: -1 }); },
  harita() { gorunum.harita = !gorunum.harita; ciz(); scrollTo(0, 0); },
  onceki() { S.run.i--; S.run.ts = Date.now(); kaydet(); git('soru'); },
  sonraki() {
    const R = S.run;
    if (R.i < R.ids.length - 1) { R.i++; R.ts = Date.now(); kaydet(); git('soru'); return; }
    S.run = { ts: Date.now() }; kaydet(); git('calisSonu', { ids: R.ids, c: R.c, tur: R.tur, u: R.u });
  },
  bitir() { const bos = S.run.ids.length - Object.keys(S.run.c).length; sor('Sınavı bitir', bos ? `${bos} soru boş. Bitirince geri dönemezsin.` : 'Bitirince cevaplarını değiştiremezsin.', 'Bitir', denemeBitir); },
  cik() { git(DENEME[S.run.tur] ? 'deneme' : S.run.u ? 'unite' : 'bugun', { id: S.run.u }); },
  async kopya() { const k = btoa(JSON.stringify(S)); try { await navigator.clipboard.writeText(k); $('#ymsj').textContent = 'Kod kopyalandı.'; } catch (e) { $('#kod').value = k; $('#kod').select(); $('#ymsj').textContent = 'Kod kutuya yazıldı, oradan kopyala.'; } },
  yukle() { let g; try { g = JSON.parse(atob($('#kod').value.replace(/\s/g, ''))); if (g.v !== 1) throw 0; } catch (e) { $('#ymsj').textContent = 'Bu kod okunamadı. Kodun tamamını yapıştırdığından emin ol.'; return; } S = birlestir(S, tazele(temizle(g), S.sil)); kaydet(); ciz(); $('#ymsj').textContent = 'Yedek yüklendi.'; },
  sifirla() { sor('Bütün ilerleme silinsin mi?', 'Çözdüğün sorular, kartlar, yanlışlar, denemeler ve Hangisi sonuçların silinir. Geri alınamaz.', 'Sil', () => { const t = Date.now(); S = YENI(); S.sil = t; S.run.ts = t; kaydet(); git('bugun'); }); }
};
document.addEventListener('click', o => {
  const b = o.target.closest('button'); if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.git) return git(d.git);
  if ('ders' in d) { DERS = d.ders; try { localStorage.setItem('ders-secimi', DERS); } catch (e) {} ciz(); $('#' + b.id).focus({ preventScroll: true }); return; }
  if (b.dataset.s) {
    const i = +b.dataset.s; if (gorunum.dogru[gorunum.yer] === gorunum.o[i]) { gorunum.yer++; gorunum.kotu = -1; if (gorunum.yer === 3) gorunum.yer = 4; } else { gorunum.kotu = i; gorunum.hata++; }
    ciz(); const n = $('#ileri') || (gorunum.kotu < 0 ? $('.sec:not(:disabled)') : $('#s' + i)); n.focus({ preventScroll: true }); return;
  }
  if (b.dataset.e) {
    const y = +b.dataset.e[0], i = +b.dataset.e[1]; gorunum.kotu = null; gorunum.sec[y] = gorunum.sec[y] === i ? -1 : i;
    if (gorunum.sec[0] >= 0 && gorunum.sec[1] >= 0) { if (gorunum.sag[gorunum.sec[1]] === gorunum.sec[0]) gorunum.tamam.add(gorunum.sec[0]); else { gorunum.kotu = [...gorunum.sec]; gorunum.hata++; } gorunum.sec = [-1, -1]; }
    ciz(); const n = $('#ileri') || $('#e' + y + i); (n.disabled ? $('.sec:not(:disabled)') : n).focus({ preventScroll: true }); return;
  }
  if (d.unite) return git('unite', { id: d.unite });
  if ('hangi' in d) return oyunBasla(d.hangi);
  if (d.sec) {
    const G = gorunum, k = HANGI[G.sira[G.i]], e = S.h[k.id] || [0, 0, 0]; if (G.c >= 0) return;
    G.c = +d.sec; const ok = G.c === k.c; if (!ok) G.y.push(k.id);
    S.h[k.id] = [e[0] + 1, ok ? 1 : 0, Date.now()]; kaydet(); ciz();
    $('#hsonra').focus({ preventScroll: true }); $('#acik').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return;
  }
  if (d.sonuc) return git('sonuc', { t: +d.sonuc });
  if (d.soru) { S.run.i = +d.soru; S.run.ts = Date.now(); kaydet(); return git('soru'); }
  if (d.deneme) return yeniCalisma(() => { const D = DENEME[d.deneme]; sor(D.ad, D.not + ' Süre, başlar başlamaz işler.', 'Başla', () => basla(d.deneme, sec(TUM.filter(i => !UNITE[SORU[i].u].alan === !D.alan), D.n))); });
  if (d.kart) { const G = gorunum, id = G.sira.shift(); kartYaz(id, +d.kart); if (d.kart === '0') G.sira.push(id); G.acik = false; ciz(); const n = $('#cevir') || $('h1'); if (n) n.focus({ preventScroll: true }); return; }
  if (d.sik) {
    const R = S.run, id = R.ids[R.i], v = +d.sik;
    if (R.bit) { if (R.c[id] === v) delete R.c[id]; else R.c[id] = v; }
    else { if (id in R.c) return; R.c[id] = v; sonucYaz(id, v === 0); }
    R.ts = Date.now(); kaydet(); ciz();
    if (!R.bit) { $('#sonraki').focus({ preventScroll: true }); $('#acik').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else $('#' + b.id).focus({ preventScroll: true });
    return;
  }
  if (d.is) IS[d.is]();
});
/* ---------- Açılış ---------- */
S = yerelOku(); kaydet();
if (S.run.ids && S.run.bit && Date.now() >= S.run.bit) denemeBitir(); else ciz();
// Uygulama ertesi gün arka plandan dönerse ana ekran tazelensin
document.addEventListener('visibilitychange', () => { if (!document.hidden && gorunum.ad === 'bugun') ciz(); });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}

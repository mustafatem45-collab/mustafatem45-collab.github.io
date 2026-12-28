// Çizimler: Van kedisi (dört hâli) ve konu nesneleri. Işık sol üstten gelir.
const CIZIM = (() => {
  const K = '#2a1622', KIZIL = '#c8663a', KOYU = '#a64d28', AK = '#fffaf6', GOLGE = '#f1d3c8';

  // Yüz: merkez 0,0; yaklaşık 130 x 120. hal: normal, mutlu, uzgun, uyku
  function yuz(hal = 'normal') {
    const yay = (x, d) => `<path d="M${x - 11} ${5 - d * 2}q11 ${d * 12} 22 0" fill="none" stroke="${K}" stroke-width="4" stroke-linecap="round"/>`;
    const goz = (x, renk) => `<ellipse cx="${x}" cy="4" rx="11.5" ry="13" fill="${renk}"/><ellipse cx="${x}" cy="5" rx="6" ry="9.5" fill="${K}"/><circle cx="${x - 3.5}" cy="-1" r="3.4" fill="#fff"/>`;
    const gozler = hal === 'mutlu' ? yay(-25, -1) + yay(25, -1) : hal === 'uyku' ? yay(-25, 1) + yay(25, 1)
      : `<g class="goz">${goz(-25, '#4aa3d6')}${goz(25, '#d98432')}</g>` + (hal === 'uzgun' ? `<path d="M-38-14l16-6M38-14l-16-6" stroke="${KOYU}" stroke-width="4" stroke-linecap="round"/>` : '');
    const agiz = hal === 'mutlu' ? '<path d="M-10 26q10 3 20 0-1 15-10 15t-10-15z" fill="#8c2740"/><path d="M-6 35q6-4 12 0-2 6-6 6t-6-6z" fill="#f08a9b"/>'
      : hal === 'uzgun' ? `<path d="M-7 34q7-6 14 0" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`
      : `<path d="M0 24q-1 7-9 7M0 24q1 7 9 7" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`;
    return `<path d="M-52-12L-48-64q2-8 9-3L-8-42z" fill="${KIZIL}"/><path d="M52-12L48-64q-2-8-9-3L8-42z" fill="${KOYU}"/>
      <path d="M-43-28l-1-26 20 16z" fill="#f3a596"/><path d="M43-28l1-26-20 16z" fill="#dd8878"/>
      <path d="M-58 2C-58-30-34-48 0-48S58-30 58 2c0 7 5 13 9 18-6 0-10 3-13 8-10 14-30 20-54 20s-44-6-54-20c-3-5-7-8-13-8 4-5 9-11 9-18z" fill="${AK}"/>
      <path d="M50-23C56-14 58-6 58 2c0 7 5 13 9 18-6 0-10 3-13 8-10 14-30 20-54 20C34 42 50 18 50-23z" fill="${GOLGE}"/>
      <path d="M-56-11C-51-33-32-46-8-48-10-33-18-20-33-15c-8 2-16 1-23 4z" fill="${KIZIL}"/><path d="M56-11C51-33 32-46 8-48 10-33 18-20 33-15c8 2 16 1 23 4z" fill="${KOYU}"/>
      ${gozler}<path d="M-6 16h12q-1 7-6 8-5-1-6-8z" fill="#e8738a"/>${agiz}
      <path d="M-42 20l-22-3M-42 27l-20 5M42 20l22-3M42 27l20 5" stroke="#d9b3a6" stroke-width="2.4" stroke-linecap="round"/>`;
  }

  const kitap = (x, y, w, renk, koyu) => `<path d="M${x} ${y}h${w}v17H${x}q-6-8 0-17z" fill="${renk}"/><path d="M${x + 5} ${y + 3.5}h${w - 5}v10h-${w - 5}z" fill="#fff4ee"/><path d="M${x} ${y + 13.5}h${w}v3.5H${x}z" fill="${koyu}"/>`;

  // Ana ekran: kedi kitap okuyor. Kartların en az yarısı bilinen her konu yığına bir kitap ekler.
  function kapak(biten) {
    const renkler = ['#7a2b52', '#c8663a', ...biten.slice(0, 7)];
    const yigin = renkler.map((r, i) => kitap(26 + [0, 9, 3, 12, 5][i % 5], 327 - i * 17, [92, 80, 88, 76, 84][i % 5], r, '#0003')).join('');
    return `<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Kitap okuyan, bir gözü mavi bir gözü bakır rengi Van kedisi">
      <circle cx="236" cy="252" r="142" fill="var(--isik)"/>
      <path class="kuyruk" d="M296 336c44 0 62-32 54-66-6-24-28-26-30-8-2 14 14 16 14 30 0 16-20 22-44 22z" fill="${KIZIL}"/>
      <path d="M176 352c-8-52 14-92 60-92s70 40 62 92z" fill="${AK}"/><path d="M262 264c26 12 42 44 36 88h-42c14-26 16-58 6-88z" fill="${GOLGE}"/>
      <g transform="translate(236 226) scale(1.16)">${yuz()}</g>
      <rect x="-600" y="344" width="1600" height="200" fill="var(--masa)"/><rect x="-600" y="344" width="1600" height="6" fill="#fff2"/>
      <ellipse cx="86" cy="350" rx="66" ry="6" fill="#0003"/><ellipse cx="246" cy="374" rx="108" ry="8" fill="#0003"/><ellipse cx="368" cy="372" rx="26" ry="5" fill="#0003"/>
      ${yigin}
      <path d="M236 330c-24-14-62-16-96-8l-8 46c36-8 78-6 104 6 26-12 68-14 104-6l-8-46c-34-8-72-6-96 8z" fill="#8e2146"/>
      <path d="M236 326c-22-13-56-15-88-8l-7 42c34-7 71-5 95 6z" fill="#fff"/><path d="M236 326c22-13 56-15 88-8l7 42c-34-7-71-5-95 6z" fill="#f7e2da"/>
      <path d="M160 328q30-4 58 5M158 338q32-4 60 5M156 348q32-4 62 5M254 333q28-9 58-5M254 343q30-9 60-5M254 353q32-9 62-5" fill="none" stroke="#d8a99c" stroke-width="3" stroke-linecap="round"/>
      <path d="M150 330q-6-20 10-22t18 16q-4 12-28 6z" fill="${AK}"/><path d="M322 330q6-20-10-22t-18 16q4 12 28 6z" fill="${GOLGE}"/>
      <path d="M352 322h32c0 14-7 17-7 26 0 8 5 10 5 20h-28c0-10 5-12 5-20 0-9-7-12-7-26z" fill="#fff6"/><path d="M354 330h28c-1 9-6 12-6 18 0 8 4 9 5 18h-26c1-9 5-10 5-18 0-6-5-9-6-18z" fill="#c23a1c"/><path d="M346 368h44l-6 6h-32z" fill="#fff4ee"/><path d="M358 332c0 8 5 11 5 17" fill="none" stroke="#fff9" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`;
  }

  // Küçük sahne: sonuç ve boş ekranlar için
  function sahne(hal) {
    const govde = hal === 'uyku'
      ? `<ellipse cx="160" cy="168" rx="124" ry="9" fill="#0002"/><path d="M56 166c-10-44 30-74 96-72 70 2 112 28 108 72z" fill="${AK}"/><path d="M196 100c40 8 68 32 64 66h-60c18-20 18-46-4-66z" fill="${GOLGE}"/><path d="M262 164c26-6 30-38 8-50-12-6-22 6-13 15 8 8-1 17-17 17l-40 20z" fill="${KIZIL}"/><g transform="translate(112 118) rotate(-6) scale(.92)">${yuz(hal)}</g><g fill="none" stroke="var(--masa)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M196 66h16l-16 18h16"/><path d="M226 34h20l-20 22h20"/></g>`
      : `<ellipse cx="160" cy="172" rx="86" ry="8" fill="#0002"/><path class="kuyruk" d="M204 168c40 0 58-28 48-58-8-20-26-18-26-4 0 12 12 14 12 28 0 12-14 16-34 16z" fill="${KIZIL}"/><path d="M106 172c-8-50 12-82 54-82s62 32 54 82z" fill="${AK}"/><path d="M184 96c24 12 36 38 30 76h-36c12-22 14-52 6-76z" fill="${GOLGE}"/>
        ${hal === 'mutlu' ? `<path d="M112 124C92 116 78 96 80 78c2-10 18-10 20 0 2 14 10 24 24 30z" fill="${AK}"/><path d="M208 124c20-8 34-28 32-46-2-10-18-10-20 0-2 14-10 24-24 30z" fill="${GOLGE}"/>` : ''}
        <g transform="translate(160 78)">${yuz(hal)}</g><path d="M124 172q0-14 15-14t15 14zM166 172q0-14 15-14t15 14z" fill="#fff"/>`;
    return `<svg viewBox="0 0 320 184" aria-hidden="true">${govde}</svg>`;
  }

  const kafa = hal => `<svg viewBox="-72 -74 144 126" aria-hidden="true">${yuz(hal)}</svg>`;

  // Konu nesneleri: 96 x 96, renkli zemin üstünde durur
  const N = {
    a: '<path d="M6 84h84v6H6z" fill="#5a2a18"/><path d="M10 68h76v16H10z" fill="#ffe3d2"/><path d="M20 50h56v18H20z" fill="#f6c6a8"/><path d="M31 33h34v17H31z" fill="#ffe3d2"/><path d="M39 18h18v15H39z" fill="#f6c6a8"/><path d="M41 84l3-51h8l3 51z" fill="#7a3a22"/><path d="M40 76h16M41 67h14M42 58h12M42 49h12M43 40h10" stroke="#ffe3d2" stroke-width="3"/>',
    b: '<path d="M30 8c34 8 50 30 58 58" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M30 8l58 58" stroke="#ffc9b8" stroke-width="2.6"/><path d="M14 82l54-54" stroke="#ffe3d2" stroke-width="6" stroke-linecap="round"/><path d="M62 18l18-2-2 18z" fill="#fff"/><path d="M8 74l14-2 2 14-10 6-2-8-8-2z" fill="#ff9f88"/>',
    c: '<rect x="8" y="80" width="80" height="9" rx="2" fill="#123f38"/><rect x="18" y="50" width="60" height="30" fill="#e6f5ee"/><path d="M58 50h20v30H58z" fill="#b9ddcf"/><path d="M22 50c0-18 14-24 26-32 12 8 26 14 26 32z" fill="#fff"/><path d="M48 18c12 8 26 14 26 32H58c2-14-2-24-10-32z" fill="#cfe9de"/><path d="M48 4a7 7 0 1 0 6 10 6 6 0 0 1-6-10z" fill="#ffb39d"/><path d="M41 80V68a7 7 0 0 1 14 0v12z" fill="#123f38"/>',
    d: '<path d="M48 4l13 13h18v18l13 13-13 13v18H61L48 92 35 79H17V61L4 48l13-13V17h18z" fill="#fff"/><path d="M48 4l13 13h18v18l13 13-13 13v18H61L48 92z" fill="#f3cfe0"/><path d="M48 24l7 7h10v10l7 7-7 7v10H55l-7 7-7-7H31V55l-7-7 7-7V31h10z" fill="#8c2f63"/><circle cx="48" cy="48" r="9" fill="#ffc3b1"/>',
    e: '<path d="M12 88V40q0-6 6-6h60q6 0 6 6v48z" fill="#ffe6d8"/><path d="M58 34h20q6 0 6 6v48H58z" fill="#f2bfa6"/><path d="M30 88V58q0-14 18-24 18 10 18 24v30z" fill="#7c3a17"/><path d="M36 88V60q0-10 12-17 12 7 12 17v28z" fill="#3f1c0b"/><path d="M12 34V22h10v7h10v-7h10v7h12v-7h10v7h10v-7h10v12z" fill="#fff"/><path d="M19 48h5M19 60h5M19 72h5M72 48h5M72 60h5M72 72h5" stroke="#7c3a17" stroke-width="4" stroke-linecap="round"/>',
    f: '<path d="M12 64h72q-6 22-20 22H30Q17 84 12 64z" fill="#7a2b34"/><path d="M12 64h72l-2 7H14z" fill="#ffc3b1"/><path d="M46 8v56" stroke="#5b1f27" stroke-width="5"/><path d="M50 12q30 12 30 44H50z" fill="#fff"/><path d="M42 18Q20 32 18 56h24z" fill="#f6d5cd"/><path d="M46 6l-16 4 16 6z" fill="#ff8fa0"/><path d="M4 90q8-6 16 0t16 0 16 0 16 0 16 0 8 0" fill="none" stroke="#dff1f1" stroke-width="5" stroke-linecap="round"/>',
    g: '<path d="M20 10h50q8 0 8 8v52H28V20q0-10-8-10z" fill="#fff"/><path d="M62 10h8q8 0 8 8v52H58c8-20 8-42 4-60z" fill="#d6e4cf"/><path d="M28 20q0-10-8-10t-8 10v6h16z" fill="#b9cfae"/><path d="M28 70h58q0 14-12 14H34q-8 0-6-14z" fill="#b9cfae"/><path d="M38 26h28M38 38h28M38 50h16" stroke="#4d6b3f" stroke-width="4" stroke-linecap="round"/><circle cx="66" cy="62" r="13" fill="#d8335b"/><circle cx="66" cy="62" r="6" fill="#ff9fb0"/>',
    h: '<rect x="12" y="16" width="66" height="70" rx="4" fill="#fff"/><path d="M60 16h14q4 0 4 4v62q0 4-4 4H56c8-22 8-48 4-70z" fill="#d9dff0"/><rect x="20" y="24" width="50" height="9" rx="2" fill="#3c4a7a"/><path d="M20 42h22M20 51h22M20 60h22M20 69h50M20 78h38" stroke="#8d99c0" stroke-width="4" stroke-linecap="round"/><rect x="48" y="40" width="22" height="22" rx="2" fill="#ffb39d"/><path d="M78 40l12 6-8 36q-2 4-6 4z" fill="#aab4d4"/>',
    i: '<circle cx="48" cy="48" r="42" fill="#cdebea"/><path d="M48 6a42 42 0 0 1 0 84c20-20 20-64 0-84z" fill="#9fd3d1"/><circle cx="48" cy="48" r="33" fill="#fff"/><path d="M48 20l8 28-8 28-8-28z" fill="#0c4f55"/><path d="M48 20l8 28H40z" fill="#d8335b"/><circle cx="48" cy="48" r="4.500" fill="#fff"/><path d="M20 48h6M70 48h6" stroke="#0c4f55" stroke-width="4" stroke-linecap="round"/>',
    j: '<path d="M2 88l30-46 14 18 12-14 36 42z" fill="#ffe0da"/><path d="M58 46l36 42H50z" fill="#efb0a5"/><path d="M58 46V8" stroke="#4d0f18" stroke-width="5" stroke-linecap="round"/><path d="M60 8q10-5 17 0t15 0v22q-8 5-15 0t-17 0z" fill="#fff"/><circle cx="74" cy="19" r="6" fill="#c3283c"/><circle cx="76" cy="19" r="4.600" fill="#fff"/><path d="M24 54l8-12 8 10-7 5z" fill="#fff"/>',
    k: '<path d="M24 68L14 90M72 68l10 22" stroke="#4e2410" stroke-width="6" stroke-linecap="round"/><rect x="6" y="12" width="84" height="58" rx="6" fill="#f3c5a8"/><rect x="13" y="19" width="70" height="44" rx="2" fill="#1f4d45"/><path d="M22 54l12-28 12 28M26 45h16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="62" cy="46" r="9" fill="none" stroke="#fff" stroke-width="5"/><path d="M72 36v18" stroke="#fff" stroke-width="5" stroke-linecap="round"/><rect x="38" y="62" width="20" height="6" rx="2" fill="#fff"/>',
    l: '<circle cx="46" cy="42" r="34" fill="#dcefe6"/><path d="M46 8a34 34 0 0 1 0 68c16-16 18-52 0-68z" fill="#a9d3c0"/><path d="M20 30q10-12 24-10 4 8-6 12-2 10-12 8zM50 36q12-8 24 2-2 14-14 20-10-8-10-22zM26 54q10-2 14 8l-4 10q-10-6-10-18z" fill="#2f7d5b"/><path d="M78 18a42 42 0 0 1-52 62" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M46 80v10M30 90h32" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
    m: '<path d="M4 88l34-60h20l34 60z" fill="#f0d9c4"/><path d="M58 28l34 60H52z" fill="#cfae93"/><path d="M38 28h20l5 9-8 6-7-5-8 6-7-6z" fill="#e2563b"/><path d="M46 38l4 18-6 12 8 20" fill="none" stroke="#e2563b" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="42" cy="15" r="7" fill="#fff"/><circle cx="53" cy="11" r="9" fill="#fff"/><circle cx="63" cy="17" r="6" fill="#e9dccf"/>',
    n: '<path d="M2 88l26-54 16 28 14-22 36 48z" fill="#dff0d8"/><path d="M58 40l36 48H56z" fill="#b3d6a8"/><path d="M28 34l-9 19 6-3 5 5 5-5 4 2z" fill="#fff"/><path d="M48 88c2-10 16-10 12-20" fill="none" stroke="#4aa3b8" stroke-width="7" stroke-linecap="round"/><path d="M74 58l11 18H63z" fill="#1f4f1c"/><path d="M74 46l9 16H65z" fill="#2c6a28"/><path d="M72 76h4v10h-4z" fill="#5a3a1f"/>',
    o: '<path d="M8 88V50l20 12V50l20 12V50l20 12V24h16v64z" fill="#fff"/><path d="M68 24h16v64H68z" fill="#f3c6d4"/><path d="M18 70h9v9h-9zM36 70h9v9h-9zM54 70h9v9h-9z" fill="#7d2446"/><circle cx="76" cy="14" r="6" fill="#ffd9e4"/><circle cx="66" cy="8" r="5" fill="#ffd9e4"/><path d="M4 86h88v6H4z" fill="#7d2446"/>',
    p: '<circle cx="48" cy="48" r="40" fill="#cfe8f2"/><path d="M48 8a40 40 0 0 1 0 80c20-18 20-62 0-80z" fill="#a3cfe0"/><path d="M18 26q14-14 28-10 4 12-8 16-2 14-14 10zM56 32q14-10 26 4 0 18-16 26-14-8-10-30zM28 54q14-2 18 10l-6 16q-14-8-12-26z" fill="#2f7d5b"/><path d="M8 48h80M48 8v80" stroke="#fff" stroke-width="2" opacity=".7"/>',
    q: '<path d="M48 12v68M28 86h40" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M18 24h60" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M20 26L6 56h28zM76 26L62 56h28z" fill="none" stroke="#f0c3d8" stroke-width="3" stroke-linejoin="round"/><path d="M4 56h32q-3 14-16 14T4 56zM60 56h32q-3 14-16 14T60 56z" fill="#ffb9a8"/><circle cx="48" cy="12" r="7" fill="#ffb9a8"/>',
    r: '<path d="M10 46h76v42H10z" fill="#fff"/><path d="M62 46h24v42H62z" fill="#cfdedd"/><path d="M4 40h88v10H4z" fill="#e3eeed"/><path d="M34 40h28v5H34z" fill="#1f3b3b"/><path d="M32 6h32v34H32z" fill="#ffb9a8" transform="rotate(-7 48 24)"/><path d="M40 21l6 7 11-13" fill="none" stroke="#7a2b1d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="48" cy="68" r="8" fill="#4b6a6a"/>',
    s: '<circle cx="30" cy="32" r="14" fill="#ffd0c2"/><circle cx="68" cy="32" r="14" fill="#fff"/><path d="M6 86q0-34 24-34t24 34z" fill="#ff9f88"/><path d="M44 86q0-34 24-34t24 34z" fill="#e5cdf0"/><path d="M40 86q2-20 9-27 5 9 5 27z" fill="#5f3470"/><path d="M18 26q4-14 18-9 9 3 7 12-10-7-25-3z" fill="#4a2417"/>',
    t: '<path d="M10 20q20-8 38 4v62q-18-12-38-4z" fill="#fff"/><path d="M86 20q-20-8-38 4v62q18-12 38-4z" fill="#f4cfc7"/><path d="M18 34q11-3 22 2M18 46q11-3 22 2M18 58q11-3 22 2" fill="none" stroke="#a8483a" stroke-width="4" stroke-linecap="round"/><path d="M58 14h18v40l-9-8-9 8z" fill="#1f6b5c"/>',
    kart: '<g transform="rotate(-12 48 50)"><rect x="18" y="16" width="50" height="66" rx="8" fill="#f3b3a2"/></g><g transform="rotate(8 48 50)"><rect x="26" y="16" width="50" height="66" rx="8" fill="#fff"/><path d="M36 34h30M36 46h30M36 58h18" stroke="#0e7c80" stroke-width="5" stroke-linecap="round"/></g>',
    yildiz: '<circle cx="48" cy="48" r="38" fill="#fff"/><path d="M48 10a38 38 0 0 1 0 76c18-18 18-58 0-76z" fill="#f3cbc6"/><path d="M30 50l12 12 24-27" fill="none" stroke="#0c6f66" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  const nesne = k => `<svg class="nesne" viewBox="0 0 96 96" aria-hidden="true">${N[k]}</svg>`;
  const RENK = { a: '#a3512a', b: '#b03a2e', c: '#1f6b5c', d: '#a8407a', e: '#b4551f', f: '#9c3a46', g: '#5b7a48', h: '#54629a', i: '#17727a', j: '#b2293d', k: '#8a4524', l: '#2c7a58', m: '#6f5a3e', n: '#3f7d3a', o: '#b2456a', p: '#2a6a8c', q: '#7a3b5e', r: '#4b6a6a', s: '#8a5a9a', t: '#a8483a' };
  return { kapak, sahne, kafa, nesne, RENK };
})();

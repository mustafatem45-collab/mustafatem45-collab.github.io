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

  // Ana ekran: kedi kitap okuyor. Soruların en az yarısı bilinen her konu yığına bir kitap ekler.
  function kapak(biten) {
    const renkler = ['#7a2b52', '#0e7c80', ...biten];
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
    e1: '<path d="M48 60C46 44 48 34 50 24" fill="none" stroke="#bfe6a8" stroke-width="5" stroke-linecap="round"/><path d="M49 40C30 42 18 32 16 16c18-1 32 6 33 24z" fill="#e4f7d6"/><path d="M50 32c0-16 12-26 30-26 1 18-10 28-30 26z" fill="#a8d98c"/><path d="M26 58h44l-6 30H32z" fill="#f3a184"/><path d="M54 58h16l-6 30H52z" fill="#d97a5c"/><rect x="22" y="52" width="52" height="11" rx="4" fill="#ffc2ab"/>',
    e2: '<path d="M48 14c18 0 26 14 26 30 0 14 4 20 10 26H12c6-6 10-12 10-26 0-16 8-30 26-30z" fill="#ffe1e6"/><path d="M58 16c11 5 16 16 16 28 0 14 4 20 10 26H60c6-16 8-38-2-54z" fill="#f3a5b5"/><rect x="8" y="68" width="80" height="9" rx="4.5" fill="#fff"/><path d="M38 80a10 9 0 0 0 20 0z" fill="#7d1433"/><circle cx="48" cy="11" r="6" fill="#fff"/>',
    e3: '<ellipse cx="48" cy="76" rx="43" ry="10" fill="#8f3409"/><ellipse cx="48" cy="71" rx="43" ry="10" fill="#ffe6d8"/><path d="M22 70l5-42q21 9 42 0l5 42q-26 10-52 0z" fill="#fff5ee"/><path d="M58 32q6-1 11-4l5 42q-8 4-18 5z" fill="#f4bd9d"/><path d="M23 60q25 9 50 0l1 10q-26 10-52 0z" fill="#7a2b52"/><ellipse cx="48" cy="28" rx="21" ry="5" fill="#ffd9c4"/>',
    e4: '<path d="M14 86V22l62 64z" fill="#d3f2ef"/><path d="M27 73V52l21 21z" fill="#0e7c80"/><path d="M14 86h62l-7-7H14z" fill="#8fd0cb"/><g transform="rotate(-45 60 34)"><rect x="24" y="25" width="72" height="20" rx="3" fill="#fff"/><rect x="24" y="39" width="72" height="6" rx="3" fill="#ffc3b1"/><path d="M33 25v8M42 25v5M51 25v8M60 25v5M69 25v8M78 25v5M87 25v8" stroke="#b8324f" stroke-width="2.6"/></g>',
    e10: '<rect x="16" y="14" width="62" height="74" rx="8" fill="#4d2a70"/><rect x="22" y="20" width="50" height="62" rx="4" fill="#fff"/><path d="M60 20h12v62H52c8-18 10-40 8-62z" fill="#e6d8f2"/><rect x="33" y="8" width="28" height="15" rx="6" fill="#ffb39d"/><path d="M29 38l4 4 7-8M29 54l4 4 7-8M29 70l4 4 7-8" fill="none" stroke="#0e7c80" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 39h18M47 55h18M47 71h12" stroke="#a98bc4" stroke-width="4" stroke-linecap="round"/>',
    e6: '<path d="M26 66L16 90M70 66l10 24" stroke="#5b2a1e" stroke-width="6" stroke-linecap="round"/><rect x="6" y="14" width="84" height="56" rx="6" fill="#f0c3a6"/><path d="M6 62h84v2q0 6-6 6H12q-6 0-6-6z" fill="#c98c6a"/><rect x="13" y="21" width="70" height="41" rx="2" fill="#24594a"/><path d="M22 50l10-20 10 20M26 43h12" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 33h22M52 42h16M52 51h20" stroke="#a9d6c6" stroke-width="4" stroke-linecap="round"/>',
    e5: '<circle cx="48" cy="50" r="40" fill="#dce8f7"/><path d="M76 22a40 40 0 1 1-56 56C52 78 76 54 76 22z" fill="#9dbbe2"/><circle cx="48" cy="50" r="30" fill="#fff"/><path d="M66 32L55 57 41 43z" fill="#d8335b"/><path d="M30 68l11-25 14 14z" fill="#2c4d80"/><circle cx="48" cy="50" r="4.5" fill="#fff"/><path d="M48 23v5M48 72v5M21 50h5M70 50h5" stroke="#9dbbe2" stroke-width="3.4" stroke-linecap="round"/>',
    e7: '<rect x="14" y="78" width="68" height="11" rx="2" fill="#fff"/><rect x="21" y="70" width="54" height="9" fill="#dcdcb4"/><path d="M27 32h42v38H27z" fill="#fffdf0"/><path d="M56 32h13v38H56z" fill="#cfcf9f"/><path d="M36 34v34M46 34v34M56 34v34" stroke="#b9b985" stroke-width="3"/><path d="M16 20q-6 14 8 14 9-1 7-9h34q-2 8 7 9 14 0 8-14z" fill="#fff"/><rect x="13" y="11" width="70" height="10" rx="2" fill="#efefcf"/><circle cx="24" cy="27" r="3" fill="#b9b985"/><circle cx="72" cy="27" r="3" fill="#b9b985"/>',
    e11: '<rect x="8" y="16" width="80" height="58" rx="8" fill="#1f2f3d"/><rect x="14" y="22" width="68" height="46" rx="3" fill="#ffd2c3"/><path d="M14 56q18-14 34-2t34-6v17q0 3-3 3H17q-3 0-3-3z" fill="#ef7f6b"/><circle cx="48" cy="44" r="15" fill="#fff"/><path d="M43 36l14 8-14 8z" fill="#d8335b"/><path d="M34 74h28l5 12H29z" fill="#c4d2de"/><rect x="24" y="84" width="48" height="6" rx="3" fill="#fff"/>',
    e9: '<path d="M48 26V6" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M49 6l20 6-20 7z" fill="#ffb39d"/><rect x="8" y="50" width="80" height="38" fill="#ffe2da"/><path d="M62 50h26v38H62z" fill="#efb3a5"/><path d="M4 50l10-11h68l10 11z" fill="#7a1a26"/><path d="M28 88V42l20-18 20 18v46z" fill="#fff"/><path d="M24 45l24-22 24 22" fill="none" stroke="#7a1a26" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M40 88V72a8 8 0 0 1 16 0v16z" fill="#7a1a26"/><circle cx="48" cy="52" r="7" fill="#0e7c80"/><g fill="#a8323a"><rect x="14" y="60" width="9" height="12"/><rect x="73" y="60" width="9" height="12"/></g>',
    e8: '<path d="M48 82C36 72 20 70 6 74V36c14-4 30-2 42 8z" fill="#fff"/><path d="M48 82c12-10 28-12 42-8V36c-14-4-30-2-42 8z" fill="#f0c7e4"/><path d="M4 76c16-4 32-2 44 8 12-10 28-12 44-8v7c-16-4-32-2-44 7-12-9-28-11-44-7z" fill="#6b1f58"/><path d="M48 4l7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#ffc3b1"/><path d="M48 4l7 14 16 2-12 11 3 16-14-8z" fill="#f59377"/>',
    saat: '<rect x="40" y="4" width="16" height="12" rx="3" fill="#ffc3b1"/><path d="M74 22l7 7" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cx="48" cy="54" r="36" fill="#fff"/><path d="M73 28a36 36 0 1 1-50 51c30 0 52-22 50-51z" fill="#f3cbc6"/><circle cx="48" cy="54" r="26" fill="#fff8f4"/><path d="M48 54V28a26 26 0 0 1 23 38z" fill="#f59377"/><path d="M48 54V36M48 54l12 7" stroke="#2a1622" stroke-width="5" stroke-linecap="round"/>',
    kart: '<g transform="rotate(-12 48 50)"><rect x="18" y="16" width="50" height="66" rx="8" fill="#f3b3a2"/></g><g transform="rotate(8 48 50)"><rect x="26" y="16" width="50" height="66" rx="8" fill="#fff"/><path d="M36 34h30M36 46h30M36 58h18" stroke="#0e7c80" stroke-width="5" stroke-linecap="round"/></g>',
    defter: '<rect x="18" y="10" width="62" height="78" rx="7" fill="#fff"/><path d="M64 10h9q7 0 7 7v64q0 7-7 7H56c10-22 12-50 8-78z" fill="#f3cbc6"/><path d="M12 24h14M12 40h14M12 56h14M12 72h14" stroke="#7a2b52" stroke-width="5" stroke-linecap="round"/><path d="M42 40l20 20M62 40L42 60" stroke="#d8335b" stroke-width="7" stroke-linecap="round"/>'
  };
  const nesne = k => `<svg class="nesne" viewBox="0 0 96 96" aria-hidden="true">${N[k]}</svg>`;
  const RENK = { e1: '#3b7f45', e2: '#cf3560', e3: '#c04f1a', e4: '#0e7c80', e10: '#74489b', e6: '#8a4a3a', e5: '#3a68a8', e7: '#6b6a2c', e11: '#4a5f74', e9: '#a8323a', e8: '#a03c86' };
  return { kapak, sahne, kafa, nesne, RENK };
})();

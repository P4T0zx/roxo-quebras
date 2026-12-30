// Temas da tela de login: padrão roxo + decorações por data festiva
(function () {
  const C = window.ROXO_CONFIG || {},
    P = C.periodos || {},
    logo = C.logo || 'icon.png',
    loja = C.nomeLoja || 'Roxo Centro de Compras';
  const easter = (y) => {
    const a = y % 19,
      b = Math.floor(y / 100),
      c = y % 100,
      d = Math.floor(b / 4),
      e = b % 4,
      f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4),
      k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7,
      m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(
      y,
      Math.floor((h + l - 7 * m + 114) / 31) - 1,
      ((h + l - 7 * m + 114) % 31) + 1,
    );
  };
  const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n),
    md = (s, y) => {
      const [m, d] = s.split('-');
      return new Date(y, m - 1, +d);
    };
  function per(p, y) {
    if (p.pascoa) {
      const e = easter(y);
      return [add(e, p.pascoa[0]), add(e, p.pascoa[1])];
    }
    if (p.domingo) {
      const d = new Date(y, p.domingo[0] - 1, 1),
        s = add(d, ((7 - d.getDay()) % 7) + 7 * (p.domingo[1] - 1));
      return [add(s, -(p.dias || 10)), s];
    }
    const a = md(p.de, y);
    let b = md(p.ate, y);
    if (b < a) b = md(p.ate, y + 1);
    return [a, b];
  }
  const ORDEM = [
    'anonovo',
    'carnaval',
    'pascoa',
    'maes',
    'namorados',
    'junina',
    'pais',
    'independencia',
    'criancas',
    'halloween',
    'natal',
  ];
  function qual() {
    const q = (location.hash.match(/tema=(\w+)/) || [])[1] || C.temaFixo;
    if (q) return q === 'padrao' ? null : q;
    if (C.festivos === false) return null;
    const t = new Date(),
      h = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return (
      ORDEM.find(
        (k) =>
          P[k] &&
          [h.getFullYear() - 1, h.getFullYear()].some((y) => {
            const [a, b] = per(P[k], y);
            return h >= a && h <= b;
          }),
      ) || null
    );
  }
  // ---- formas
  const star = (x, y, r, f) => {
    let p = '';
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2,
        R = i % 2 ? r * 0.45 : r;
      p += (x + R * Math.cos(a)).toFixed(1) + ',' + (y + R * Math.sin(a)).toFixed(1) + ' ';
    }
    return `<polygon fill="${f}" points="${p}"/>`;
  };
  const heart = (x, y, s, f) =>
    `<path fill="${f}" transform="translate(${x} ${y}) scale(${s})" d="M0 12C-22-4-12-24 0-12 12-24 22-4 0 12Z"/>`;
  const ball = (x, y, r, f) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${f}"/><path fill="${f}" d="M${x - 5} ${y + r * 1.2 - 1}h10l-5 8Z"/><path d="M${x} ${y + r * 1.2 + 7}q-8 18 3 38" stroke="#0004" stroke-width="2" fill="none"/><ellipse cx="${x - r * 0.35}" cy="${y - r * 0.5}" rx="${r * 0.18}" ry="${r * 0.3}" fill="#fff6"/>`;
  const egg = (x, y, s, f, g) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${f}" d="M0-30C17-30 26 0 26 14A26 26 0 0 1-26 14C-26 0-17-30 0-30Z"/><path fill="none" stroke="${g}" stroke-width="5" stroke-linejoin="round" d="M-25 2l8 9 9-9 9 9 9-9 9 9 8-8"/></g>`;
  const flower = (x, y, s, c) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path stroke="#3f8a4f" stroke-width="4" d="M0 0V48"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cy="-14" rx="10" ry="16" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd45c"/></g>`;
  const gift = (x, y, w, h, c, r) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}"/><rect x="${x + w / 2 - 3}" y="${y}" width="6" height="${h}" fill="${r}"/><rect x="${x}" y="${y + h / 2 - 3}" width="${w}" height="6" fill="${r}"/><circle cx="${x + w / 2 - 6}" cy="${y - 3}" r="6" fill="${r}"/><circle cx="${x + w / 2 + 6}" cy="${y - 3}" r="6" fill="${r}"/>`;
  const burst = (x, y, r, c) => {
    let o = '';
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI / 6) * i,
        ca = Math.cos(a),
        sa = Math.sin(a);
      o += `<path stroke="${c}" stroke-width="3" stroke-linecap="round" d="M${x + ca * r * 0.35} ${y + sa * r * 0.35}L${x + ca * r} ${y + sa * r}"/><circle cx="${x + ca * (r + 9)}" cy="${y + sa * (r + 9)}" r="3" fill="${c}"/>`;
    }
    return o;
  };
  const fio = (y, cols, flag) => {
    let o = `<path fill="none" stroke="#0003" stroke-width="2" d="M0 ${y}Q227 ${y + 60} 455 ${y}"/>`;
    for (let i = 0; i <= 14; i++) {
      const t = i / 14,
        x = 2 * t * (1 - t) * 227 + t * t * 455,
        yy = (1 - t) * (1 - t) * y + 2 * t * (1 - t) * (y + 60) + t * t * y,
        c = cols[i % cols.length];
      o += flag
        ? `<path fill="${c}" d="M${x - 13} ${yy}h26l-13 30Z"/>`
        : `<circle cx="${x}" cy="${yy + 7}" r="6" fill="${c}"/>`;
    }
    return o;
  };
  const pump = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#ff7a1a" d="M-44 0C-44-30-20-40 0-36 20-40 44-30 44 0 44 28 20 38 0 34-20 38-44 28-44 0Z"/><path stroke="#d95f00" stroke-width="3" fill="none" d="M-14-34C-18-10-18 10-14 34M14-34C18-10 18 10 14 34"/><path fill="#5a8f29" d="M-4-36l-2-14h12l-2 14Z"/><path fill="#2b1844" d="M-26-6l10-12 10 12ZM6-6l10-12 10 12ZM-26 10Q0 34 26 10Q14 22 0 18Q-14 22-26 10Z"/></g>`;
  const bat = (x, y, s) =>
    `<path fill="#1d0d33" transform="translate(${x} ${y}) scale(${s})" d="M-20 2Q-10-14 0-4 10-14 20 2 12-2 8 6 0 0-8 6-12-2-20 2Z"/>`;
  const tree = `<path fill="#7a5134" d="M217 320h16v30h-16z"/><path fill="#2e7254" d="M225 170l45 62h-20l42 55h-24l40 45H142l40-45h-24l42-55h-20Z"/><path fill="#ffd45c" d="M225 150l6 14 15 1-12 9 4 15-13-9-13 9 4-15-12-9 15-1Z"/><g fill="#e4565d"><circle cx="212" cy="220" r="6"/><circle cx="248" cy="270" r="6"/><circle cx="183" cy="312" r="6"/></g><g fill="#ffd45c"><circle cx="240" cy="228" r="5"/><circle cx="200" cy="268" r="5"/><circle cx="260" cy="315" r="5"/></g>`;
  const mono = (x, y, s, r) =>
    `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="#ffd45c" d="M-50 0Q0-30 50 0Q40 28 18 24Q0 14-18 24Q-40 28-50 0Z"/><ellipse cx="-22" cy="4" rx="12" ry="7" fill="#2b1844"/><ellipse cx="22" cy="4" rx="12" ry="7" fill="#2b1844"/><g><ellipse cx="-34" cy="-22" rx="7" ry="22" fill="#ff4fa3" transform="rotate(-30 -34 -22)"/><ellipse cx="0" cy="-30" rx="7" ry="24" fill="#29b6f6"/><ellipse cx="34" cy="-22" rx="7" ry="22" fill="#7bd88f" transform="rotate(30 34 -22)"/></g></g>`;
  const ano = (() => {
    const t = new Date();
    return t.getMonth() == 11 ? t.getFullYear() + 1 : t.getFullYear();
  })();
  // ---- temas: v=cores, d=decoração, p=partículas, m=mensagem
  const T = {
    padrao: {
      v: {
        pg: '#15101f',
        cd: '#2a1b4a',
        ip: '#1f1337',
        bt: '#8b5cf6',
        bh: '#9d77f8',
        bx: '#fff',
        lt: '#f4f0fe',
        c1: '#e5dcfb',
        c2: '#d6c8f8',
        ac: '#cdbdfc',
        tx: '#ece7fa',
      },
      d: '',
      p: null,
      m: '',
    },
    natal: {
      m: 'Feliz Natal! 🎄',
      v: {
        pg: '#173b2d',
        cd: '#355f4d',
        ip: '#24473a',
        bt: '#c9404a',
        bh: '#dc5059',
        bx: '#fff',
        lt: '#fbfdfc',
        c1: '#e6f2ee',
        c2: '#d9ece6',
        ac: '#ffe9a8',
        tx: '#dfece5',
      },
      p: { t: 'snow', c: ['#b9d8ce', '#9fc7ba'] },
      d:
        fio(10, ['#e4565d', '#ffd45c', '#4fc3f7', '#7bd88f']) +
        `<g transform="translate(-60 262) scale(.62)">${tree}</g>` +
        gift(300, 440, 46, 38, '#c9404a', '#ffd45c') +
        gift(352, 452, 36, 28, '#2e7254', '#fff') +
        `<g transform="rotate(24 300 170)"><path fill="#d93636" d="M258 175Q282 100 335 128Q316 142 340 175Z"/><rect x="252" y="168" width="92" height="18" rx="9" fill="#fff"/><circle cx="337" cy="130" r="11" fill="#fff"/></g>`,
    },
    anonovo: {
      m: 'Feliz Ano Novo! 🎆',
      v: {
        pg: '#0b1226',
        cd: '#16254a',
        ip: '#0f1b3a',
        bt: '#d4a73a',
        bh: '#e5ba4f',
        bx: '#1a1405',
        lt: '#f7f3e6',
        c1: '#ece4c8',
        c2: '#e0d4a8',
        ac: '#f5d77a',
        tx: '#e6ebf7',
      },
      p: { t: 'conf', c: ['#d4a73a', '#16254a', '#e0527a', '#8fb8ff'] },
      d:
        burst(90, 95, 46, '#d4a73a') +
        burst(370, 85, 38, '#e0527a') +
        burst(60, 300, 26, '#16254a') +
        star(410, 230, 12, '#d4a73a') +
        star(140, 190, 8, '#e0527a') +
        `<text x="225" y="468" text-anchor="middle" font-size="58" font-weight="800" fill="#d4a73a" font-family="system-ui,sans-serif">${ano}</text>`,
    },
    carnaval: {
      m: 'Feliz Carnaval! 🎭',
      v: {
        pg: '#1d0f33',
        cd: '#4a1d73',
        ip: '#34135a',
        bt: '#ff4fa3',
        bh: '#ff6bb3',
        bx: '#fff',
        lt: '#fff6d6',
        c1: '#ffe9a0',
        c2: '#ffd966',
        ac: '#ffe27a',
        tx: '#f5e8ff',
      },
      p: { t: 'conf', c: ['#ff4fa3', '#29b6f6', '#7bd88f', '#ffb703', '#a66bff'] },
      d:
        `<g fill="none" stroke-width="6" stroke-linecap="round"><path stroke="#ff4fa3" d="M18 20C80 80 10 140 70 200S20 300 70 360"/><path stroke="#29b6f6" d="M40 10C100 70 40 130 100 190S60 290 100 350"/><path stroke="#ffb703" d="M440 20C380 80 440 140 390 200S430 300 380 360"/><path stroke="#7bd88f" d="M420 10C360 70 420 130 370 190S410 290 360 350"/></g>` +
        mono(345, 92, 0.9, 14) +
        star(130, 430, 12, '#ff4fa3') +
        star(330, 450, 10, '#29b6f6') +
        star(90, 100, 9, '#ffb703'),
    },
    pascoa: {
      m: 'Feliz Páscoa! 🐰',
      v: {
        pg: '#2a1a18',
        cd: '#5a3a35',
        ip: '#472d2b',
        bt: '#f08cb3',
        bh: '#f4a3c4',
        bx: '#3a1a22',
        lt: '#fff5f8',
        c1: '#fde3ec',
        c2: '#f9d0df',
        ac: '#ffd9e6',
        tx: '#f6e8e4',
      },
      p: { t: 'petal', c: ['#f9a8c9', '#9fd3ff', '#ffe27a', '#a8e6a1'] },
      d:
        `<g><ellipse cx="190" cy="105" rx="16" ry="48" fill="#fff" stroke="#e7cdd6" stroke-width="3" transform="rotate(-10 190 105)"/><ellipse cx="190" cy="108" rx="7" ry="32" fill="#f9a8c9" transform="rotate(-10 190 105)"/><ellipse cx="262" cy="105" rx="16" ry="48" fill="#fff" stroke="#e7cdd6" stroke-width="3" transform="rotate(12 262 105)"/><ellipse cx="262" cy="108" rx="7" ry="32" fill="#f9a8c9" transform="rotate(12 262 105)"/></g>` +
        egg(70, 455, 1, '#f9a8c9', '#fff') +
        egg(132, 472, 0.8, '#ffe27a', '#f08cb3') +
        egg(340, 462, 1.1, '#9fd3ff', '#fff') +
        egg(398, 478, 0.75, '#a8e6a1', '#fff'),
    },
    maes: {
      m: 'Feliz Dia das Mães! 💐',
      v: {
        pg: '#2a0f1d',
        cd: '#6b2141',
        ip: '#561a34',
        bt: '#ff7aa8',
        bh: '#ff93b9',
        bx: '#3b0d20',
        lt: '#fff4f7',
        c1: '#ffdfe9',
        c2: '#ffc9db',
        ac: '#ffd0e0',
        tx: '#fbe8ef',
      },
      p: { t: 'petal', c: ['#ff9ec0', '#ff7aa8', '#ffc2d6'] },
      d:
        flower(80, 410, 1.2, '#ff7aa8') +
        flower(140, 440, 0.9, '#ffb3c9') +
        flower(350, 420, 1.1, '#ff9ec0') +
        flower(405, 450, 0.8, '#ff7aa8') +
        heart(95, 110, 1.6, '#ff7aa8') +
        heart(360, 120, 1.2, '#ffb3c9') +
        heart(400, 200, 0.8, '#ff7aa8'),
    },
    namorados: {
      m: 'Feliz Dia dos Namorados! 💘',
      v: {
        pg: '#280a12',
        cd: '#7a1730',
        ip: '#62122a',
        bt: '#ff5470',
        bh: '#ff6f87',
        bx: '#fff',
        lt: '#fff2f4',
        c1: '#ffdce2',
        c2: '#ffc4cf',
        ac: '#ffc9d3',
        tx: '#ffe8ec',
      },
      p: { t: 'heart', c: ['#ff5470', '#ff8aa0', '#e0314f'] },
      d:
        heart(95, 105, 2.2, '#ff5470') +
        heart(355, 120, 1.6, '#ff8aa0') +
        heart(100, 440, 1.3, '#e0314f') +
        heart(345, 455, 2, '#ff5470') +
        heart(420, 250, 0.9, '#ff8aa0') +
        heart(40, 260, 0.8, '#e0314f'),
    },
    junina: {
      m: 'Viva o São João! 🔥',
      v: {
        pg: '#2a1608',
        cd: '#7a3b12',
        ip: '#62300e',
        bt: '#f59e0b',
        bh: '#fbb031',
        bx: '#2b1500',
        lt: '#fff7e0',
        c1: '#ffeab8',
        c2: '#ffd98a',
        ac: '#ffe0a3',
        tx: '#fdeedd',
      },
      p: { t: 'spark', c: ['#ff8a00', '#ffb703', '#e63946'] },
      d:
        fio(10, ['#e63946', '#ffb703', '#2a9d8f', '#4f9cf5', '#ff8a00'], 1) +
        ball(370, 170, 24, '#e63946') +
        ball(405, 215, 16, '#ffb703') +
        `<g transform="translate(90 470) scale(1.1)"><rect x="-38" y="-2" width="76" height="11" rx="5" fill="#7a4a22" transform="rotate(14)"/><rect x="-38" y="-2" width="76" height="11" rx="5" fill="#8b5a2b" transform="rotate(-14)"/><path fill="#ff6b1a" d="M0 6C-26 4-22-26-6-40-8-22 4-24 0-48 20-30 28 0 0 6Z"/><path fill="#ffd24a" d="M0 4C-12 2-10-14-2-22 0-12 8-12 6-24 16-12 14 2 0 4Z"/></g>`,
    },
    pais: {
      m: 'Feliz Dia dos Pais! 👔',
      v: {
        pg: '#0a1530',
        cd: '#1d3f7a',
        ip: '#163266',
        bt: '#4f9cf5',
        bh: '#6aaefa',
        bx: '#06182f',
        lt: '#f2f8ff',
        c1: '#dcebfd',
        c2: '#c7ddfa',
        ac: '#bcd9ff',
        tx: '#e6f0ff',
      },
      p: { t: 'conf', c: ['#4f9cf5', '#1d3f7a', '#ffd166'] },
      d:
        `<g transform="translate(95 82) rotate(-14) scale(1.1)"><path fill="#1d3f7a" d="M-15 0h30l-4 14h-22Z"/><path fill="#2b5fd9" d="M-11 14h22l8 78-19 18-19-18Z"/><path stroke="#fff6" stroke-width="3" d="M-9 40l18-8M-11 62l22-8"/></g>` +
        ball(350, 120, 22, '#4f9cf5') +
        ball(392, 150, 16, '#1d3f7a') +
        gift(60, 440, 50, 40, '#2b5fd9', '#ffd166') +
        gift(350, 448, 40, 32, '#1d3f7a', '#fff') +
        star(410, 300, 11, '#ffd166') +
        star(40, 300, 9, '#4f9cf5'),
    },
    independencia: {
      m: 'Feliz 7 de Setembro! 🇧🇷',
      v: {
        pg: '#07241a',
        cd: '#12603f',
        ip: '#0d4a31',
        bt: '#ffd400',
        bh: '#ffe033',
        bx: '#102b1b',
        lt: '#f7fff3',
        c1: '#e0f5e3',
        c2: '#c9eccf',
        ac: '#fff2a0',
        tx: '#e5f7ea',
      },
      p: { t: 'conf', c: ['#1f9d55', '#ffd400', '#1d4ed8'] },
      d:
        fio(10, ['#1f9d55', '#ffd400', '#1d4ed8'], 1) +
        `<path stroke="#8a6d3b" stroke-width="5" d="M58 385V500"/><g transform="translate(60 388)"><rect width="110" height="76" fill="#1f9d55"/><path fill="#ffd400" d="M55 8L102 38 55 68 8 38Z"/><circle cx="55" cy="38" r="17" fill="#1d4ed8"/><path stroke="#fff" stroke-width="3" fill="none" d="M39 34Q55 29 71 40"/></g>` +
        ball(370, 430, 22, '#1f9d55') +
        ball(405, 455, 16, '#ffd400'),
    },
    criancas: {
      m: 'Feliz Dia das Crianças! 🎈',
      v: {
        pg: '#1a1038',
        cd: '#4b2a9a',
        ip: '#3a1f7c',
        bt: '#ffb703',
        bh: '#ffc532',
        bx: '#2b1a00',
        lt: '#fffaf0',
        c1: '#ffeccf',
        c2: '#ffe0a8',
        ac: '#ffe08a',
        tx: '#f0eaff',
      },
      p: { t: 'conf', c: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#a66bff'] },
      d:
        ball(70, 110, 22, '#ef476f') +
        ball(110, 90, 18, '#ffd166') +
        ball(40, 150, 16, '#06d6a0') +
        ball(400, 420, 22, '#118ab2') +
        ball(360, 440, 18, '#a66bff') +
        `<g transform="translate(365 100) rotate(15)"><path fill="#ef476f" d="M0-40L28 0 0 46-28 0Z"/><path fill="#ffd166" d="M0-40L28 0 0 0Z"/><path fill="#06d6a0" d="M0 46L-28 0 0 0Z"/><path fill="none" stroke="#0004" stroke-width="2" d="M0 46q-14 22 0 44t-8 40"/></g>` +
        star(120, 440, 12, '#ffd166') +
        star(60, 380, 9, '#ef476f'),
    },
    halloween: {
      m: 'Feliz Halloween! 🎃',
      ft: 1,
      v: {
        pg: '#120a1f',
        cd: '#2b1844',
        ip: '#1f1033',
        bt: '#ff7a1a',
        bh: '#ff9240',
        bx: '#1d0d00',
        lt: '#3b2660',
        c1: '#4a3075',
        c2: '#573a88',
        ac: '#ffb36b',
        tx: '#eadcf7',
        ft: '#a99bc4',
      },
      p: { t: 'spark', c: ['#ff7a1a', '#a66bff', '#ffe9a8'] },
      d:
        `<circle cx="372" cy="92" r="34" fill="#ffe9a8"/><circle cx="386" cy="84" r="30" fill="#3b2660"/>` +
        `<g fill="none" stroke="#a99bc4" stroke-width="1.5" opacity=".7"><path d="M0 0L120 120M0 0L60 150M0 0L150 60M0 40Q40 40 40 0M0 80Q80 80 80 0M0 120Q110 110 120 0"/></g>` +
        bat(300, 60, 1) +
        bat(420, 170, 0.8) +
        bat(90, 200, 0.9) +
        pump(100, 455, 0.95) +
        pump(345, 462, 0.7),
    },
  };
  // ---- partículas
  function part(p, est) {
    if (!p) return '';
    let o = '';
    for (let i = 0; i < 30; i++) {
      const x = ((i * 97) % 430) + 10,
        c = p.c[i % p.c.length],
        y = (i * 53) % 520;
      let s;
      switch (p.t) {
        case 'snow':
          s = `<circle r="${2 + (i % 3)}" fill="${c}"/>`;
          break;
        case 'conf':
          s = `<rect x="-3" y="-5" width="6" height="10" rx="1" fill="${c}" transform="rotate(${(i * 37) % 180})"/>`;
          break;
        case 'heart':
          s = `<path fill="${c}" transform="scale(${0.5 + (i % 3) * 0.2})" d="M0 8C-14-3-8-15 0-8 8-15 14-3 0 8Z"/>`;
          break;
        case 'petal':
          s = `<ellipse rx="4" ry="7" fill="${c}" transform="rotate(${(i * 41) % 180})"/>`;
          break;
        default:
          s = `<circle r="${1.5 + (i % 3)}" fill="${c}"/>`;
      }
      o += `<g transform="translate(${x} 0)"><g ${est ? `transform="translate(0 ${y})"` : `class="pt" style="animation-duration:${6 + (i % 4)}s;animation-delay:-${((i * 1.7) % 7).toFixed(1)}s"`}>${s}</g></g>`;
    }
    return o;
  }
  function cena(k, est) {
    const t = T[k || 'padrao'] || T.padrao,
      base = `<path fill="var(--lt)" d="M0 0H455C425 80 440 130 500 200C570 285 545 370 485 420C440 460 430 500 450 540H0Z"/><circle cx="225" cy="250" r="195" fill="var(--c1)"/><circle cx="225" cy="250" r="140" fill="var(--c2)"/><ellipse cx="225" cy="372" rx="135" ry="16" fill="#fff" opacity=".85"/>@@P@@<circle cx="225" cy="250" r="106" fill="#fff" stroke="var(--bt)" stroke-width="7"/><image href="${logo}" x="147" y="172" width="156" height="156" preserveAspectRatio="xMidYMid meet"/>`,
      rod = `<text x="28" y="514" font-size="10" fill="var(--ft,#8a82a0)">© ${new Date().getFullYear()} ${loja}</text><text x="28" y="528" font-size="10" fill="var(--ft,#8a82a0)">Quebras e Perdas</text>`;
    return {
      v: t.v,
      m: t.m || 'Quebras e Perdas • ' + loja,
      svg: base.replace('@@P@@', part(t.p, est)) + t.d + rod,
    };
  }
  window.ROXO_CENA = cena;
  window.ROXO_TEMA = qual();
  function montar() {
    const L = document.getElementById('login'),
      k = window.ROXO_TEMA,
      c = cena(k);
    Object.entries(c.v).forEach(([a, b]) => L.style.setProperty('--' + a, b));
    document.getElementById('lgs').textContent = c.m;
    const s = document.getElementById('cena');
    s.innerHTML = c.svg;
    s.setAttribute('aria-label', k ? 'Decoração de ' + (T[k] ? T[k].m : '') : 'Logo do ' + loja);
  }
  montar();
})();

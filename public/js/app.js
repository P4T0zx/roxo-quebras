// Roxo • Quebras e Perdas — lógica da aplicação (tela, login, planilha e administração)

// ===== Configurações, estado e funções auxiliares =====
const M = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ],
  C = window.ROXO_CONFIG || {},
  SET = C.setores || ['Hortifrúti', 'Padaria', 'Açougue', 'Manipulação', 'Atacado'],
  PER = C.porPagina || 20;
Object.entries(C.cores || {}).forEach(([k, v]) => {
  const n = {
    fundo: '--bg',
    card: '--card',
    texto: '--tx',
    roxo: '--pu',
    vermelho: '--rd',
    verde: '--gn',
  }[k];
  if (n) document.documentElement.style.setProperty(n, v);
});
if (C.nomeApp) document.title = C.nomeApp;
const S = {
  token: localStorage.tk,
  me: null,
  y: new Date().getFullYear(),
  m: new Date().getMonth(),
  view: 'mes',
  L: [],
  A: [],
  D: [],
  P: [],
  page: 1,
};
const $ = (i) => document.getElementById(i),
  esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
const R = (n) => 'R$ ' + (+n).toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
  K = (n) => (+n).toLocaleString('pt-BR', { minimumFractionDigits: 3 });
const IC = {
  e: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.33203 10.0377V11.3752C2.33203 11.4526 2.36276 11.5268 2.41746 11.5815C2.47216 11.6362 2.54634 11.6669 2.6237 11.6669H3.9642C4.0414 11.6669 4.11545 11.6363 4.17011 11.5817L9.68145 6.0704L7.93145 4.3204L2.41778 9.83174C2.36304 9.8863 2.3322 9.96037 2.33203 10.0377ZM8.65361 3.59765L10.4036 5.34765L11.2553 4.49599C11.3646 4.3866 11.4261 4.23825 11.4261 4.08357C11.4261 3.92889 11.3646 3.78055 11.2553 3.67115L10.3307 2.74599C10.2213 2.63663 10.073 2.5752 9.91828 2.5752C9.7636 2.5752 9.61526 2.63663 9.50586 2.74599L8.65361 3.59765Z" fill="white"/></svg>',
  d: '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4.8125 4.8125C4.92853 4.8125 5.03981 4.85859 5.12186 4.94064C5.20391 5.02269 5.25 5.13397 5.25 5.25V10.5C5.25 10.616 5.20391 10.7273 5.12186 10.8094C5.03981 10.8914 4.92853 10.9375 4.8125 10.9375C4.69647 10.9375 4.58519 10.8914 4.50314 10.8094C4.42109 10.7273 4.375 10.616 4.375 10.5V5.25C4.375 5.13397 4.42109 5.02269 4.50314 4.94064C4.58519 4.85859 4.69647 4.8125 4.8125 4.8125ZM7 4.8125C7.11603 4.8125 7.22731 4.85859 7.30936 4.94064C7.39141 5.02269 7.4375 5.13397 7.4375 5.25V10.5C7.4375 10.616 7.39141 10.7273 7.30936 10.8094C7.22731 10.8914 7.11603 10.9375 7 10.9375C6.88397 10.9375 6.77269 10.8914 6.69064 10.8094C6.60859 10.7273 6.5625 10.616 6.5625 10.5V5.25C6.5625 5.13397 6.60859 5.02269 6.69064 4.94064C6.77269 4.85859 6.88397 4.8125 7 4.8125ZM9.625 5.25C9.625 5.13397 9.57891 5.02269 9.49686 4.94064C9.41481 4.85859 9.30353 4.8125 9.1875 4.8125C9.07147 4.8125 8.96019 4.85859 8.87814 4.94064C8.79609 5.02269 8.75 5.13397 8.75 5.25V10.5C8.75 10.616 8.79609 10.7273 8.87814 10.8094C8.96019 10.8914 9.07147 10.9375 9.1875 10.9375C9.30353 10.9375 9.41481 10.8914 9.49686 10.8094C9.57891 10.7273 9.625 10.616 9.625 10.5V5.25Z" fill="#FB4B4B"/><path d="M12.6875 2.625C12.6875 2.85706 12.5953 3.07962 12.4312 3.24372C12.2671 3.40781 12.0446 3.5 11.8125 3.5H11.375V11.375C11.375 11.8391 11.1906 12.2842 10.8624 12.6124C10.5342 12.9406 10.0891 13.125 9.625 13.125H4.375C3.91087 13.125 3.46575 12.9406 3.13756 12.6124C2.80937 12.2842 2.625 11.8391 2.625 11.375V3.5H2.1875C1.95544 3.5 1.73288 3.40781 1.56878 3.24372C1.40469 3.07962 1.3125 2.85706 1.3125 2.625V1.75C1.3125 1.51794 1.40469 1.29538 1.56878 1.13128C1.73288 0.967187 1.95544 0.875 2.1875 0.875H5.25C5.25 0.642936 5.34219 0.420376 5.50628 0.256282C5.67038 0.0921872 5.89294 0 6.125 0L7.875 0C8.10706 0 8.32962 0.0921872 8.49372 0.256282C8.65781 0.420376 8.75 0.642936 8.75 0.875H11.8125C12.0446 0.875 12.2671 0.967187 12.4312 1.13128C12.5953 1.29538 12.6875 1.51794 12.6875 1.75V2.625ZM3.60325 3.5L3.5 3.55163V11.375C3.5 11.6071 3.59219 11.8296 3.75628 11.9937C3.92038 12.1578 4.14294 12.25 4.375 12.25H9.625C9.85706 12.25 10.0796 12.1578 10.2437 11.9937C10.4078 11.8296 10.5 11.6071 10.5 11.375V3.55163L10.3967 3.5H3.60325ZM2.1875 2.625H11.8125V1.75H2.1875V2.625Z" fill="#FB4B4B"/></svg>',
};
const out = async () => {
  if (
    await box('Deseja sair da sua conta?', {
      title: 'Sair',
      ok: 'Sair',
      cancel: 'Cancelar',
      type: 'ask',
    })
  )
    logout();
};
// ---- Caixas de mensagem próprias ----
// ===== Caixas de mensagem (erros, confirmações e avisos) =====
function box(msg, o = {}) {
  const { title = 'Atenção', ok = 'OK', cancel, type = 'erro' } = o;
  return new Promise((r) => {
    $('box').innerHTML =
      `<div class="ov" style="z-index:99"><div class="modal ibox ${type}" role="alertdialog" aria-modal="true"><div class="ico">${type == 'erro' ? '!' : type == 'ok' ? '✓' : '?'}</div><h3>${esc(title)}</h3><p>${esc(msg)}</p>
 <div style="display:flex;gap:8px;justify-content:center">${cancel ? `<button class="btn" id="bn">${cancel}</button>` : ''}<button class="btn pri" id="by">${ok}</button></div></div></div>`;
    const f = (v) => {
      $('box').innerHTML = '';
      r(v);
    };
    $('by').focus();
    $('by').onclick = () => f(true);
    if (cancel) $('bn').onclick = () => f(false);
  });
}
const ask = (m) =>
  box(m, { title: 'Confirmar exclusão', ok: 'Excluir', cancel: 'Cancelar', type: 'ask' });
let tt;
function toast(m) {
  const t = $('toast');
  t.textContent = m;
  t.classList.remove('hide');
  clearTimeout(tt);
  tt = setTimeout(() => t.classList.add('hide'), 2600);
}
// ===== Comunicação com o servidor =====
async function api(p, method = 'GET', b) {
  let r, j;
  try {
    r = await fetch('/api/' + p, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + S.token },
      body: b ? JSON.stringify(b) : undefined,
    });
    j = await r.json();
  } catch {
    await box('Não foi possível falar com o servidor. Verifique se o Roxo está em execução.', {
      title: 'Sem conexão',
    });
    throw 'net';
  }
  if (r.status === 401 && S.me) {
    await box(j.error || 'Sua sessão expirou. Entre novamente.', { title: 'Sessão encerrada' });
    logout();
    throw 401;
  }
  if (!r.ok) {
    await box(j.error || 'Erro inesperado.');
    throw j.error;
  }
  return j;
}
// ===== Login =====
const EYE1 =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  EYE0 = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-opacity=".5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/></svg>`;
function eye() {
  const i = $('lp'),
    h = i.type == 'password';
  i.type = h ? 'text' : 'password';
  $('eyeb').innerHTML = h ? EYE1 : EYE0;
  $('eyeb').setAttribute('aria-label', h ? 'Ocultar senha' : 'Mostrar senha');
}
async function doLogin(e) {
  e.preventDefault();
  let r, j;
  try {
    r = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: $('lu').value, password: $('lp').value }),
    });
    j = await r.json();
  } catch {
    return box('Servidor indisponível. Tente novamente em instantes.', { title: 'Sem conexão' });
  }
  if (r.status === 429) return lockUI(j.retry);
  if (!r.ok)
    return box(
      j.error +
        (j.restam != null && j.restam <= 3
          ? ` Restam ${j.restam} tentativa${j.restam == 1 ? '' : 's'} antes do bloqueio.`
          : ''),
      { title: 'Não foi possível entrar' },
    );
  S.token = localStorage.tk = j.token;
  start(j.user);
}
function logout() {
  localStorage.removeItem('tk');
  location.reload();
}
async function boot() {
  if (!S.token) return;
  try {
    const r = await fetch('/api/me', { headers: { Authorization: 'Bearer ' + S.token } });
    if (!r.ok) throw 0;
    start(await r.json());
  } catch {
    localStorage.removeItem('tk');
  }
}
async function start(u) {
  S.me = u;
  $('login').classList.add('hide');
  $('app').classList.remove('hide');
  $('who').textContent = u.username + (u.is_admin ? ' (admin)' : '');
  $('av').textContent = u.username[0].toUpperCase();
  $('ab').classList.toggle('hide', !u.is_admin);
  for (const i of ['nb', 'nb2']) $(i).classList.toggle('hide', !(u.is_admin || u.can_create));
  S.P = await api('products');
  load();
  setInterval(() => api('me').catch(() => {}), 60000);
  addEventListener('focus', () => api('me').catch(() => {}));
}
async function load() {
  const q = [api(`losses?year=${S.y}&month=${S.m + 1}`), api('analytics?year=' + S.y)];
  if (S.view == 'dia') q.push(api(`analytics?year=${S.y}&month=${S.m + 1}`));
  [S.L, S.A, S.D] = await Promise.all(q);
  render();
}
function mv(d) {
  S.m += d;
  if (S.m < 0) {
    S.m = 11;
    S.y--;
  }
  if (S.m > 11) {
    S.m = 0;
    S.y++;
  }
  S.page = 1;
  load();
}
function cmv(d) {
  if (S.view == 'mes') {
    S.y += d;
    load();
  } else mv(d);
}
// ===== Tela principal: totais, gráfico e resumo =====
function render() {
  const t = S.A.map((a) => a.total),
    has = t.filter((x) => x > 0),
    mx = Math.max(...t, 0),
    mn = has.length ? Math.min(...has) : 0,
    mi = t.indexOf(mx),
    ni = mn ? t.indexOf(mn) : -1;
  $('ml').textContent = M[S.m] + ' ' + S.y;
  $('vw').value = S.view;
  const yr = new Date().getFullYear(),
    ys = [];
  for (let y = yr - (C.anosAtras ?? 4); y <= yr + (C.anosFrente ?? 3); y++) ys.push(y);
  if (!ys.includes(S.y)) ys.push(S.y);
  $('ys').innerHTML = ys
    .sort()
    .map(
      (y) => `<option value="${y}" ${y == S.y ? 'selected' : ''}>Filtrar por Ano ( ${y} )</option>`,
    )
    .join('');
  $('kpis').innerHTML =
    `<div><span>Total de perdas</span><b style="color:#a78bfa">${R(t[S.m])}</b></div>
  <div><span>Mês com Mais Perdas</span><b style="color:var(--rd)">${mx ? M[mi] + ' ( ' + R(mx) + ' )' : '—'}</b></div>
  <div><span>Mês com Menos Perdas</span><b style="color:var(--gn)">${ni >= 0 ? M[ni] + ' ( ' + R(mn) + ' )' : '—'}</b></div>`;
  const dia = S.view == 'dia',
    v = dia ? S.D.map((x) => x.total) : t,
    lb = dia ? v.map((_, i) => i + 1) : M.map((x) => x.slice(0, 3)),
    vmx = Math.max(...v, 0);
  const vh = v.filter((x) => x > 0),
    vmin = vh.length ? Math.min(...vh) : 0,
    raw = (vmx || 1000) / 5,
    mag = 10 ** Math.floor(Math.log10(raw)),
    step = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw),
    top = step * 5,
    fm = (x) => (x >= 1000 ? +(x / 1000).toFixed(1) + 'k' : x);
  $('cap').textContent = dia
    ? `Por dia — ${M[S.m]} ${S.y}`
    : `Por mês — ${S.y} (clique numa barra para abrir o mês)`;
  $('plot').innerHTML =
    [0, 1, 2, 3, 4, 5]
      .map((i) => `<div class="gl" style="bottom:${i * 20}%"><i>${fm(step * i)}</i></div>`)
      .join('') +
    '<div class="cols">' +
    v
      .map((x, i) => {
        const isMax = x > 0 && x == vmx,
          isMin = x > 0 && x == vmin && vh.length > 1;
        return `<div class="col ${isMax ? 'max' : ''} ${isMin ? 'min' : ''} ${!dia && i == S.m ? 'sel' : ''}" ${dia ? '' : `onclick="S.m=${i};S.page=1;load()"`} title="${dia ? 'Dia ' + (i + 1) : M[i]}: ${R(x)}"><div class="bar" style="height:${(x / top) * 100}%">${isMax ? `<span class="peak">Pico: R$ ${fm(Math.round(x))}</span>` : ''}</div><em>${dia && (i + 1) % 2 == 0 ? '' : lb[i]}</em></div>`;
      })
      .join('') +
    '</div>';
  const tot = S.L.reduce((a, l) => a + +l.valor, 0),
    by = {};
  S.L.forEach((l) => (by[l.setor] = (by[l.setor] || 0) + +l.valor));
  $('sum').innerHTML =
    Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .map(
        ([k, x]) =>
          `<div class="rw"><span>${esc(k)} &nbsp;•&nbsp; ${R(x)}</span><span class="pill">${((x / tot) * 100).toFixed(1).replace('.', ',')}%</span></div>`,
      )
      .join('') || '<div class="rw mu">Sem quebras neste mês.</div>';
  renderTable();
}
function filt() {
  const q = $('q').value.toLowerCase();
  return S.L.filter((l) => l.produto.toLowerCase().includes(q));
}
function renderTable() {
  const L = filt(),
    u = S.me,
    n = L.length,
    pages = Math.max(1, Math.ceil(n / PER));
  if (S.page > pages) S.page = pages;
  const a = (S.page - 1) * PER,
    pg = L.slice(a, a + PER);
  $('tb').innerHTML =
    pg
      .map((l) => {
        const d = new Date(l.created_at);
        return `<tr><td>${d.toLocaleDateString('pt-BR')}<br>${d.toLocaleTimeString('pt-BR')}</td><td>${esc(l.produto)}</td><td>${K(l.kg)} kg</td><td>${R(l.valor)}</td><td>${l.codigo}</td>
 <td>${u.is_admin || u.can_edit ? `<button class="ab" onclick="openLoss(${l.id})">${IC.e} Editar</button> ` : ''}${u.is_admin || u.can_delete ? `<button class="ab d" onclick="del(${l.id})">${IC.d} Excluir</button>` : ''}</td></tr>`;
      })
      .join('') ||
    '<tr><td colspan="6" class="mu" style="padding:24px">Nenhuma quebra neste mês. Use “Nova Quebra” para registrar.</td></tr>';
  $('tot').textContent =
    `Total Geral • ${K(L.reduce((x, l) => x + +l.kg, 0))} kg • ${R(L.reduce((x, l) => x + +l.valor, 0))}`;
  $('rng').textContent = n ? `Exibindo ${a + 1}-${a + pg.length} de ${n} registros` : '';
  $('pg').innerHTML =
    '<button onclick="pgo(-1)" aria-label="Página anterior">‹</button>' +
    Array.from(
      { length: pages },
      (_, i) =>
        `<button class="${i + 1 == S.page ? 'on' : ''}" onclick="S.page=${i + 1};renderTable()">${i + 1}</button>`,
    ).join('') +
    '<button onclick="pgo(1)" aria-label="Próxima página">›</button>';
}
const pgo = (d) => {
  S.page = Math.min(Math.max(1, S.page + d), Math.ceil(filt().length / PER) || 1);
  renderTable();
};
async function del(id) {
  if (await ask('Tem certeza que deseja excluir esta quebra? Essa ação não pode ser desfeita.')) {
    await api('losses/' + id, 'DELETE');
    toast('Quebra excluída.');
    load();
  }
}
function modal(h) {
  $('mod').innerHTML =
    `<div class="ov" onclick="if(event.target===this)closeM()"><div class="modal">${h}</div></div>`;
}
function closeM() {
  $('mod').innerHTML = '';
}
const loc = (d) => {
  const x = new Date(d);
  x.setMinutes(x.getMinutes() - x.getTimezoneOffset());
  return x.toISOString().slice(0, 16);
};
// ===== Nova quebra e edição =====
async function openLoss(id) {
  const l = S.L.find((x) => x.id === id),
    adm = S.me.is_admin;
  if (!S.P.length)
    return box(
      adm
        ? 'Cadastre um produto primeiro em Administração.'
        : 'Nenhum produto cadastrado. Peça ao administrador.',
      { title: 'Sem produtos', type: 'ask' },
    );
  const dflt = new Date(S.y, S.m, Math.min(new Date().getDate(), 28), 12),
    pl = l && S.P.find((p) => p.id == l.product_id),
    cat = pl ? pl.setor : cats()[0];
  modal(`<h3 style="margin-top:0">${l ? 'Editar' : 'Nova'} quebra</h3><label>Categoria</label><select id="f0" onchange="fillProd()">${cats()
    .map((c) => `<option ${c == cat ? 'selected' : ''}>${esc(c)}</option>`)
    .join('')}</select><label>Produto</label><select id="f1"></select>
 <label>Peso (KG)</label><input id="f2" type="number" step="0.001" min="0.001" value="${l ? l.kg : ''}"><label>Código</label><input id="f3" type="number" value="${l ? l.codigo : ''}" placeholder="Opcional">
 ${adm ? `<label>Data e hora (admin: escolha qualquer mês para teste)</label><input id="f5" type="datetime-local" value="${loc(l ? l.created_at : dflt)}">` : ''}
 <div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn" onclick="closeM()">Cancelar</button><button class="btn pri" onclick="saveLoss(${id || 0})">Salvar</button></div>`);
  fillProd(l ? l.product_id : null);
}
const cats = () => [...new Set([...SET, ...S.P.map((p) => p.setor)])];
function fillProd(sel) {
  const c = $('f0').value,
    ps = S.P.filter((p) => p.setor == c);
  $('f1').innerHTML =
    ps
      .map(
        (p) =>
          `<option value="${p.id}" ${p.id == sel ? 'selected' : ''}>${esc(p.name)} — ${R(p.price_kg)}/kg</option>`,
      )
      .join('') || '<option value="">Nenhum produto nesta categoria</option>';
}
async function saveLoss(id) {
  if (!$('f1').value)
    return box(
      'Esta categoria ainda não tem produtos. Peça ao administrador para cadastrar um produto nela.',
      { title: 'Sem produtos', type: 'ask' },
    );
  const b = {
    product_id: $('f1').value,
    kg: $('f2').value,
    codigo: $('f3').value,
    status: 'Aprovado',
  };
  if ($('f5')) b.created_at = $('f5').value;
  await api(id ? 'losses/' + id : 'losses', id ? 'PUT' : 'POST', b);
  closeM();
  toast('Quebra salva.');
  if (b.created_at) {
    const d = new Date(b.created_at);
    S.y = d.getFullYear();
    S.m = d.getMonth();
  }
  load();
}
// ===== Administração: contas e produtos =====
async function openAdmin() {
  const U = await api('users');
  S.U = U;
  S.P = await api('products');
  modal(`<div class="hd"><h3 style="margin:0">Administração</h3><button class="btn sm" onclick="closeM()">Fechar</button></div>
 <h4>Nova conta</h4><label>Usuário</label><input id="nu" oninput="pwHint($('np').value,this.value)"><label>Senha</label><input id="np" type="password" autocomplete="new-password" oninput="pwHint(this.value,$('nu').value)"><div class="pwr" id="pwr"></div>
 <label class="chk"><input type="checkbox" id="pc"> Pode criar quebras</label><label class="chk"><input type="checkbox" id="pe"> Pode editar a planilha</label><label class="chk"><input type="checkbox" id="pd"> Pode excluir da planilha</label>
 <button class="btn pri" style="margin-top:10px" onclick="addUser()">Criar conta</button>
 <h4>Contas (${U.length})</h4>${
   U.map(
     (
       u,
     ) => `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-top:1px solid var(--bd);padding:8px 0"><b style="flex:1">${esc(u.username)}</b>
 ${[
   ['can_create', 'Criar'],
   ['can_edit', 'Editar'],
   ['can_delete', 'Excluir'],
 ]
   .map(
     ([k, n]) =>
       `<label class="chk"><input type="checkbox" ${u[k] ? 'checked' : ''} onchange="perm(${u.id},this)" data-k="${k}"> ${n}</label>`,
   )
   .join('')}
 <button class="btn sm" onclick="openPwd(${u.id})">Trocar senha</button><button class="btn sm" onclick="rmUser(${u.id})">Remover</button></div>`,
   ).join('') || '<p class="mu">Nenhuma conta criada ainda.</p>'
 }
 <h4>Produtos (para testes)</h4><div style="display:flex;gap:6px;flex-wrap:wrap"><input id="pn" placeholder="Nome" style="flex:2;min-width:120px"><input id="pp" type="number" step="0.01" placeholder="R$/kg" style="flex:1;min-width:80px">
 <select id="ps" style="flex:1;min-width:110px">${cats()
   .map((s) => `<option>${esc(s)}</option>`)
   .join('')}</select><button class="btn" onclick="addProd()">Adicionar</button></div>
 ${S.P.map((p) => `<div style="display:flex;gap:8px;align-items:center;padding:6px 0"><span style="flex:1">${esc(p.name)} <span class="mu">• ${esc(p.setor)}</span></span><span class="mu">${R(p.price_kg)}/kg</span><button class="btn sm" onclick="rmProd(${p.id})">×</button></div>`).join('')}`);
}
function pwHint(p, u) {
  const r = [
    ['8+ caracteres', p.length >= 8],
    ['maiúscula', /\p{Lu}/u.test(p)],
    ['minúscula', /\p{Ll}/u.test(p)],
    ['número', /\d/.test(p)],
    ['símbolo', /[^\p{L}\p{N}]/u.test(p)],
  ];
  if (u && u.length >= 3) r.push(['sem o usuário', !p.toLowerCase().includes(u.toLowerCase())]);
  $('pwr').innerHTML = r
    .map(([t, k]) => `<span class="${k ? 'ok' : ''}">${k ? '✓' : '○'} ${t}</span>`)
    .join('');
}
function openPwd(id) {
  const u = S.U.find((x) => x.id === id);
  S.pu = u.username;
  modal(`<h3 style="margin-top:0">Trocar senha de ${esc(u.username)}</h3><p class="mu" style="font-size:13px;line-height:1.5">Ao salvar, esta conta será <b>desconectada de todos os computadores</b> onde estiver logada.</p>
 <label>Nova senha</label><input id="npw" type="password" autocomplete="new-password" oninput="pwHint(this.value,S.pu)"><div class="pwr" id="pwr"></div>
 <div style="display:flex;gap:8px;margin-top:16px;justify-content:flex-end"><button class="btn" onclick="openAdmin()">Voltar</button><button class="btn pri" onclick="savePwd(${id})">Salvar nova senha</button></div>`);
  pwHint('', S.pu);
}
async function savePwd(id) {
  await api('users/' + id, 'PUT', { password: $('npw').value });
  toast('Senha alterada. A conta foi desconectada de todos os computadores.');
  openAdmin();
}
let wt;
function lockUI(s) {
  const b = document.querySelector('.lgbtn'),
    m = $('lgw');
  clearInterval(wt);
  if (s <= 0) {
    b.disabled = false;
    m.classList.add('hide');
    return;
  }
  b.disabled = true;
  m.classList.remove('hide');
  const end = Date.now() + s * 1000,
    tick = () => {
      const r = Math.ceil((end - Date.now()) / 1000);
      if (r <= 0) return lockUI(0);
      m.textContent =
        'Login bloqueado por excesso de tentativas. Tente novamente em ' +
        (r >= 60 ? Math.floor(r / 60) + 'min ' + String(r % 60).padStart(2, '0') + 's' : r + 's') +
        '.';
    };
  tick();
  wt = setInterval(tick, 1000);
}
async function addUser() {
  await api('users', 'POST', {
    username: $('nu').value,
    password: $('np').value,
    can_create: $('pc').checked,
    can_edit: $('pe').checked,
    can_delete: $('pd').checked,
  });
  toast('Conta criada.');
  openAdmin();
}
async function perm(id, el) {
  const row = el.closest('div'),
    g = (k) => row.querySelector(`[data-k=${k}]`).checked;
  await api('users/' + id, 'PUT', {
    can_create: g('can_create'),
    can_edit: g('can_edit'),
    can_delete: g('can_delete'),
  });
  toast('Permissões atualizadas.');
}
async function rmUser(id) {
  if (await ask('Remover esta conta? A pessoa perderá o acesso.')) {
    await api('users/' + id, 'DELETE');
    openAdmin();
  }
}
async function addProd() {
  await api('products', 'POST', {
    name: $('pn').value,
    price_kg: $('pp').value,
    setor: $('ps').value,
  });
  toast('Produto adicionado.');
  openAdmin();
}
async function rmProd(id) {
  await api('products/' + id, 'DELETE');
  openAdmin();
}
// ===== Exportar para Excel (CSV) =====
function csv() {
  const r = [
    ['Horário', 'Produto', 'Setor', 'KG', 'Valor', 'Código'],
    ...filt().map((l) => [
      new Date(l.created_at).toLocaleString('pt-BR'),
      l.produto,
      l.setor,
      l.kg,
      l.valor,
      l.codigo,
    ]),
  ];
  const a = document.createElement('a');
  a.href = URL.createObjectURL(
    new Blob(
      [
        '\ufeff' +
          r.map((x) => x.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n'),
      ],
      { type: 'text/csv' },
    ),
  );
  a.download = `quebras-${S.y}-${S.m + 1}.csv`;
  a.click();
}
// ===== Início =====
boot();

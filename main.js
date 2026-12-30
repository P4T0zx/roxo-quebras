const { app, BrowserWindow, dialog, ipcMain } = require('electron'),
  path = require('path'),
  fs = require('fs'),
  http = require('http'),
  crypto = require('crypto');
if (!app.requestSingleInstanceLock()) app.quit();
const dir = app.getPath('userData'),
  envFile = path.join(dir, '.env'),
  cliFile = path.join(dir, 'client.json'),
  icon = path.join(__dirname, 'build', 'icon.ico');
const mk = (w, h, o = {}) =>
  new BrowserWindow({
    width: w,
    height: h,
    backgroundColor: '#121214',
    autoHideMenuBar: true,
    icon,
    ...o,
  });
const norm = (u) => {
  u = String(u || '')
    .trim()
    .replace(/\/+$/, '');
  return /^https?:\/\//.test(u) ? u : 'http://' + u;
};
const q = (v) => (v.includes('"') ? '`' + v + '`' : '"' + v + '"');
const restart = () =>
  setTimeout(() => {
    app.relaunch();
    app.exit(0);
  }, 300);

async function testDb(c) {
  try {
    const k = await require('mysql2/promise').createConnection({
      host: c.dbHost || 'localhost',
      port: +c.dbPort || 3306,
      user: c.dbUser,
      password: c.dbPass,
      connectTimeout: 5000,
    });
    await k.end();
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error:
        e.code === 'ER_ACCESS_DENIED_ERROR'
          ? 'Usuário ou senha do MySQL incorretos.'
          : e.code === 'ECONNREFUSED'
            ? 'Não consegui conectar. O MySQL está instalado e ligado?'
            : 'Erro no MySQL: ' + e.message,
    };
  }
}
ipcMain.handle('setup:test', (_, c) => testDb(c));
ipcMain.handle(
  'setup:ping',
  (_, u) =>
    new Promise((r) => {
      let url;
      try {
        url = new URL(norm(u));
      } catch {
        return r({ ok: false, error: 'Endereço inválido.' });
      }
      const rq = (url.protocol === 'https:' ? require('https') : http).get(
        url.origin + '/api/me',
        { timeout: 4000 },
        (s) => {
          s.resume();
          r({ ok: true });
        },
      );
      rq.on('timeout', () => rq.destroy(new Error('t')));
      rq.on('error', () =>
        r({
          ok: false,
          error:
            'Não encontrei o Roxo nesse endereço. Confira o IP, a porta (ex.: :3000) e se o computador servidor está ligado.',
        }),
      );
    }),
);
ipcMain.handle('setup:save', async (_, c) => {
  fs.mkdirSync(dir, { recursive: true });
  if (c.mode === 'client') {
    fs.writeFileSync(cliFile, JSON.stringify({ url: norm(c.url) }));
  } else {
    if (
      [c.dbHost, c.dbUser, c.dbPass, c.dbName, c.admUser, c.admPass].some((v) =>
        /[\r\n]/.test(v || ''),
      )
    )
      return { ok: false, error: 'Os campos não podem ter quebra de linha.' };
    if (!c.admUser || /\s/.test(c.admUser))
      return { ok: false, error: 'Usuário admin inválido (sem espaços).' };
    {
      const e = require('./security').pwErr(c.admPass, c.admUser);
      if (e) return { ok: false, error: e };
    }
    const t = await testDb(c);
    if (!t.ok) return t;
    fs.writeFileSync(
      envFile,
      [
        'APP_PORT=' + (+c.appPort || 3000),
        'DB_HOST=' + q(c.dbHost || 'localhost'),
        'DB_PORT=' + (+c.dbPort || 3306),
        'DB_USER=' + q(c.dbUser),
        'DB_PASS=' + q(c.dbPass || ''),
        'DB_NAME=' + q(c.dbName || 'roxo_quebras'),
        'JWT_SECRET=' + crypto.randomBytes(32).toString('hex'),
        'ADMIN_USER=' + q(c.admUser),
        'ADMIN_PASS=' + q(c.admPass),
      ].join('\n') + '\n',
    );
  }
  restart();
  return { ok: true };
});

function updates() {
  if (!app.isPackaged) return;
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.on('update-downloaded', async (i) => {
      const r = await dialog.showMessageBox({
        type: 'info',
        buttons: ['Reiniciar agora', 'Depois'],
        defaultId: 0,
        title: 'Atualização pronta',
        message: `A versão ${i.version} do Roxo foi baixada.`,
        detail: 'Reinicie para aplicar a atualização.',
      });
      if (r.response === 0) autoUpdater.quitAndInstall();
    });
    autoUpdater.on('error', () => {});
    autoUpdater.checkForUpdates().catch(() => {});
  } catch {}
}

function setup() {
  const w = mk(780, 800, {
    title: 'Roxo • Configuração inicial',
    webPreferences: { preload: path.join(__dirname, 'setup', 'preload.js') },
  });
  w.loadFile(path.join(__dirname, 'setup', 'setup.html'));
}
function server() {
  process.env.ENV_FILE = envFile;
  require('./server');
  const w = mk(1400, 850, { title: 'Roxo • Quebras e Perdas' });
  w.loadURL(
    'data:text/html;charset=utf-8,<body style="background:#121214;color:#aaa;font:16px sans-serif;display:grid;place-items:center;height:100vh">Iniciando…</body>',
  );
  const t = setInterval(async () => {
    if (global.startError) {
      clearInterval(t);
      const r = await dialog.showMessageBox({
        type: 'error',
        buttons: ['Tentar de novo', 'Refazer configuração', 'Sair'],
        title: 'Não foi possível iniciar',
        message: 'O servidor do Roxo não iniciou.',
        detail: 'Confira se o MySQL está ligado.\n\n' + global.startError,
      });
      if (r.response === 0) restart();
      else if (r.response === 1) {
        fs.rmSync(envFile, { force: true });
        restart();
      } else app.quit();
      return;
    }
    if (global.appPort)
      http
        .get(`http://localhost:${global.appPort}/api/me`, (s) => {
          s.resume();
          clearInterval(t);
          w.loadURL(`http://localhost:${global.appPort}`);
        })
        .on('error', () => {});
  }, 500);
  updates();
}
function client() {
  let u;
  try {
    u = JSON.parse(fs.readFileSync(cliFile)).url;
  } catch {
    fs.rmSync(cliFile, { force: true });
    return restart();
  }
  const w = mk(1400, 850, { title: 'Roxo • Quebras e Perdas' });
  w.loadURL(u);
  w.webContents.on('did-fail-load', async (_, code, d, url, main) => {
    if (!main || code === -3) return;
    const r = await dialog.showMessageBox(w, {
      type: 'error',
      buttons: ['Tentar de novo', 'Trocar servidor', 'Sair'],
      title: 'Sem conexão',
      message: 'Não foi possível conectar ao servidor do Roxo.',
      detail: `Endereço: ${u}\nConfira se o computador servidor está ligado e na mesma rede.`,
    });
    if (r.response === 0) w.loadURL(u);
    else if (r.response === 1) {
      fs.rmSync(cliFile, { force: true });
      restart();
    } else app.quit();
  });
  updates();
}
process.on('uncaughtException', (e) => {
  dialog.showErrorBox('Erro no Roxo', String((e && e.stack) || e));
  app.quit();
});
app
  .whenReady()
  .then(() => (fs.existsSync(cliFile) ? client() : fs.existsSync(envFile) ? server() : setup()));
app.on('window-all-closed', () => app.quit());

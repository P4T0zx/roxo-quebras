// Regras de senha forte e bloqueio progressivo de login
const COMUNS = [
  '12345678',
  '123456789',
  '1234567890',
  'password',
  'senha123',
  'senha1234',
  'qwerty123',
  'admin123',
  'admin1234',
  'roxo1234',
  'abcd1234',
];
function pwErr(p, user) {
  p = String(p || '');
  if (p.length < 8) return 'A senha precisa ter no mínimo 8 caracteres.';
  if (p.length > 72) return 'A senha pode ter no máximo 72 caracteres.';
  if (!/\p{Lu}/u.test(p)) return 'A senha precisa ter pelo menos 1 letra maiúscula.';
  if (!/\p{Ll}/u.test(p)) return 'A senha precisa ter pelo menos 1 letra minúscula.';
  if (!/\d/.test(p)) return 'A senha precisa ter pelo menos 1 número.';
  if (!/[^\p{L}\p{N}]/u.test(p))
    return 'A senha precisa ter pelo menos 1 caractere especial (ex.: @ # $ % !).';
  user = String(user || '');
  if (user.length >= 3 && p.toLowerCase().includes(user.toLowerCase()))
    return 'A senha não pode conter o nome de usuário.';
  const n = p.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (COMUNS.includes(n)) return 'Esta senha é muito comum. Escolha outra.';
  return null;
}
const MAXF = 5,
  FAIL = new Map();
const wait = (k) => {
  const e = FAIL.get(k);
  return e && e.until > Date.now() ? Math.ceil((e.until - Date.now()) / 1000) : 0;
};
function fail(k, max) {
  const e = FAIL.get(k) || { n: 0, lv: 0, until: 0 };
  e.n++;
  e.last = Date.now();
  if (e.n >= max) {
    e.lv++;
    e.until = Date.now() + Math.min(30 * 2 ** (e.lv - 1), 3600) * 1000;
    e.n = max - 1;
  } // 30s, 1m, 2m, 4m... (máx. 1h)
  FAIL.set(k, e);
  return e;
}
const clear = (k) => FAIL.delete(k);
const fmt = (s) => (s < 60 ? `${s} segundo${s == 1 ? '' : 's'}` : `${Math.ceil(s / 60)} min`);
setInterval(() => {
  const t = Date.now();
  for (const [k, e] of FAIL) if (e.until < t && t - e.last > 3600e3) FAIL.delete(k);
}, 60e3).unref();
module.exports = { pwErr, wait, fail, clear, fmt, MAXF };

const path=require('path');require('dotenv').config({path:process.env.ENV_FILE});
const fs=require('fs'),express=require('express'),mysql=require('mysql2/promise'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken');
const app=express();app.use(express.json());app.use(express.static(path.join(__dirname,'public')));
const _p=+(process.env.APP_PORT||process.env.PORT);
const PORT=(_p&&_p!==3306&&_p!==+(process.env.DB_PORT||3306))?_p:3000;global.appPort=PORT;
const SECRET=process.env.JWT_SECRET||'dev-secret';let db;
const E=(r,c,m)=>r.status(c).json({error:m});
const auth=perm=>async(req,res,next)=>{try{
  const t=jwt.verify((req.headers.authorization||'').slice(7),SECRET);
  const[[u]]=await db.query('SELECT * FROM users WHERE id=?',[t.id]);if(!u)throw 0;
  if(perm==='admin'&&!u.is_admin)return E(res,403,'Somente o administrador');
  if(perm&&perm!=='admin'&&!u.is_admin&&!u[perm])return E(res,403,'Sem permissão para esta ação');
  req.u=u;next()}catch{E(res,401,'Faça login')}};
const pub=u=>({id:u.id,username:u.username,is_admin:!!u.is_admin,can_create:!!u.can_create,can_edit:!!u.can_edit,can_delete:!!u.can_delete});

app.post('/api/login',async(req,res)=>{const{username,password}=req.body;
  const[[u]]=await db.query('SELECT * FROM users WHERE username=?',[username||'']);
  if(!u||!await bcrypt.compare(password||'',u.pass_hash))return E(res,401,'Usuário ou senha inválidos');
  res.json({token:jwt.sign({id:u.id},SECRET,{expiresIn:'12h'}),user:pub(u)})});
app.get('/api/me',auth(),(req,res)=>res.json(pub(req.u)));

// Usuários (somente admin) — o admin fixo não pode ser criado/alterado por aqui
app.get('/api/users',auth('admin'),async(_,res)=>res.json((await db.query('SELECT * FROM users WHERE is_admin=0'))[0].map(pub)));
app.post('/api/users',auth('admin'),async(req,res)=>{const{username,password,can_create,can_edit,can_delete}=req.body;
  if(!username||!password||password.length<4)return E(res,400,'Informe usuário e senha (mín. 4 caracteres)');
  try{await db.query('INSERT INTO users(username,pass_hash,can_create,can_edit,can_delete) VALUES(?,?,?,?,?)',
    [username.trim(),await bcrypt.hash(password,10),+!!can_create,+!!can_edit,+!!can_delete]);res.json({ok:1})}
  catch{E(res,400,'Este usuário já existe')}});
app.put('/api/users/:id',auth('admin'),async(req,res)=>{const b=req.body;
  await db.query('UPDATE users SET can_create=?,can_edit=?,can_delete=? WHERE id=? AND is_admin=0',[+!!b.can_create,+!!b.can_edit,+!!b.can_delete,req.params.id]);
  if(b.password)await db.query('UPDATE users SET pass_hash=? WHERE id=? AND is_admin=0',[await bcrypt.hash(b.password,10),req.params.id]);res.json({ok:1})});
app.delete('/api/users/:id',auth('admin'),async(req,res)=>{await db.query('DELETE FROM users WHERE id=? AND is_admin=0',[req.params.id]);res.json({ok:1})});

// Produtos
app.get('/api/products',auth(),async(_,res)=>res.json((await db.query('SELECT * FROM products ORDER BY name'))[0]));
app.post('/api/products',auth('admin'),async(req,res)=>{const{name,price_kg,setor}=req.body;
  try{await db.query('INSERT INTO products(name,price_kg,setor) VALUES(?,?,?)',[name.trim(),+price_kg||0,(setor||'Hortifrúti').slice(0,40)]);res.json({ok:1})}catch{E(res,400,'Produto inválido ou já existe')}});
app.delete('/api/products/:id',auth('admin'),async(req,res)=>{
  try{await db.query('DELETE FROM products WHERE id=?',[req.params.id]);res.json({ok:1})}catch{E(res,400,'Produto em uso por quebras')}});

// Quebras
app.get('/api/losses',auth(),async(req,res)=>{const{year,month}=req.query;
  res.json((await db.query(`SELECT l.*,p.name produto,p.setor FROM losses l JOIN products p ON p.id=l.product_id
    WHERE YEAR(created_at)=? AND MONTH(created_at)=? ORDER BY created_at`,[year,month]))[0])});
async function body(req){const b=req.body;const[[p]]=await db.query('SELECT * FROM products WHERE id=?',[b.product_id]);
  if(!p||!(+b.kg>0))throw 0;
  const at=req.u.is_admin&&b.created_at?new Date(b.created_at):new Date();
  return[p.id,+b.kg,+(b.kg*p.price_kg).toFixed(2),+b.codigo||p.id,['Pendente','Aprovado','Recusado'].includes(b.status)?b.status:'Aprovado',at]}
app.post('/api/losses',auth('can_create'),async(req,res)=>{try{const v=await body(req);
  await db.query('INSERT INTO losses(product_id,kg,valor,codigo,status,created_at,created_by) VALUES(?,?,?,?,?,?,?)',[...v,req.u.username]);res.json({ok:1})}
  catch{E(res,400,'Dados inválidos')}});
app.put('/api/losses/:id',auth('can_edit'),async(req,res)=>{try{const v=await body(req);
  await db.query('UPDATE losses SET product_id=?,kg=?,valor=?,codigo=?,status=?,created_at=? WHERE id=?',[...v,req.params.id]);res.json({ok:1})}
  catch{E(res,400,'Dados inválidos')}});
app.delete('/api/losses/:id',auth('can_delete'),async(req,res)=>{await db.query('DELETE FROM losses WHERE id=?',[req.params.id]);res.json({ok:1})});

// Analytics: total por mês do ano (quebras recusadas não contam)
app.get('/api/analytics',auth(),async(req,res)=>{
  if(req.query.month){const y=+req.query.year,m=+req.query.month;
    const[r]=await db.query(`SELECT DAY(created_at) d,SUM(valor) total,COUNT(*) n FROM losses WHERE YEAR(created_at)=? AND MONTH(created_at)=? AND status<>'Recusado' GROUP BY d`,[y,m]);
    return res.json(Array.from({length:new Date(y,m,0).getDate()},(_,i)=>{const x=r.find(a=>a.d==i+1);return{total:x?+x.total:0,n:x?x.n:0}}))}
  const[r]=await db.query(`SELECT MONTH(created_at) m,SUM(valor) total,SUM(kg) kg,COUNT(*) n FROM losses
    WHERE YEAR(created_at)=? AND status<>'Recusado' GROUP BY m`,[req.query.year]);
  const months=Array.from({length:12},(_,i)=>{const x=r.find(a=>a.m==i+1);return{total:x?+x.total:0,kg:x?+x.kg:0,n:x?x.n:0}});
  res.json(months)});

(async()=>{
  const c=await mysql.createConnection({host:process.env.DB_HOST,port:+process.env.DB_PORT||3306,user:process.env.DB_USER,password:process.env.DB_PASS,multipleStatements:true});
  await c.query(fs.readFileSync(__dirname+'/schema.sql','utf8').replace(/roxo_quebras/g,process.env.DB_NAME||'roxo_quebras'));await c.end();
  db=await mysql.createPool({host:process.env.DB_HOST,port:+process.env.DB_PORT||3306,user:process.env.DB_USER,password:process.env.DB_PASS,database:process.env.DB_NAME||'roxo_quebras'});
  await db.query("ALTER TABLE products ADD COLUMN setor VARCHAR(40) NOT NULL DEFAULT 'Hortifrúti'").catch(()=>{});
  // Admin fixo: recriado/atualizado a cada início com os dados do .env
  const h=await bcrypt.hash(process.env.ADMIN_PASS||'admin123',10),a=process.env.ADMIN_USER||'admin';
  await db.query(`INSERT INTO users(username,pass_hash,is_admin,can_create,can_edit,can_delete) VALUES(?,?,1,1,1,1)
    ON DUPLICATE KEY UPDATE pass_hash=VALUES(pass_hash),is_admin=1`,[a,h]);
  app.listen(PORT,()=>console.log('Roxo rodando em http://localhost:'+PORT));
})().catch(e=>{console.error('Erro ao iniciar (confira o .env e o MySQL):',e.message);if(process.versions.electron)global.startError=e.message;else process.exit(1)});

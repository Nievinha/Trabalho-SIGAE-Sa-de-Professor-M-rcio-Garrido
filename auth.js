/* ===== Autenticação SIMULADA (só no navegador) =====
   Contas ficam no localStorage; a senha é guardada com sal + PBKDF2 (nunca em texto puro).
   Sem servidor, isto demonstra o fluxo, mas não é segurança real: em produção, isso vai para um back-end. */
const Auth=(()=>{
 const KU='sigae.users',KS='sigae.session',KR='sigae.reset';
 const load=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
 const users=()=>load(KU),save=u=>localStorage.setItem(KU,JSON.stringify(u));
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const salt=()=>hex(crypto.getRandomValues(new Uint8Array(12)));
 const norm=e=>(e||'').trim().toLowerCase();
 async function hash(pw,s){
  if(window.crypto&&crypto.subtle){const enc=new TextEncoder(),k=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
   return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(s),iterations:100000},k,256))}
  let h=5381;for(const c of s+pw)h=(h*33^c.charCodeAt(0))>>>0;return'x'+h} // alternativa se o navegador não oferecer crypto.subtle
 function check(email,pw){
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Informe um e-mail válido');
  if(pw.length<8)throw Error('A senha precisa ter pelo menos 8 caracteres')}
 const start=(email,name)=>{const s={email,name};sessionStorage.setItem(KS,JSON.stringify(s));return s};
 return{
  current(){try{return JSON.parse(sessionStorage.getItem(KS))}catch(e){return null}},
  logout(){sessionStorage.removeItem(KS)},
  async register(name,email,pw){name=name.trim();email=norm(email);
   if(!name)throw Error('Informe seu nome');check(email,pw);
   const u=users();if(u[email])throw Error('Já existe uma conta com este e-mail');
   const s=salt();u[email]={name,salt:s,hash:await hash(pw,s)};save(u);return start(email,name)},
  async login(email,pw){email=norm(email);const a=users()[email];
   if(!a||a.hash!==await hash(pw,a.salt))throw Error('E-mail ou senha incorretos');return start(email,a.name)},
  requestReset(email){email=norm(email);
   if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))throw Error('Informe um e-mail válido');
   if(!users()[email])return null; // resposta igual para e-mail inexistente: não revela quem tem conta
   const code=String(crypto.getRandomValues(new Uint32Array(1))[0]%1e6).padStart(6,'0');
   localStorage.setItem(KR,JSON.stringify({email,code,exp:Date.now()+10*60*1000}));return code},
  async reset(email,code,pw){email=norm(email);check(email,pw);const r=load(KR);
   if(r.email!==email||r.code!==code.trim()||Date.now()>r.exp)throw Error('Código inválido ou expirado');
   const u=users(),s=salt();u[email].salt=s;u[email].hash=await hash(pw,s);save(u);localStorage.removeItem(KR)}}})();

/* ===== Telas de acesso: login | register | forgot | reset ===== */
let am='login',ctx={};
const AF={
 login:{t:'Entrar',d:'Acesse com o e-mail e a senha da sua conta.',s:'Entrar',alt:['Ainda não tem conta?','register','Criar conta'],b:()=>
  `<label>E-mail<input name="email" type="email" autocomplete="username" required></label>
   <label>Senha<input name="pw" type="password" autocomplete="current-password" required></label>
   <a class="lk" href="#" onclick="return authGo('forgot')">Esqueci minha senha</a>`},
 register:{t:'Criar conta',d:'Cadastre-se para usar o sistema.',s:'Criar conta',alt:['Já tem conta?','login','Entrar'],b:()=>
  `<label>Nome<input name="name" autocomplete="name" required></label>
   <label>E-mail<input name="email" type="email" autocomplete="username" required></label>
   <label>Senha (mínimo de 8 caracteres)<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label>
   <label>Confirmar senha<input name="pw2" type="password" autocomplete="new-password" required></label>`},
 forgot:{t:'Redefinir senha',d:'Informe o e-mail da conta para receber um código.',s:'Enviar código',alt:['Lembrou a senha?','login','Voltar ao login'],b:()=>
  `<label>E-mail<input name="email" type="email" autocomplete="username" required></label>`},
 reset:{t:'Criar nova senha',d:'Digite o código recebido e escolha a nova senha.',s:'Salvar nova senha',alt:['','login','Voltar ao login'],b:()=>
  `${ctx.code?`<div class="mail">E-mail simulado para ${esc(ctx.email)}<br>Código: <strong>${ctx.code}</strong><br><small>Vale por 10 minutos. Esta simulação não envia e-mails; em um sistema real o código chegaria na caixa de entrada.</small></div>`
   :`<p class="mut">Se o e-mail estiver cadastrado, o código foi enviado.</p>`}
   <label>Código<input name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></label>
   <label>Nova senha (mínimo de 8 caracteres)<input name="pw" type="password" autocomplete="new-password" minlength="8" required></label>
   <label>Confirmar nova senha<input name="pw2" type="password" autocomplete="new-password" required></label>`}};
function renderAuth(){const f=AF[am];
 document.getElementById('ab').innerHTML=`<h2>${f.t}</h2><p class="mut">${f.d}</p>
  <form onsubmit="authSubmit(event)">${f.b()}<p class="amsg" id="amsg" role="alert"></p><button class="p">${f.s}</button></form>
  <p class="alt">${f.alt[0]} <a class="lk" href="#" onclick="return authGo('${f.alt[1]}')">${f.alt[2]}</a></p>`;
 const i=document.querySelector('#ab input');if(i)i.focus()}
const authGo=m=>{am=m;renderAuth();return false};
function showAuth(){am='login';document.getElementById('app').hidden=true;document.getElementById('auth').hidden=false;renderAuth()}
async function authSubmit(e){e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),b=e.target.querySelector('button');b.disabled=true;
 try{
  if(am==='login'){await Auth.login(f.email,f.pw);startApp()}
  else if(am==='register'){if(f.pw!==f.pw2)throw Error('As senhas não conferem');await Auth.register(f.name,f.email,f.pw);startApp()}
  else if(am==='forgot'){ctx={email:f.email,code:Auth.requestReset(f.email)};am='reset';renderAuth()}
  else{if(f.pw!==f.pw2)throw Error('As senhas não conferem');await Auth.reset(ctx.email,f.code,f.pw);ctx={};am='login';renderAuth();toast('Senha redefinida. Entre com a nova senha.')}
 }catch(err){document.getElementById('amsg').textContent=err.message;b.disabled=false}}

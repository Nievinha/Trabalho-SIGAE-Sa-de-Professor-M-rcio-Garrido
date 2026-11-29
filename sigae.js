/* ===== Árvore Rubro-Negra (CLRS, com sentinela NIL) — chaves são arrays comparados lexicograficamente ===== */
const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
class RBT{
 constructor(){this.NIL={c:0,l:null,r:null,p:null};this.root=this.NIL;this.n=0}
 rotL(x){const N=this.NIL,y=x.r;x.r=y.l;if(y.l!==N)y.l.p=x;y.p=x.p;if(x.p===N)this.root=y;else if(x===x.p.l)x.p.l=y;else x.p.r=y;y.l=x;x.p=y}
 rotR(x){const N=this.NIL,y=x.l;x.l=y.r;if(y.r!==N)y.r.p=x;y.p=x.p;if(x.p===N)this.root=y;else if(x===x.p.r)x.p.r=y;else x.p.l=y;y.r=x;x.p=y}
 insert(k,v){const N=this.NIL;let y=N,x=this.root;
  while(x!==N){y=x;const c=cmp(k,x.k);if(c===0)throw Error('Chave duplicada');x=c<0?x.l:x.r}
  const z={k,v,c:1,l:N,r:N,p:y};
  if(y===N)this.root=z;else if(cmp(k,y.k)<0)y.l=z;else y.r=z;
  this.insFix(z);this.n++}
 insFix(z){while(z.p.c===1){const g=z.p.p;
   if(z.p===g.l){const u=g.r;
    if(u.c===1){z.p.c=0;u.c=0;g.c=1;z=g}
    else{if(z===z.p.r){z=z.p;this.rotL(z)}z.p.c=0;z.p.p.c=1;this.rotR(z.p.p)}}
   else{const u=g.l;
    if(u.c===1){z.p.c=0;u.c=0;g.c=1;z=g}
    else{if(z===z.p.l){z=z.p;this.rotR(z)}z.p.c=0;z.p.p.c=1;this.rotL(z.p.p)}}}
  this.root.c=0}
 tr(u,v){if(u.p===this.NIL)this.root=v;else if(u===u.p.l)u.p.l=v;else u.p.r=v;v.p=u.p}
 node(k){let x=this.root;while(x!==this.NIL){const c=cmp(k,x.k);if(c===0)return x;x=c<0?x.l:x.r}return null}
 find(k){const z=this.node(k);return z?z.v:null}
 minNode(x){while(x.l!==this.NIL)x=x.l;return x}
 min(){return this.root===this.NIL?null:this.minNode(this.root).v}
 remove(k){const N=this.NIL,z=this.node(k);if(!z)return false;
  let y=z,yc=y.c,x;
  if(z.l===N){x=z.r;this.tr(z,z.r)}
  else if(z.r===N){x=z.l;this.tr(z,z.l)}
  else{y=this.minNode(z.r);yc=y.c;x=y.r;
   if(y.p===z)x.p=y;else{this.tr(y,y.r);y.r=z.r;y.r.p=y}
   this.tr(z,y);y.l=z.l;y.l.p=y;y.c=z.c}
  if(yc===0)this.delFix(x);this.n--;return true}
 delFix(x){while(x!==this.root&&x.c===0){
   if(x===x.p.l){let w=x.p.r;
    if(w.c===1){w.c=0;x.p.c=1;this.rotL(x.p);w=x.p.r}
    if(w.l.c===0&&w.r.c===0){w.c=1;x=x.p}
    else{if(w.r.c===0){w.l.c=0;w.c=1;this.rotR(w);w=x.p.r}
     w.c=x.p.c;x.p.c=0;w.r.c=0;this.rotL(x.p);x=this.root}}
   else{let w=x.p.l;
    if(w.c===1){w.c=0;x.p.c=1;this.rotR(x.p);w=x.p.l}
    if(w.r.c===0&&w.l.c===0){w.c=1;x=x.p}
    else{if(w.l.c===0){w.r.c=0;w.c=1;this.rotL(w);w=x.p.l}
     w.c=x.p.c;x.p.c=0;w.l.c=0;this.rotR(x.p);x=this.root}}}
  x.c=0}
 each(f){const s=[],N=this.NIL;let x=this.root;while(s.length||x!==N){while(x!==N){s.push(x);x=x.l}x=s.pop();f(x.v,x.k);x=x.r}}
 list(){const a=[];this.each(v=>a.push(v));return a}
 height(){const N=this.NIL,h=x=>x===N?0:1+Math.max(h(x.l),h(x.r));return h(this.root)}
 validate(){const N=this.NIL;let ok=this.root.c===0;
  const r=(x,lo,hi)=>{if(x===N)return 1;
   if(x.c===1&&(x.l.c===1||x.r.c===1))ok=false;
   if(lo&&cmp(x.k,lo.k)<=0)ok=false;if(hi&&cmp(x.k,hi.k)>=0)ok=false;
   const a=r(x.l,lo,x),b=r(x.r,x,hi);if(a!==b)ok=false;return a+(x.c===0?1:0)};
  r(this.root,null,null);return ok}
}
/* ===== AVL (mesma interface da RBT) ===== */
class AVL{
 constructor(){this.root=null;this.n=0}
 h(x){return x?x.h:0}
 up(x){x.h=1+Math.max(this.h(x.l),this.h(x.r))}
 rotR(y){const x=y.l;y.l=x.r;x.r=y;this.up(y);this.up(x);return x}
 rotL(x){const y=x.r;x.r=y.l;y.l=x;this.up(x);this.up(y);return y}
 bal(x){this.up(x);const b=this.h(x.l)-this.h(x.r);
  if(b>1){if(this.h(x.l.l)<this.h(x.l.r))x.l=this.rotL(x.l);return this.rotR(x)}
  if(b<-1){if(this.h(x.r.r)<this.h(x.r.l))x.r=this.rotR(x.r);return this.rotL(x)}
  return x}
 ins(x,k,v){if(!x){this.n++;return{k,v,h:1,l:null,r:null}}
  const c=cmp(k,x.k);if(c===0)throw Error('Chave duplicada');
  if(c<0)x.l=this.ins(x.l,k,v);else x.r=this.ins(x.r,k,v);return this.bal(x)}
 insert(k,v){this.root=this.ins(this.root,k,v)}
 del(x,k){if(!x)return null;const c=cmp(k,x.k);
  if(c<0)x.l=this.del(x.l,k);else if(c>0)x.r=this.del(x.r,k);
  else{if(!x.l)return x.r;if(!x.r)return x.l;
   let m=x.r;while(m.l)m=m.l;x.k=m.k;x.v=m.v;x.r=this.del(x.r,m.k)}
  return this.bal(x)}
 remove(k){if(!this.node(k))return false;this.root=this.del(this.root,k);this.n--;return true}
 node(k){let x=this.root;while(x){const c=cmp(k,x.k);if(c===0)return x;x=c<0?x.l:x.r}return null}
 find(k){const z=this.node(k);return z?z.v:null}
 min(){let x=this.root;if(!x)return null;while(x.l)x=x.l;return x.v}
 each(f){const s=[];let x=this.root;while(s.length||x){while(x){s.push(x);x=x.l}x=s.pop();f(x.v,x.k);x=x.r}}
 list(){const a=[];this.each(v=>a.push(v));return a}
 height(){return this.h(this.root)}
 validate(){let ok=true;
  const r=(x,lo,hi)=>{if(!x)return 0;
   if(lo&&cmp(x.k,lo.k)<=0)ok=false;if(hi&&cmp(x.k,hi.k)>=0)ok=false;
   const a=r(x.l,lo,x),b=r(x.r,x,hi);
   if(Math.abs(a-b)>1||x.h!==1+Math.max(a,b))ok=false;return 1+Math.max(a,b)};
  r(this.root,null,null);return ok}
}
/* ===== Tabela Hash com encadeamento e redimensionamento (chave = k[0], inteiro) ===== */
class Hash{
 constructor(){this.b=Array.from({length:8},()=>[]);this.n=0}
 hf(k,m){return(Math.imul(k[0],2654435761)>>>0)%m}
 node(k){for(const e of this.b[this.hf(k,this.b.length)])if(e.k[0]===k[0])return e;return null}
 find(k){const z=this.node(k);return z?z.v:null}
 insert(k,v){if(this.node(k))throw Error('Chave duplicada');
  if(this.n+1>this.b.length*0.75)this.grow();
  this.b[this.hf(k,this.b.length)].push({k,v});this.n++}
 grow(){const old=this.b;this.b=Array.from({length:old.length*2},()=>[]);
  for(const bk of old)for(const e of bk)this.b[this.hf(e.k,this.b.length)].push(e)}
 remove(k){const bk=this.b[this.hf(k,this.b.length)],i=bk.findIndex(e=>e.k[0]===k[0]);
  if(i<0)return false;bk.splice(i,1);this.n--;return true}
 each(f){for(const bk of this.b)for(const e of bk)f(e.v,e.k)}
 list(){const a=[];this.each((v,k)=>a.push([k[0],v]));a.sort((x,y)=>x[0]-y[0]);return a.map(x=>x[1])}
 height(){let m=0;for(const x of this.b)if(x.length>m)m=x.length;return m}
 validate(){let c=0,ok=true;this.b.forEach((bk,i)=>bk.forEach(e=>{c++;if(this.hf(e.k,this.b.length)!==i)ok=false}));return ok&&c===this.n}
}
/* ===== Tabela Hash de textos (própria): índice de nomes ativos, no lugar do Map nativo =====
 Mesma ideia da Hash acima (encadeamento + redimensionamento), mas a chave é um texto e o hash é o djb2. */
class StrHash{
 constructor(){this.b=Array.from({length:8},()=>[]);this.n=0}
 hf(s,m){let h=5381;for(let i=0;i<s.length;i++)h=(Math.imul(h,33)^s.charCodeAt(i))>>>0;return h%m}
 get(s){for(const e of this.b[this.hf(s,this.b.length)])if(e.k===s)return e.v;return undefined}
 has(s){return this.get(s)!==undefined}
 set(s,v){const bk=this.b[this.hf(s,this.b.length)];for(const e of bk)if(e.k===s){e.v=v;return}
  if(this.n+1>this.b.length*0.75){this.grow();return this.set(s,v)}
  bk.push({k:s,v});this.n++}
 grow(){const old=this.b;this.b=Array.from({length:old.length*2},()=>[]);
  for(const bk of old)for(const e of bk)this.b[this.hf(e.k,this.b.length)].push(e)}
 delete(s){const bk=this.b[this.hf(s,this.b.length)],i=bk.findIndex(e=>e.k===s);
  if(i<0)return false;bk.splice(i,1);this.n--;return true}
 height(){let m=0;for(const x of this.b)if(x.length>m)m=x.length;return m}
 validate(){let c=0,ok=true;this.b.forEach((bk,i)=>bk.forEach(e=>{c++;if(this.hf(e.k,this.b.length)!==i)ok=false}));return ok&&c===this.n}
}
/* ===== Heap binário indexado: cada elemento guarda sua posição em v.hi (remoção arbitrária em O(log n)) ===== */
class Heap{
 constructor(kf){this.a=[];this.kf=kf}
 get n(){return this.a.length}
 lt(x,y){return cmp(this.kf(x),this.kf(y))<0}
 sw(i,j){const a=this.a;[a[i],a[j]]=[a[j],a[i]];a[i].hi=i;a[j].hi=j}
 up(i){while(i>0){const p=(i-1)>>1;if(!this.lt(this.a[i],this.a[p]))break;this.sw(i,p);i=p}}
 down(i){const n=this.a.length;for(;;){let m=i,l=2*i+1,r=l+1;
  if(l<n&&this.lt(this.a[l],this.a[m]))m=l;if(r<n&&this.lt(this.a[r],this.a[m]))m=r;
  if(m===i)break;this.sw(i,m);i=m}}
 has(v){return v.hi!=null&&this.a[v.hi]===v}
 insert(v){v.hi=this.a.length;this.a.push(v);this.up(v.hi)}
 remove(v){if(!this.has(v))return false;const i=v.hi,last=this.a.pop();v.hi=null;
  if(i<this.a.length){this.a[i]=last;last.hi=i;this.up(i);this.down(last.hi)}return true}
 min(){return this.a[0]||null}
 each(f){this.a.forEach(v=>f(v,this.kf(v)))}
 list(lim=Infinity){const a=this.a.slice(),out=[]; // extrai o mínimo repetidas vezes de uma cópia (código próprio, sem sort); lim = só os primeiros
  while(a.length&&out.length<lim){out.push(a[0]);const last=a.pop();
   if(a.length){a[0]=last;let i=0;for(;;){let m=i,l=2*i+1,r=l+1;if(l<a.length&&this.lt(a[l],a[m]))m=l;if(r<a.length&&this.lt(a[r],a[m]))m=r;if(m===i)break;[a[i],a[m]]=[a[m],a[i]];i=m}}}
  return out}
 height(){return this.a.length?Math.floor(Math.log2(this.a.length))+1:0}
 validate(){let ok=true;this.a.forEach((v,i)=>{if(v.hi!==i)ok=false;if(i>0&&this.lt(v,this.a[(i-1)>>1]))ok=false});return ok}
}
/* ===== Sistema: Hash (byId), AVL (byArr), Heap (queue), RBT (docs, avail) =====
 byId   [id]                         -> paciente (Hash: busca O(1) médio)
 byArr  [chegada,id]                 -> paciente (percurso cronológico em-ordem)
 queue  [risco,chegada,id]           -> só Aguardando; mínimo = próximo a chamar
 docs   [id]                         -> médico
 avail  [concluídas,últimaAtrib,id]  -> só médicos Disponíveis; mínimo = elegível menos carregado */
class Sigae{
 constructor(clock=()=>Date.now()){this.clock=clock;this.pid=1;this.did=1;this.seq=0;this.names=new StrHash();
  this.byId=new Hash();this.byArr=new AVL();this.queue=new Heap(p=>this.qk(p));this.docs=new RBT();this.avail=new RBT()}
 qk(p){return[p.risk,p.arrival,p.id]} nk(n){return n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()} dk(d){return[d.done,d.last,d.id]}
 rel(p){const k=this.nk(p.name);if(this.names.get(k)===p.id)this.names.delete(k)} // libera o nome quando o atendimento termina
 addPatient(name,risk,arrival){name=(name||'').trim().replace(/\s+/g,' ');risk=Number(risk);
  if(!name)throw Error('Nome é obrigatório');
  const nk=this.nk(name);if(this.names.has(nk))throw Object.assign(Error('Já existe um paciente aguardando ou em atendimento com o nome "'+name+'" (atendimento #'+this.names.get(nk)+')'),{dup:true});
  if(!Number.isInteger(risk)||risk<1||risk>5)throw Error('Risco deve ser de 1 a 5');
  arrival=arrival||this.clock();if(isNaN(arrival))throw Error('Horário inválido');
  const p={id:this.pid++,name,risk,arrival,status:'Aguardando',doc:null,start:null,end:null};
  this.byId.insert([p.id],p);this.byArr.insert([p.arrival,p.id],p);this.queue.insert(p);this.names.set(nk,p.id);return p}
 P(id){const p=this.byId.find([Number(id)]);if(!p)throw Error('Paciente '+id+' não encontrado');return p}
 D(id){const d=this.docs.find([Number(id)]);if(!d)throw Error('Médico '+id+' não encontrado');return d}
 reclassify(id,risk){const p=this.P(id);risk=Number(risk);
  if(!Number.isInteger(risk)||risk<1||risk>5)throw Error('Risco deve ser de 1 a 5');
  if(p.status!=='Aguardando')throw Error('Só é possível reclassificar quem está aguardando');
  this.queue.remove(p);p.risk=risk;this.queue.insert(p);return p}
 addDoctor(name,reg){name=(name||'').trim();reg=(reg||'').trim();
  if(!name||!reg)throw Error('Nome e registro são obrigatórios');
  const d={id:this.did++,name,reg,status:'Disponível',done:0,last:0,prevLast:0,cur:null,lastEnd:null};
  this.docs.insert([d.id],d);this.avail.insert(this.dk(d),d);return d}
 setDoctor(id,st){const d=this.D(id);
  if(d.status==='Em atendimento')throw Error('Médico em atendimento não pode mudar de situação');
  if(!['Disponível','Indisponível'].includes(st))throw Error('Situação inválida');
  if(d.status===st)return d;
  if(st==='Indisponível')this.avail.remove(this.dk(d));
  d.status=st;if(st==='Disponível')this.avail.insert(this.dk(d),d);return d}
 callNext(){const p=this.queue.min();if(!p)throw Error('Fila vazia');
  const d=this.avail.min();if(!d)throw Error('Sem médico disponível — paciente permanece na fila');
  this.queue.remove(p);this.avail.remove(this.dk(d));
  p.status='Em atendimento';p.doc=d.id;p.start=this.clock();
  d.status='Em atendimento';d.cur=p.id;d.prevLast=d.last;d.last=++this.seq;return{p,d}}
 free(p,d){d.status='Disponível';d.cur=null;this.avail.insert(this.dk(d),d)}
 finish(id){const p=this.P(id);if(p.status!=='Em atendimento')throw Error('Paciente não está em atendimento');
  const d=this.D(p.doc);p.status='Concluído';p.end=this.clock();this.rel(p);d.done++;d.lastEnd=p.end;this.free(p,d);return p}
 cancel(id){const p=this.P(id);
  if(p.status==='Aguardando'){this.queue.remove(p);p.status='Cancelado';this.rel(p);return p}
  if(p.status==='Em atendimento'){const d=this.D(p.doc);p.status='Cancelado';p.end=this.clock();this.rel(p);this.free(p,d);return p}
  throw Error('Atendimento já encerrado')}
 undoCall(id){const p=this.P(id);if(p.status!=='Em atendimento')throw Error('Paciente não está em atendimento');
  const d=this.D(p.doc);d.last=d.prevLast;this.free(p,d);
  p.status='Aguardando';p.doc=null;p.start=null;this.queue.insert(p);return p}
 stats(){const s={Aguardando:0,'Em atendimento':0,'Concluído':0,Cancelado:0,total:0,dd:0,dx:0,di:0};
  this.byId.each(p=>{s[p.status]++;s.total++});
  this.docs.each(d=>{if(d.status==='Disponível')s.dd++;else if(d.status==='Em atendimento')s.dx++;else s.di++});return s}
 check(){const s=this.stats();let ok=this.byId.n===this.byArr.n&&this.queue.n===s.Aguardando&&this.avail.n===s.dd;
  this.byId.each(p=>{if((p.status==='Aguardando')!==this.queue.has(p))ok=false;
   if(!this.byArr.node([p.arrival,p.id]))ok=false});
  this.docs.each(d=>{const inA=!!this.avail.node(this.dk(d));if(inA!==(d.status==='Disponível'))ok=false});
  return ok&&[this.byId,this.byArr,this.queue,this.docs,this.avail,this.names].every(t=>t.validate())}
}
/* ===== Testes ===== */
function runTests(){const out=[],ok=(n,c,x='')=>out.push([n,!!c,x]);const T0=1e12;
 // 1 ordem de chamada (fora de ordem cronológica, prioridades repetidas, empate total -> ID)
 let s=new Sigae();s.addDoctor('Dr. A','CRM-FIC-1');
 [['P1',3,500],['P2',1,900],['P3',3,100],['P4',1,200],['P5',5,0],['P6',3,100]].forEach(([n,r,a])=>s.addPatient(n,r,T0+a));
 const lst=s.queue.list().map(p=>p.id).join();let ord=[];for(let i=0;i<6;i++){const{p}=s.callNext();ord.push(p.id);s.finish(p.id)}
 ok('Ordem efetiva de chamada (risco > chegada > ID)',ord.join()==='4,2,3,6,1,5','obtido: '+ord);
 ok('Lista da fila (extraída do heap, sem sort) igual à ordem de chamada',lst===ord.join(),'lista: '+lst);
 // 2 desempates de médicos
 s=new Sigae();['A','B','C'].forEach((n,i)=>s.addDoctor('Dr. '+n,'CRM-'+i));for(let i=0;i<4;i++)s.addPatient('X'+i,2,T0+i);
 const c=[s.callNext(),s.callNext(),s.callNext()];
 ok('Mesma carga e nunca atribuídos: menor ID primeiro',c.map(x=>x.d.id).join()==='1,2,3');
 [2,3,1].forEach(pid=>s.finish(c.find(x=>x.p.id===pid).p.id));
 ok('Mesma carga: médico há mais tempo sem paciente',s.callNext().d.id===1,'esperado médico 1');
 s.addDoctor('Dr. D','CRM-9');s.addPatient('Y',1,T0);
 s.finish(4);
 ok('Menos consultas concluídas vence (médico novo, 0 concluídas)',s.callNext().d.id===4);
 // 3 distribuição de carga com indisponível
 s=new Sigae();for(let i=0;i<3;i++)s.addDoctor('M'+i,'R'+i);s.setDoctor(3,'Indisponível');
 for(let i=0;i<10;i++)s.addPatient('Z'+i,1+i%5,T0+i);
 for(let i=0;i<5;i++){const a=s.callNext(),b=s.callNext();s.finish(a.p.id);s.finish(b.p.id)}
 ok('Indisponível nunca recebe; carga equilibrada (diferença ≤ 1)',s.D(3).done===0&&Math.abs(s.D(1).done-s.D(2).done)<=1,`M1=${s.D(1).done} M2=${s.D(2).done}`);
 // 4 sem médico: paciente continua na fila; ocupado não recebe 2º
 s=new Sigae();s.addDoctor('Solo','R');s.addPatient('A',1,T0);s.addPatient('B',1,T0+1);s.callNext();
 let err=null;try{s.callNext()}catch(e){err=e}
 ok('Sem médico livre: erro e paciente permanece na fila',err&&s.queue.n===1&&s.P(2).status==='Aguardando');
 // 5 cancelamento não conta; desfazer chamada restaura
 s.cancel(1);ok('Cancelar em atendimento não incrementa contador e libera médico',s.D(1).done===0&&s.D(1).status==='Disponível');
 const k=s.callNext();s.undoCall(k.p.id);
 ok('Desfazer chamada: paciente volta à fila, médico livre, contador intacto',s.queue.n===1&&s.D(1).done===0&&s.D(1).last===1&&s.check());
 // 6 consistência após muitas atualizações
 s=new Sigae();for(let i=0;i<3;i++)s.addDoctor('M'+i,'R'+i);
 for(let i=0;i<300;i++)s.addPatient('P'+i,1+(i*7)%5,T0+((i*37)%300));
 for(let i=1;i<=300;i++){if(i%3===0)s.reclassify(i,1+(i%5));if(i%7===0)s.cancel(i)}
 for(let i=0;i<40;i++){try{const x=s.callNext();if(i%4===0)s.cancel(x.p.id);else if(i%5===0)s.undoCall(x.p.id);else s.finish(x.p.id)}catch(e){}}
 let dup=new Set(),dp=false;s.byId.each(p=>{if(dup.has(p.id))dp=true;dup.add(p.id)});
 ok('Busca/cancelamento/reclassificação após 300+ atualizações: sem duplicados e invariantes OK',!dp&&s.check(),`total=${s.byId.n}, fila=${s.queue.n}`);
 // 7 caso adverso: chaves em ordem crescente + remoções
 const t=new RBT(),N=50000;for(let i=0;i<N;i++)t.insert([i],i);
 const h=t.height(),lim=2*Math.log2(N+1);
 ok(`Adverso: ${N} inserções ordenadas, altura ${h} ≤ 2·log2(n+1) = ${lim.toFixed(1)}`,h<=lim&&t.validate());
 for(let i=0;i<N;i+=2)t.remove([i]);
 ok('Adverso: remoção de metade das chaves mantém propriedades rubro-negras',t.n===N/2&&t.validate()&&t.height()<=2*Math.log2(N/2+1));
 // 8 AVL adverso
 const av=new AVL();for(let i=0;i<N;i++)av.insert([i],i);
 ok(`AVL: ${N} inserções ordenadas, altura ${av.height()} ≤ 1,45·log2(n+2)`,av.height()<=1.45*Math.log2(N+2)&&av.validate());
 for(let i=0;i<N;i+=2)av.remove([i]);
 ok('AVL: remoção de metade das chaves mantém o balanceamento',av.n===N/2&&av.validate());
 // 9 Hash: muitas chaves, redimensionamento e remoções
 const hs=new Hash();for(let i=0;i<N;i++)hs.insert([i],i);
 let fo=true;for(let i=0;i<N;i++)if(hs.find([i])!==i)fo=false;
 const mc=hs.height();for(let i=0;i<N;i+=2)hs.remove([i]);
 ok(`Hash: ${N} chaves, maior cadeia ${mc}, buscas corretas`,fo&&hs.n===N/2&&hs.validate());
 // 10 Heap indexado: ordem de saída e remoção arbitrária
 const hp=new Heap(o=>[o.k,o.id]),objs=[];
 for(let i=0;i<N;i++){const o={k:N-i,id:i};objs.push(o);hp.insert(o)}
 for(let i=0;i<N;i+=2)hp.remove(objs[i]);
 let prev=-1,good=hp.validate();
 while(hp.n){const m=hp.min();if(m.k<prev)good=false;prev=m.k;hp.remove(m)}
 ok('Heap indexado: entradas em ordem decrescente, remoções arbitrárias, saída sempre crescente',good);
 // 11 Hash: colisões forçadas (chaves múltiplas de 2^20 caem todas no mesmo balde)
 const hc=new Hash(),M=2000;for(let i=0;i<M;i++)hc.insert([i*1048576],i);
 let fc=true;for(let i=0;i<M;i++)if(hc.find([i*1048576])!==i)fc=false;
 const cadeia=hc.height();for(let i=0;i<M;i+=2)hc.remove([i*1048576]);
 ok(`Hash: ${M} chaves forçadas a colidir, maior cadeia ${cadeia}, buscas e remoções corretas (pior caso O(n))`,cadeia>=M/2&&fc&&hc.n===M/2&&hc.validate());
 // 12 índice de nomes (tabela própria): nome repetido bloqueado e liberado ao concluir/cancelar
 s=new Sigae();s.addDoctor('Dr. A','CRM-FIC-1');s.addPatient('José da Silva',3,T0);
 let dupErr=null;try{s.addPatient('  jose   DA silva ',2,T0+1)}catch(e){dupErr=e}
 ok('Nome repetido (sem acento/maiúsculas/espaços extras) é bloqueado enquanto o atendimento está ativo',dupErr&&dupErr.dup===true);
 s.callNext();s.finish(1);
 ok('Nome é liberado depois de concluir; índice de nomes continua válido',!!s.addPatient('José da Silva',3,T0+2)&&s.check());
 const sh=new StrHash();for(let i=0;i<20000;i++)sh.set('nome'+i,i);
 let fs=true;for(let i=0;i<20000;i++)if(sh.get('nome'+i)!==i)fs=false;for(let i=0;i<20000;i+=2)sh.delete('nome'+i);
 ok(`StrHash: 20000 textos, maior cadeia ${sh.height()}, buscas e remoções corretas`,fs&&sh.n===10000&&sh.validate()&&!sh.has('nome0')&&sh.has('nome1'));
 return out}

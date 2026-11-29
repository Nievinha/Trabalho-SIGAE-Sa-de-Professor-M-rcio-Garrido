/* ===== Ponte com o monitor.html =====
   A cada mudança, publica um retrato das estruturas (S) via BroadcastChannel e localStorage.
   Também registra as operações e as rotações das árvores. Não altera o funcionamento do site. */
(()=>{
 const CH='sigae.monitor',bc=window.BroadcastChannel?new BroadcastChannel(CH):null,log=[];let pend=[];
 const add=(m,k)=>{log.unshift({t:Date.now(),m,k:k||''});if(log.length>80)log.pop()};
 const tree=(t,nm)=>{const N=t.NIL,f=n=>{if(!n||n===N)return null;const v=n.v,o={id:v.id,tip:`${v.name}, chave [${n.k.join(', ')}]`,l:f(n.l),r:f(n.r)};
  if(n.c!==undefined)o.c=n.c;else o.sub='h'+n.h;if(nm==='avail')o.sub=v.done+' cons.';return o};return f(t.root)};
 const st=t=>({n:t.n,h:t.height(),ok:t.validate()});
 const snap=()=>({ts:Date.now(),log,
  s:{byId:{...st(S.byId),b:S.byId.b.map(bk=>bk.map(e=>e.v.id))},byArr:{...st(S.byArr),root:tree(S.byArr,'byArr')},
   queue:{...st(S.queue),a:S.queue.a.map(o=>({id:o.id,risk:o.risk,tip:o.name+', risco '+o.risk}))},
   docs:{...st(S.docs),root:tree(S.docs,'docs')},avail:{...st(S.avail),root:tree(S.avail,'avail')}},
  P:S.byArr.list().map(p=>({id:p.id,name:p.name,risk:p.risk,arrival:p.arrival,status:p.status,doc:p.doc,start:p.start})),
  D:S.docs.list().map(d=>({id:d.id,name:d.name,reg:d.reg,status:d.status,done:d.done,last:d.last,lastEnd:d.lastEnd}))});
 const publish=()=>{try{const s=JSON.stringify(snap());try{localStorage.setItem(CH,s)}catch(e){}if(bc)bc.postMessage(s)}catch(e){console.warn('monitor:',e)}};
 if(bc)bc.onmessage=e=>{if(e.data==='hello')publish()};

 /* rotações das árvores do sistema (as do laboratório de testes ficam de fora) */
 const T={byArr:'pacientes por chegada (AVL)',docs:'médicos por ID',avail:'médicos disponíveis'};
 for(const C of[RBT,AVL])for(const[m,d]of[['rotL','esquerda'],['rotR','direita']]){const o=C.prototype[m];
  C.prototype[m]=function(x){const k=['byArr','docs','avail'].find(k=>S[k]===this);if(k&&x&&x.v)pend.push(`Rotação à ${d} no nó ${x.v.id} (${T[k]})`);return o.call(this,x)}}

 /* operações: toda ação do site passa por act(), então é lá que o registro acontece */
 const _act=act;act=function(fn,msg,conf){return _act(()=>{pend=[];try{const r=fn();pend.forEach(m=>add(m,'rot'));add(typeof msg==='function'?msg(r):(msg||'OK'));return r}
  catch(e){add('Erro: '+e.message,'er');throw e}finally{pend=[]}},msg,conf)};
 const _render=render;render=function(){_render();publish()};
 publish();
})();

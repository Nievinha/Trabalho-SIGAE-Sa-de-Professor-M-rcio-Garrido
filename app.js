/* ===== Interface (usa Sigae de sigae.js e Auth de auth.js) ===== */
let S=new Sigae(),tab='Visão geral',found,fq='',fr='',dq='';S.pid=1000; // atendimentos numerados a partir de #1000
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fd=ms=>ms?new Date(ms).toLocaleString('pt-BR'):'—',ft=ms=>ms?new Date(ms).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
const RK={1:'1 Emergência',2:'2 Muito urgente',3:'3 Urgente',4:'4 Pouco urgente',5:'5 Não urgente'};
const RL={1:'Emergência',2:'Muito urgente',3:'Urgente',4:'Pouco urgente',5:'Não urgente'};
const rb=r=>`<span class="risk r${r}"><b>${r}</b>${RL[r]}</span>`;
const SC={Aguardando:'wait','Em atendimento':'busy','Concluído':'done',Cancelado:'off','Disponível':'free','Indisponível':'off'};
const sp=s=>`<span class="st s-${SC[s]}">${s}</span>`;
const rsel=(id,v)=>`<select onchange="act(()=>S.reclassify(${id},this.value),'Reclassificado')">${[1,2,3,4,5].map(r=>`<option value="${r}" ${r==v?'selected':''}>${RK[r]}</option>`).join('')}</select>`;
const IC={grid:'<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
 userplus:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M19 8v6M16 11h6"/>',
 list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
 medical:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
 pulse:'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
const svg=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const NAV={'Visão geral':'grid','Novo cadastro':'userplus','Triagem':'list','Médicos clínicos':'medical','Atendimentos':'pulse','Histórico':'clock'};
const TITLE={'Visão geral':['Painel de atendimentos','Acompanhe a movimentação dos pacientes da unidade em tempo real.'],
 'Novo cadastro':['Novo cadastro de paciente','Registre a chegada e a classificação de risco inicial.'],
 'Triagem':['Triagem e classificação de risco','Reclassifique os pacientes em espera sem criar duplicidades.'],
 'Médicos clínicos':['Médicos clínicos','Cadastro, disponibilidade e carga de consultas.'],
 'Atendimentos':['Atendimentos','Chame o próximo paciente e acompanhe as consultas em andamento.'],
 'Histórico':['Histórico e consultas','Busque por ID e consulte os registros por ordem de chegada.']};
const ACT={'Visão geral':`<button onclick="restore()">Restaurar demonstração</button><button class="p" onclick="go('Novo cadastro')">+ Novo paciente</button>`};

function toast(m,e){const t=document.getElementById('t');t.textContent=m;t.className=e?'e':'';t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)}
/* erro de validação: só mostra a mensagem e NÃO redesenha, para o que foi digitado não se perder */
function act(fn,msg,conf){if(conf&&!confirm(conf)){render();return}try{const r=fn();toast(typeof msg==='function'?msg(r):(msg||'OK'))}catch(e){toast(e.message,1);return}render()}
const go=t=>{tab=t;fq='';fr='';dq='';found=undefined;document.body.classList.remove('open');render();scrollTo(0,0)};
const tbl=(h,rows,empty)=>`<div class="w"><table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.join('')||`<tr><td class="em" colspan="${h.length}">${empty||'Nenhum registro ainda.'}</td></tr>`}</table></div>`;
const dn=id=>{const d=S.docs.find([id]);return d?esc(d.name):'—'};

/* cadastros e dados aleatórios */
const pick=a=>a[Math.floor(Math.random()*a.length)];
const SOB=['Silva','Souza','Costa','Pereira','Lima','Alves','Rocha','Dias','Moreira','Nunes'];
const NOM=['Maria','João','Pedro','Lúcia','Rita','Caio','Ana','Bruno','Carla','Diego','Elisa','Fábio','Gabriela','Hugo','Isabela','Júlio','Karina','Lucas','Marta','Nuno'];
const DOC=[['Dr.','Alberto'],['Dra.','Beatriz'],['Dr.','Cláudio'],['Dra.','Daniela'],['Dr.','Eduardo'],['Dra.','Fernanda'],['Dr.','Gustavo'],['Dra.','Helena'],['Dr.','Ivan'],['Dra.','Joana']];
const rndPat=()=>{for(let i=0;i<300;i++){try{return S.addPatient(pick(NOM)+' '+pick(SOB)+(i>40?' '+pick(SOB):''),1+Math.floor(Math.random()*5),Date.now()-Math.floor(Math.random()*72e5))}catch(e){if(!e.dup)throw e}}throw Error('Não foi possível gerar um nome novo')};
const rndDoc=()=>S.addDoctor(pick(DOC).join(' ')+' '+pick(SOB),'CRM-FIC-'+(100+S.did));
const seedP=()=>act(()=>{for(let i=0;i<5;i++)rndPat()},'5 pacientes aleatórios adicionados');
const seedD=()=>act(rndDoc,d=>d.name+' adicionado(a)');
function restore(){if(!confirm('Restaurar a demonstração? Todos os cadastros atuais serão apagados.'))return;
 S=new Sigae();S.pid=1000;fq='';fr='';dq='';found=undefined;act(()=>{for(let i=0;i<3;i++)rndDoc();for(let i=0;i<5;i++)rndPat()},'Demonstração restaurada')}
function addP(){const a=document.getElementById('aa').value,k=document.querySelector('input[name=rk]:checked');
 act(()=>S.addPatient(document.getElementById('an').value,k?k.value:3,a?new Date(a).getTime():null),p=>`Paciente #${p.id} cadastrado`)}
function addD(){act(()=>S.addDoctor(document.getElementById('dn').value,document.getElementById('dr').value),'Médico cadastrado')}
function search(){const v=document.getElementById('sid').value;try{found=S.P(v)}catch(e){found=null;toast(e.message,1)}render();document.getElementById('sid').value=v}

/* busca e filtro das listas de pacientes (atualizam só a tabela, sem perder o foco) */
const match=p=>(!fq||p.name.toLowerCase().includes(fq)||String(p.id).includes(fq))&&(!fr||p.risk==fr);
const tools=()=>`<div class="tb"><input type="search" placeholder="Buscar por nome ou número do paciente" value="${esc(fq)}" oninput="fq=this.value.trim().toLowerCase();refill()"><select onchange="fr=this.value;refill()"><option value="">Todas as classificações</option>${[1,2,3,4,5].map(r=>`<option value="${r}" ${fr==r?'selected':''}>${RK[r]}</option>`).join('')}</select></div>`;
const waitTable=()=>tbl(['Nº atendimento','Paciente','Chegada','Risco','Situação'],S.byArr.list().filter(p=>p.status==='Aguardando'&&match(p)).map(p=>`<tr><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${ft(p.arrival)}</td><td>${rb(p.risk)}</td><td>${sp(p.status)}</td></tr>`),'Nenhum paciente em espera.');
const triTable=()=>tbl(['Nº','Paciente','Chegada','Risco atual','Reclassificar','Ação'],S.queue.list().filter(match).map(p=>`<tr><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${ft(p.arrival)}</td><td>${rb(p.risk)}</td><td>${rsel(p.id,p.risk)}</td><td><button onclick="act(()=>S.cancel(${p.id}),'Cancelado','Cancelar o paciente ${p.id}?')">Cancelar</button></td></tr>`),'Nenhum paciente aguardando.');
const docRow=d=>`<tr><td>${d.id}</td><td><b>${esc(d.name)}</b></td><td>${esc(d.reg)}</td><td>${sp(d.status)}</td><td>${d.done}</td><td>${d.last||'—'}</td><td>${fd(d.lastEnd)}</td><td>${d.status==='Em atendimento'?'—':`<select onchange="act(()=>S.setDoctor(${d.id},this.value),'Situação alterada',this.value==='Indisponível'?'Marcar o médico ${d.id} como indisponível?':null)">${['Disponível','Indisponível'].map(x=>`<option ${x===d.status?'selected':''}>${x}</option>`).join('')}</select>`}</td></tr>`;
/* consulta de médico: só números = busca por ID na árvore (docs); texto = nome ou registro */
const docTable=()=>{let l;if(/^\d+$/.test(dq)){const d=S.docs.find([Number(dq)]);l=d?[d]:[]}else l=S.docs.list().filter(d=>!dq||d.name.toLowerCase().includes(dq)||d.reg.toLowerCase().includes(dq));
 return tbl(['ID','Nome','Registro','Situação','Concluídas','Última atribuição','Último término','Alterar situação'],l.map(docRow),dq?'Nenhum médico encontrado.':'Nenhum registro ainda.')};
function refill(){const e=document.getElementById('wl');if(e)e.innerHTML=tab==='Triagem'?triTable():tab==='Médicos clínicos'?docTable():waitTable()}

const nextBox=(np,nd,busy)=>`<div class="nx"><div class="k">PACIENTE PRIORITÁRIO</div><div class="bs">${busy?busy+' atendimento(s) em andamento':'Nenhum atendimento em andamento'}</div>${np
 ?`<div class="nm">${esc(np.name)}</div><div class="mut">Atendimento #${np.id} · ${RL[np.risk]} · Chegada ${ft(np.arrival)}</div><div class="mut">${nd?'Médico elegível: <b>'+esc(nd.name)+'</b>':'<span class="er">Nenhum médico disponível</span>'}</div><button class="p" style="margin-top:14px" onclick="act(()=>S.callNext(),r=>'Chamado: '+r.p.name+' → '+r.d.name)">Chamar paciente</button>`
 :'<div class="nm">Fila vazia</div><div class="mut">Cadastre um paciente para começar.</div>'}</div>`;
const ord=q=>q.length?`<ul class="ord">${q.map((p,i)=>`<li><span class="pos">${i+1}</span><div><b>${esc(p.name)}</b><div class="mut">#${p.id} · ${ft(p.arrival)}</div></div>${rb(p.risk)}</li>`).join('')}</ul>`:'<p class="mut">Nenhum paciente aguardando.</p>';

const views={
'Visão geral'(){const s=S.stats(),ps=S.byArr.list(),em=ps.filter(p=>p.status==='Aguardando'&&p.risk===1).length;
 const stat=(l,v,sub,ic,c)=>`<div class="card"><div><div class="lb">${l}</div><div class="nn">${v}</div><small>${sub}</small></div><span class="ico"${c?` style="color:var(--${c});background:color-mix(in srgb,var(--${c}) 14%,transparent)"`:''}>${svg(ic)}</span></div>`;
 return`<div class="stats">${stat('Aguardando atendimento',s.Aguardando,'Pacientes na fila','clock')}${stat('Em atendimento',s['Em atendimento'],'Consultas em andamento','pulse','busy')}${stat('Atendimentos finalizados',s['Concluído'],'Nesta demonstração','check','ok')}${stat('Cancelados',s.Cancelado,'Encerrados sem consulta','x','mut')}${stat('Emergências',em,'Prioridade máxima','plus','r1')}${stat('Total de cadastros',s.total,'Incluídos no ambiente','list')}${stat('Médicos disponíveis',s.dd,'Indisponíveis: '+s.di,'medical','ok')}${stat('Médicos ocupados',s.dx,'Em consulta agora','medical','busy')}</div>
 <div class="cols"><div class="card"><div class="ch"><h3>Pacientes em espera</h3><span>${s.Aguardando} registros</span></div>${tools()}<div id="wl">${waitTable()}</div></div>
 <div class="card"><div class="ch"><h3>Próximo atendimento</h3><span>Fila de espera</span></div>${nextBox(S.queue.min(),S.avail.min(),s['Em atendimento'])}<h3 class="sh">Ordem de atendimento</h3>${ord(S.queue.list(5))}</div></div>`},
'Novo cadastro'(){return`<div class="cols"><div class="card"><div class="ch"><h3>Dados do paciente</h3></div>
 <div class="fg"><label>Nome do paciente<input id="an" placeholder="Nome fictício"></label><label>Horário de chegada (opcional)<input id="aa" type="datetime-local"></label></div>
 <div class="lb2">Classificação de risco</div><div class="rsel">${[1,2,3,4,5].map(r=>`<label><input type="radio" name="rk" value="${r}" ${r===3?'checked':''}>${rb(r)}</label>`).join('')}</div>
 <div class="f" style="margin-top:18px"><button class="p" onclick="addP()">Cadastrar paciente</button><button onclick="seedP()">Gerar 5 pacientes aleatórios</button></div></div>
 <div class="card"><div class="ch"><h3>Últimos cadastros</h3></div>${tbl(['Nº','Paciente','Risco','Chegada'],S.byArr.list().slice(-6).reverse().map(p=>`<tr><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${rb(p.risk)}</td><td>${ft(p.arrival)}</td></tr>`))}</div></div>`},
'Triagem'(){const ps=S.byArr.list(),n=S.stats().Aguardando;
 return`<div class="tri">${[1,2,3,4,5].map(r=>`<div class="card">${rb(r)}<div class="nn">${ps.filter(p=>p.status==='Aguardando'&&p.risk===r).length}</div><small>aguardando</small></div>`).join('')}</div>
 <div class="card"><div class="ch"><h3>Pacientes aguardando classificação</h3><span>${n} registros</span></div>${tools()}<div id="wl">${triTable()}</div></div>`},
'Médicos clínicos'(){return`<div class="card"><div class="ch"><h3>Novo médico clínico</h3></div><div class="f"><label>Nome<input id="dn"></label><label>Registro profissional fictício<input id="dr" placeholder="CRM-FIC-000"></label><button class="p" onclick="addD()">Cadastrar médico</button><button onclick="seedD()">Adicionar médico aleatório</button></div></div>
 <div class="card"><div class="ch"><h3>Corpo clínico</h3><span>${S.docs.n} médicos</span></div><div class="tb"><input type="search" placeholder="Consultar médico por ID, nome ou registro" value="${esc(dq)}" oninput="dq=this.value.trim().toLowerCase();refill()"></div><div id="wl">${docTable()}</div></div>`},
'Atendimentos'(){const q=S.queue.list(),a=S.byArr.list().filter(p=>p.status==='Em atendimento');
 return`<div class="cols"><div class="card"><div class="ch"><h3>Atendimentos em andamento</h3><span>${a.length} em curso</span></div>${tbl(['Nº','Paciente','Risco','Médico','Início','Ações'],a.map(p=>`<tr><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${rb(p.risk)}</td><td>${dn(p.doc)}</td><td>${ft(p.start)}</td><td><button class="p" onclick="act(()=>S.finish(${p.id}),'Concluído','Concluir o atendimento #${p.id}? A consulta será contada para o médico e não pode ser desfeita.')">Concluir</button> <button onclick="act(()=>S.cancel(${p.id}),'Cancelado','Cancelar o atendimento ${p.id}?')">Cancelar</button> <button onclick="act(()=>S.undoCall(${p.id}),'Chamada desfeita','Desfazer a chamada ${p.id}?')">Desfazer chamada</button></td></tr>`),'Nenhum atendimento em andamento.')}</div>
 <div class="card"><div class="ch"><h3>Próximo atendimento</h3><span>Fila de espera</span></div>${nextBox(S.queue.min(),S.avail.min(),a.length)}</div></div>
 <div class="card"><div class="ch"><h3>Fila de espera (ordem real de chamada)</h3><span>${q.length} registros</span></div>${tbl(['Posição','Nº','Paciente','Risco','Chegada','Ação'],q.map((p,i)=>`<tr><td>${i+1}</td><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${rb(p.risk)}</td><td>${ft(p.arrival)}</td><td><button onclick="act(()=>S.cancel(${p.id}),'Cancelado','Cancelar o paciente ${p.id}?')">Cancelar</button></td></tr>`),'A fila está vazia.')}</div>`},
'Histórico'(){const row=p=>`<tr><td>#${p.id}</td><td><b>${esc(p.name)}</b></td><td>${rb(p.risk)}</td><td>${fd(p.arrival)}</td><td>${sp(p.status)}</td><td>${p.doc?dn(p.doc):'—'}</td><td>${fd(p.start)}</td><td>${fd(p.end)}</td></tr>`,H=['Nº','Paciente','Risco','Chegada','Situação','Médico','Início','Término'],all=S.byArr.list();
 return`<div class="card"><div class="f"><label>Buscar por ID<input id="sid" type="number" min="1" onkeydown="if(event.key==='Enter')search()"></label><button class="p" onclick="search()">Buscar</button></div></div>
 ${found?`<div class="card"><div class="ch"><h3>Resultado</h3></div>${tbl(H,[row(found)])}</div>`:''}
 <div class="card"><div class="ch"><h3>Todos por ordem de chegada</h3><span>${all.length} registros</span></div>${tbl(H,all.map(row))}</div>
 <div class="cols"><div class="card"><div class="ch"><h3>Atendimentos concluídos</h3></div>${tbl(H,all.filter(p=>p.status==='Concluído').map(row))}</div>
 <div class="card"><div class="ch"><h3>Consultas por médico</h3></div>${tbl(['Médico','Concluídas'],S.docs.list().map(d=>`<tr><td>${esc(d.name)}</td><td>${d.done}</td></tr>`))}</div></div>`}};

function render(){
 document.getElementById('nav').innerHTML=Object.keys(views).map(t=>`<button class="${t===tab?'on':''}" ${t===tab?'aria-current="page"':''} onclick="go('${t}')">${svg(NAV[t])}${t}${t==='Atendimentos'&&S.queue.n?`<span class="cnt">${S.queue.n}</span>`:''}</button>`).join('');
 document.getElementById('m').innerHTML=`<div class="crumb">Início / ${tab}</div><div class="ph"><div><h1>${TITLE[tab][0]}</h1><p>${TITLE[tab][1]}</p></div><div class="f">${ACT[tab]||''}</div></div>`+views[tab]()}

/* ===== Sessão ===== */
function startApp(){const u=Auth.current();
 document.getElementById('auth').hidden=true;document.getElementById('app').hidden=false;
 document.getElementById('me').innerHTML=`<details class="um"><summary class="av" aria-label="Conta">${esc(u.name.trim().slice(0,2).toUpperCase())}</summary><div class="pop"><b>${esc(u.name)}</b><small>${esc(u.email)}</small><button onclick="Auth.logout();showAuth()">Sair</button></div></details>`;
 render()}
Auth.current()?startApp():showAuth();

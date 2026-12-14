/* ===== Matriz de priorização da carteira · modo tutorial =====
   Uma carteira de treino com cinco Canvas reais (P04, P10, P21, N01 e N05), separada do banco:
   - os Canvas e a avaliação são lidos do banco uma vez, depois do login (só leitura);
   - a cópia fica neste navegador (sessionStorage) e some ao fechar a aba;
   - tudo o que se registra no tutorial grava só nessa cópia, nunca no banco.
   O tour guiado passa pelas nove etapas com destaque e seta em cada passo. Abre sozinho no primeiro acesso ao tutorial
   e pode ser reaberto pelo botão "Tour guiado". Endereço direto: #/tutorial (pede login). */
const TUT={
  codigos:["P04","P10","P21","N01","N05"],
  chave:"matriz.tutorial.v1", chaveModo:"matriz.tutorial.modo", chaveVisto:"matriz.tutorial.tourVisto",
  ativo:false, passo:-1, el:null };

/* ---------- a cópia de treino ---------- */
/* zerado: os Canvas chegam enviados, à espera da etapa 3, para percorrer as etapas ao vivo */
function tutMontar(lido,zerado){
  const base={}, est={}, canvas={}, agora=new Date().toISOString(), por="Modo tutorial";
  TUT.codigos.forEach(code=>{ if(!lido.base[code]) return; base[code]=lido.base[code]; if(lido.canvas[code]) canvas[code]=lido.canvas[code];
    const e=clone(lido.est[code]||{ficha:{},log:[]});
    if(zerado){ const f=e.ficha||{}; est[code]={ficha:{...f,enviada:true,enviadaEm:f.enviadaEm||agora},log:[{em:agora,por,etapa:2,oque:"Canvas enviado (carteira de treino)."}]}; }
    else est[code]=e; });
  const av={titulo:"Modo tutorial: carteira de treino com cinco Canvas",
    faixa:zerado?"P04, P10, P21, N01 e N05 chegam enviados e aguardam a etapa 3. Percorra as etapas e registre as respostas: tudo fica neste navegador, nada vai para o banco."
      :"P04, P10, P21, N01 e N05, com as respostas da avaliação preliminar da equipe. Os números valem para estes cinco projetos, não para a carteira inteira. Tudo o que você registrar aqui fica neste navegador; nada vai para o banco.",
    origem:(lido.ciclo.avaliacao||{}).origem||"", metodo:(lido.ciclo.avaliacao||{}).metodo||[]};
  return {base,est,canvas,ciclo:{...clone(lido.ciclo),avaliacao:av},tut:{zerado:!!zerado,em:agora}}; }

Dados.abrirTutorial=async function(zerado){
  if(!this.sb) throw new Error("O tutorial precisa de login.");
  let d=null; if(zerado==null){ try{ d=JSON.parse(sessionStorage.getItem(TUT.chave)||"null"); }catch(e){} }
  if(!d||!d.base||!Object.keys(d.base).length){
    this.modo="nuvem"; const lido=await this.abrirNuvem();   /* só leitura */
    d=tutMontar(lido,!!zerado); }
  this.modo="demo"; this._tut=true; this._demo=d; this._gravaDemo(); return d; };
/* no tutorial, o que seria gravado vai para a cópia de treino desta aba, nunca para o banco nem para o exemplo fictício */
const _gravaDemoOrig=Dados._gravaDemo;
Dados._gravaDemo=function(){ if(this._tut){ try{ sessionStorage.setItem(TUT.chave,JSON.stringify(this._demo)); }catch(e){} return; } return _gravaDemoOrig.call(this); };
const _abrirDemoOrig=Dados.abrirDemo;
Dados.abrirDemo=function(){ this._tut=false; return _abrirDemoOrig.call(this); };
/* os PDFs originais dos Canvas continuam vindo do depósito do banco, só para leitura */
const _urlArquivoOrig=Dados.urlArquivo;
Dados.urlArquivo=async function(u){ if(!this._tut) return _urlArquivoOrig.call(this,u); const m=this.modo; this.modo="nuvem"; try{ return await _urlArquivoOrig.call(this,u); } finally{ this.modo=m; } };

async function tutEntrar(zerado){
  S.carregando=true; render();
  try{ const d=await Dados.abrirTutorial(zerado); S.base=d.base; S.est=d.est; S.canvas=d.canvas||{}; S.ciclo=d.ciclo||{}; S.modo="tutorial"; S.cenario=1; TUT.ativo=true;
    try{ sessionStorage.setItem(TUT.chaveModo,"1"); sessionStorage.removeItem("matriz.modo"); }catch(e){} }
  catch(err){ console.error(err); S.carregando=false; aviso("Não foi possível abrir o tutorial. Entre com o seu login e tente de novo."); return; }
  S.carregando=false; ir("#/");
  let visto=false; try{ visto=localStorage.getItem(TUT.chaveVisto)==="1"; }catch(e){}
  if(!visto&&!Dados._demo.tut.zerado) setTimeout(()=>tourAbrir(0),500); }

/* ---------- ganchos na moldura (sem mexer no fluxo principal) ---------- */
const _abrirNuvemOrig=abrirNuvem;
abrirNuvem=async function(sess){
  let tut=false; try{ tut=sessionStorage.getItem(TUT.chaveModo)==="1"; }catch(e){}
  if(tut||/^#\/?tutorial/.test(location.hash)){ S.usuario.nome=(sess.user&&sess.user.email)||"Equipe"; return tutEntrar(); }
  return _abrirNuvemOrig(sess); };
const _topoOrig=topo;
topo=function(){
  if(S.modo!=="tutorial"){ _topoOrig();
    if(S.modo==="nuvem"){ const rp=$("#rodape-extra"); rp.insertAdjacentHTML("beforeend",`<a class="lk" href="#/tutorial">Abrir o modo tutorial</a>`); }
    return; }
  const m=$("#menu"), t=$("#topo-dir"), rp=$("#rodape-extra"), a=ROTA[0]||"";
  const sec=a===""||a==="projeto"?"carteira":["painel","sensibilidade","etiqueta","metodo"].includes(a)?"paineis":a==="como"?"glossario":"";
  m.innerHTML=[["#/","Carteira","carteira"],["#/painel","Painéis","paineis"],["#/como","Glossário","glossario"]].map(([h,x,k])=>`<a href="${h}"${sec===k?` aria-current="page"`:""}>${x}</a>`).join("");
  t.innerHTML=`<span class="tag tut-tag">Modo tutorial</span>
   <label><span class="rot">Estou como</span> <select data-muda="papel" aria-label="Estou como">${PAPEIS.map(p=>`<option${p===S.usuario.papel?" selected":""}>${esc(p)}</option>`).join("")}</select></label>
   <button class="bt peq" data-acao="tour" data-v="0">Tour guiado</button>
   <button class="bt discreto peq" data-acao="tutSair">Sair do tutorial</button>`;
  rp.innerHTML=`<span>Carteira de treino: nada vai para o banco.</span><button type="button" class="lk" data-acao="tutRecomecar">Recomeçar com a avaliação</button><button type="button" class="lk" data-acao="tutZerar">Recomeçar do zero</button>`; };
/* no banco, um aviso de uma vez só apresenta o tutorial */
const _vInicioOrig=vInicio;
vInicio=function(M){ _vInicioOrig(M); let fechado=false; try{ fechado=localStorage.getItem("matriz.tutorial.avisoFechado")==="1"; }catch(e){}
  if(S.modo==="nuvem"&&!fechado){ M.insertAdjacentHTML("afterbegin",`<div class="tut-convite"><div><b>Novo: modo tutorial.</b> Um tour guiado pelas nove etapas com cinco Canvas reais (P04, P10, P21, N01 e N05), numa carteira de treino separada do banco. Dá para registrar respostas sem mexer na avaliação.</div><div class="acoes"><a class="bt" href="#/tutorial">Abrir o tutorial</a><button class="bt discreto" data-acao="tutAvisoFechar">Agora não</button></div></div>`); } };

ACOES.tutAvisoFechar=()=>{ try{ localStorage.setItem("matriz.tutorial.avisoFechado","1"); }catch(e){} render(); };
ACOES.tutSair=async()=>{ tourFechar(); try{ sessionStorage.removeItem(TUT.chaveModo); sessionStorage.removeItem(TUT.chave); }catch(e){}
  Dados._tut=false; TUT.ativo=false; S.modo=null; S.base={}; S.est={}; S.canvas={}; S.cenario=1;
  if(Dados.sb){ const {data}=await Dados.sb.auth.getSession(); if(data&&data.session){ ir("#/"); return _abrirNuvemOrig(data.session); } }
  ir("#/"); render(); };
ACOES.tutRecomecar=()=>{ tourFechar(); tutEntrar(false).then(()=>aviso("Tutorial recomeçado com a avaliação registrada")); };
ACOES.tutZerar=()=>{ tourFechar(); tutEntrar(true).then(()=>aviso("Tutorial recomeçado do zero: os cinco Canvas aguardam a etapa 3")); };
/* fora do tutorial, os botões de saída de sempre */
const _sairOrig=ACOES.sair;
ACOES.sair=async(d,el)=>{ try{ sessionStorage.removeItem(TUT.chaveModo); sessionStorage.removeItem(TUT.chave); }catch(e){} Dados._tut=false; TUT.ativo=false; return _sairOrig(d,el); };
window.addEventListener("hashchange",()=>{ if(/^#\/?tutorial/.test(location.hash)){
  if(S.modo==="tutorial"){ ir("#/"); setTimeout(()=>tourAbrir(0),400); return; }
  if(Dados.sb) Dados.sb.auth.getSession().then(({data})=>{ if(data&&data.session) tutEntrar(); else aviso("Entre com o seu login para abrir o tutorial."); });
  else aviso("O tutorial precisa do login."); } });

/* ---------- tour guiado ---------- */
/* cada passo: tela (h), o que destacar (q: seletor CSS, ou {t: texto, em: seletores onde procurar}), título, texto e,
   se for preciso, o que fazer antes (abrir: clicar num elemento para mostrar o que se destaca) */
const TOUR=[
  {h:"#/",q:".trilho",t:"As nove etapas, sempre à vista",x:"A etapa 1 abre o ciclo. Da 2 à 6, cada Canvas é olhado um a um. Da 7 à 9, a carteira inteira. O número amarelo diz quantos projetos aguardam em cada etapa."},
  {h:"#/",q:".pg-fatos",t:"A carteira em números",x:"Quantos projetos, quanto pedem de recurso novo, o teto e quantos ficam acima da linha. Aqui, só os cinco Canvas do tutorial."},
  {h:"#/",q:'[data-fid="vista:grupo:saida"]',t:"Troque a vista",x:"Por missão, por etapa ou por saída. Por saída, cada projeto aparece na coluna da saída que a matriz sugere."},
  {h:"#/",q:'.quadro a.pc[href="#/projeto/P04"]',t:"Cada cartão é um projeto",x:"Mostra o pedido de recurso novo, o valor e a saída sugerida. Clique no cartão para ver o percurso inteiro do projeto. Vamos começar pelo P04, BIM na construção."},
  {h:"#/projeto/P04",q:".percurso",t:"O percurso pelas nove etapas",x:"Cada linha é um registro: o que foi respondido, por quem e quando. O botão Rever abre a etapa com as respostas guardadas."},
  {h:"#/etapa/3/N01",q:{t:"4. Há indicador ou plano de medição?",em:"h3"},t:"Etapa 3: a porta de entrada",x:"Quatro perguntas de sim ou não. O N01 não tem indicador com meta nem plano de medição: volta para a unidade reformular, com a lista do que falta. A matriz não pune; diz o que corrigir."},
  {h:"#/etapa/4/P04",q:{t:"Resultado já registrado",em:"p"},abrir:"details summary",t:"Etapa 4: a árvore da missão",x:"Perguntas em sequência ligam o projeto a uma frente da missão e a um elo da cadeia. O P04 saiu aderente prioritário. O Canvas indicava a Missão 3; a árvore usada foi a da Missão 4, e a página mostra as duas."},
  {h:"#/etapa/4/N05",q:{t:"Resultado já registrado",em:"p"},t:"Quando a árvore não encontra a missão",x:"No N05, nenhuma frente da Missão 4 descreve o projeto. Resultado: não se insere na missão, e o Canvas volta para reformular."},
  {h:"#/etapa/5/P04",q:{t:"As duas leituras",em:"h2"},t:"Etapa 5: duas leituras, uma nota",x:"A aderência vem da árvore. As outras três notas vêm de dois leitores independentes; se diferem em 2 pontos ou mais, há conciliação. O valor é a média das quatro notas."},
  {h:"#/etapa/6/P04",q:{t:"Instrumento",em:"h3"},t:"Etapa 6: o farol",x:"Quatro perguntas de exequibilidade, a cargo da Superintendência Executiva: instrumento, execução, dependências e prazo. O farol fica fora da nota. Amarelo quer dizer: segue, com condição."},
  {h:"#/projeto/P21",q:{t:"Sugestão:",em:".pg-sit .tag"},t:"Nota alta não é cheque",x:"O P21 tem valor 4,25 e farol verde, mas não pede recurso novo para 2027. A saída é manter, sem recurso novo: não disputa a linha do teto."},
  {h:"#/etapa/7",q:'[data-acao="cenario"][data-v="0.7"]',t:"Etapa 7: até onde o dinheiro alcança",x:"Sem teto publicado, simule 100%, 85% ou 70% dos pedidos. Estes botões só mudam a tela: não gravam nada. Clique em 70% e veja o P10 descer para baixo da linha."},
  {h:"#/etapa/7",q:".linha-teto",fazer:()=>{ S.cenario=.7; },t:"A linha do teto",x:"A lista vai do maior valor para o menor. Abaixo da linha ninguém entra, mesmo que caiba. O P10, MetaIndústria, pede R$ 16,5 milhões: com o teto apertado, é aqui que entra a decisão da Diretoria Executiva."},
  {h:"#/etapa/8",q:{t:"A decidir",em:"h2"},t:"Etapa 8: a decisão",x:"A Diretoria Executiva segue a sugestão ou decide diferente, com motivo obrigatório. A decisão vai para o registro do projeto e para a lista do Conselho Deliberativo. No tutorial, pode testar à vontade."},
  {h:"#/painel",q:".p-cartoes",t:"O painel da carteira",x:"A carteira em gráficos para a Diretoria Executiva: o funil do Canvas à linha do teto, as saídas, o valor e o pedido de cada projeto."},
  {h:"#/",q:null,t:"Agora é com você",x:"Abra qualquer um dos cinco projetos e registre respostas: nada vai para o banco. Para percorrer as etapas desde o início, use Recomeçar do zero, no rodapé. O tour volta pelo botão Tour guiado, no alto."}
];
const tourRaiz=()=>{ let r=$("#tour"); if(!r){ document.body.insertAdjacentHTML("beforeend",`<div id="tour" class="tour" hidden><div class="tour-foco"></div><svg class="tour-seta" aria-hidden="true"><defs><marker id="tour-ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><line/></svg><div class="tour-cartao" role="dialog" aria-modal="false" aria-labelledby="tour-tit"></div></div>`); r=$("#tour"); } return r; };
function tourAcha(q){
  if(!q) return null; if(typeof q==="string") return document.querySelector(q);
  const L=[...document.querySelectorAll(q.em||"h1,h2,h3,p,b,span,button,a,summary")].filter(e=>e.textContent.trim().startsWith(q.t)&&e.offsetParent!==null);
  return L[0]||null; }
async function tourAbrir(i){
  i=+i||0; if(S.modo!=="tutorial"){ aviso("O tour funciona no modo tutorial."); return; }
  TUT.passo=i; const p=TOUR[i], raiz=tourRaiz(); raiz.hidden=false; raiz.classList.add("vai");
  const alvo=p.h.replace(/^#\/?/,""), atual=location.hash.replace(/^#\/?/,"");
  if(p.fazer) p.fazer();
  if(alvo!==atual) ir(p.h); else if(p.fazer) render();
  let el=null; for(let k=0;k<25;k++){ await new Promise(r=>setTimeout(r,80)); el=tourAcha(p.q); if(el||!p.q) break; }
  if(TUT.passo!==i) return;
  if(p.abrir&&el){ const d=el.parentElement&&el.parentElement.querySelector(p.abrir)||document.querySelector(p.abrir); const det=d&&d.closest("details"); if(det&&!det.open) det.open=true; }
  TUT.el=el; if(el) el.scrollIntoView({block:"center",behavior:"instant"});
  const c=raiz.querySelector(".tour-cartao");
  c.innerHTML=`<p class="tour-num"><span>${i+1}</span> de ${TOUR.length}</p><h2 id="tour-tit">${esc(p.t)}</h2><p>${esc(p.x)}</p>${p.q&&!el?`<p class="meta">Este passo não aparece agora, talvez porque a carteira foi recomeçada do zero.</p>`:""}
    <div class="acoes">${i>0?`<button class="bt discreto peq" data-acao="tour" data-v="${i-1}">Anterior</button>`:""}${i<TOUR.length-1?`<button class="bt peq" data-acao="tour" data-v="${i+1}">Próximo</button>`:`<button class="bt peq" data-acao="tourFim">Concluir</button>`}<button class="bt discreto peq" data-acao="tourFim">Fechar o tour</button></div>`;
  raiz.classList.remove("vai"); tourDesenha(); c.querySelector(".acoes .bt:not(.discreto)")?.focus({preventScroll:true}); }
function tourDesenha(){
  const raiz=$("#tour"); if(!raiz||raiz.hidden) return;
  const foco=raiz.querySelector(".tour-foco"), c=raiz.querySelector(".tour-cartao"), ln=raiz.querySelector(".tour-seta line"), W=innerWidth, H=innerHeight, m=16;
  const el=TUT.el&&document.contains(TUT.el)?TUT.el:null;
  if(!el){ foco.style.cssText=`left:${W/2}px;top:${H/2}px;width:0;height:0;border-width:0`; c.style.left=Math.max(m,(W-c.offsetWidth)/2)+"px"; c.style.top=Math.max(m,(H-c.offsetHeight)/2)+"px"; ln.setAttribute("x1",0); ln.setAttribute("x2",0); ln.setAttribute("y1",0); ln.setAttribute("y2",0); return; }
  const r=el.getBoundingClientRect(), pad=8, f={l:r.left-pad,t:r.top-pad,w:r.width+2*pad,h:r.height+2*pad};
  foco.style.cssText=`left:${f.l}px;top:${f.t}px;width:${f.w}px;height:${f.h}px`;
  const cw=c.offsetWidth, ch=c.offsetHeight, gap=56; let x,y;
  if(f.t+f.h+gap+ch<H-m){ y=f.t+f.h+gap; x=f.l+Math.min(f.w,400)/2-cw/2+40; }          /* abaixo */
  else if(f.t-gap-ch>m){ y=f.t-gap-ch; x=f.l+Math.min(f.w,400)/2-cw/2+40; }          /* acima */
  else if(f.l+f.w+gap+cw<W-m){ x=f.l+f.w+gap; y=f.t+f.h/2-ch/2; }                    /* à direita */
  else if(f.l-gap-cw>m){ x=f.l-gap-cw; y=f.t+f.h/2-ch/2; }                           /* à esquerda */
  else { x=W-cw-m; y=H-ch-m; }
  x=Math.max(m,Math.min(x,W-cw-m)); y=Math.max(m,Math.min(y,H-ch-m)); c.style.left=x+"px"; c.style.top=y+"px";
  /* a seta sai do cartão e aponta para a borda do destaque */
  const cx=x+cw/2, cy=y+ch/2, tx=Math.max(f.l,Math.min(cx,f.l+f.w)), ty=Math.max(f.t,Math.min(cy,f.t+f.h));
  const sx=Math.max(x,Math.min(tx,x+cw)), sy=Math.max(y,Math.min(ty,y+ch));
  const dentro=tx>x&&tx<x+cw&&ty>y&&ty<y+ch, curta=Math.hypot(tx-sx,ty-sy)<12;
  [["x1",sx],["y1",sy],["x2",tx],["y2",ty]].forEach(([k,v])=>ln.setAttribute(k,dentro||curta?0:v)); }
function tourFechar(){ const r=$("#tour"); if(r) r.hidden=true; TUT.passo=-1; TUT.el=null; }
ACOES.tour=d=>tourAbrir(d.v);
ACOES.tourFim=()=>{ tourFechar(); try{ localStorage.setItem(TUT.chaveVisto,"1"); }catch(e){} };
addEventListener("resize",tourDesenha); addEventListener("scroll",tourDesenha,{passive:true});
document.addEventListener("keydown",ev=>{ if(TUT.passo<0||/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
  if(ev.key==="Escape") ACOES.tourFim(); else if(ev.key==="ArrowRight"&&TUT.passo<TOUR.length-1) tourAbrir(TUT.passo+1); else if(ev.key==="ArrowLeft"&&TUT.passo>0) tourAbrir(TUT.passo-1); });
/* a tela se redesenha a cada clique: o destaque segue o elemento que está agora na página */
const _renderOrig=render;
render=function(){ _renderOrig(); if(TUT.passo>=0){ const p=TOUR[TUT.passo]; const el=tourAcha(p.q); if(el) TUT.el=el; requestAnimationFrame(tourDesenha); } };

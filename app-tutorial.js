/* ===== Matriz de priorização da carteira · modo tutorial e simulação =====
   Duas formas de treino com cinco Canvas reais (P04, P10, P21, N01 e N05), separadas do banco:
   - Tutorial: a carteira já avaliada, com um tour guiado pelas nove etapas (destaque e seta em cada passo).
   - Simulação: a carteira começa antes da abertura do ciclo; em cada etapa a pessoa assume o papel de quem faz
     (Unidade de Gestão Estratégica, área que propõe, Superintendência Executiva, Diretoria Executiva), vê como se faz
     e registra, ou pede "Fazer por mim", que aplica as respostas da avaliação preliminar da equipe.
   Nos dois casos:
   - os Canvas e a avaliação são lidos do banco depois do login (só leitura);
   - a cópia fica nesta aba do navegador (sessionStorage) e some ao fechar a aba;
   - tudo o que se registra grava só nessa cópia, nunca no banco.
   Endereços diretos: #/tutorial e #/simulacao (pedem login). */
const TUT={
  codigos:["P04","P10","P21","N01","N05"],
  chaves:{tutorial:"matriz.tutorial.v1",simulacao:"matriz.simulacao.v1"}, chaveModo:"matriz.tutorial.modo", chaveVisto:"matriz.tutorial.tourVisto", chaveSimVisto:"matriz.simulacao.vista",
  sub:"tutorial", passo:-1, el:null };
const NOME_SUB={tutorial:"tutorial",simulacao:"simulação"};

/* ---------- as cópias de treino ---------- */
/* tutorial zerado: os Canvas chegam enviados, à espera da etapa 3 */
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
const SIM_TETO=50e6;   /* teto de recurso novo da simulação */
/* simulação: o ciclo ainda não abriu e os cinco Canvas ainda não foram enviados; as respostas da avaliação ficam guardadas à parte */
function simMontar(lido){
  const base={}, est={}, canvas={}, real={}, agora=new Date().toISOString();
  TUT.codigos.forEach(code=>{ if(!lido.base[code]) return; base[code]=lido.base[code]; if(lido.canvas[code]) canvas[code]=lido.canvas[code];
    const e=clone(lido.est[code]||{ficha:{},log:[]}); real[code]=e; const f={...(e.ficha||{})}; delete f.enviada; delete f.enviadaEm;
    est[code]={ficha:f,log:[],...(e.evid?{evid:e.evid}:{}),...(e.origem?{origem:e.origem}:{})}; });
  const ciclo=clone(lido.ciclo); delete ciclo.publicadoEm; delete ciclo.publicadoPor; ciclo.historico=[];
  ciclo.teto=SIM_TETO; ciclo.tetoFonte="Valor de referência para a simulação: R$ 50 milhões de recurso novo.";
  ciclo.avaliacao={titulo:"Simulação: o ciclo 2027 do começo ao fim, com cinco Canvas",faixa:"Em cada etapa, você assume o papel de quem faz. Registre as respostas ou use Fazer por mim, que aplica as respostas da avaliação preliminar da equipe. Tudo fica neste navegador; nada vai para o banco.",origem:(lido.ciclo.avaliacao||{}).origem||"",metodo:(lido.ciclo.avaliacao||{}).metodo||[]};
  return {base,est,canvas,ciclo,real,tut:{sim:true,em:agora}}; }

Dados.abrirTreino=async function(sub,montar){
  if(!this.sb) throw new Error("O treino precisa de login.");
  let d=null; if(montar==null){ try{ d=JSON.parse(sessionStorage.getItem(TUT.chaves[sub])||"null"); }catch(e){} }
  if(!d||!d.base||!Object.keys(d.base).length){
    this.modo="nuvem"; const lido=await this.abrirNuvem();   /* só leitura */
    d=sub==="simulacao"?simMontar(lido):tutMontar(lido,montar==="zero"); }
  this.modo="demo"; this._tut=sub; this._demo=d; this._gravaDemo(); return d; };
/* no treino, o que seria gravado vai para a cópia desta aba, nunca para o banco nem para o exemplo fictício */
const _gravaDemoOrig=Dados._gravaDemo;
Dados._gravaDemo=function(){ if(this._tut){ try{ sessionStorage.setItem(TUT.chaves[this._tut],JSON.stringify(this._demo)); }catch(e){} return; } return _gravaDemoOrig.call(this); };
const _abrirDemoOrig=Dados.abrirDemo;
Dados.abrirDemo=function(){ this._tut=false; return _abrirDemoOrig.call(this); };
/* os PDFs originais dos Canvas continuam vindo do depósito do banco, só para leitura */
const _urlArquivoOrig=Dados.urlArquivo;
Dados.urlArquivo=async function(u){ if(!this._tut) return _urlArquivoOrig.call(this,u); const m=this.modo; this.modo="nuvem"; try{ return await _urlArquivoOrig.call(this,u); } finally{ this.modo=m; } };

/* sub: "tutorial" ou "simulacao"; montar: null (retoma a cópia da aba), "aval" (tutorial com a avaliação), "zero" (tutorial zerado) ou "nova" (simulação do início) */
async function tutEntrar(sub,montar){
  sub=sub||"tutorial"; tourFechar(); S.carregando=true; render();
  try{ const d=await Dados.abrirTreino(sub,montar); S.base=d.base; S.est=d.est; S.canvas=d.canvas||{}; S.ciclo=d.ciclo||{}; S.modo="tutorial"; S.cenario=1; TUT.sub=sub; R={}; S.vista.aba7="";
    try{ sessionStorage.setItem(TUT.chaveModo,sub); sessionStorage.removeItem("matriz.modo"); }catch(e){} }
  catch(err){ console.error(err); S.carregando=false; aviso("Não foi possível abrir. Entre com o seu login e tente de novo."); return; }
  S.carregando=false;
  if(sub==="simulacao"){ S.usuario.papel=UGE; ir("#/"); setTimeout(()=>tourAbrir(0),450); return; }
  ir("#/");
  let visto=false; try{ visto=localStorage.getItem(TUT.chaveVisto)==="1"; }catch(e){}
  if(!visto&&!Dados._demo.tut.zerado) setTimeout(()=>tourAbrir(0),500); }

/* ---------- ganchos na moldura (sem mexer no fluxo principal) ---------- */
const rotaTreino=()=>{ const m=/^#\/?(tutorial|simulacao)/.exec(location.hash); return m?m[1]:""; };
const _abrirNuvemOrig=abrirNuvem;
abrirNuvem=async function(sess){
  let sub=""; try{ sub=sessionStorage.getItem(TUT.chaveModo)||""; }catch(e){} if(sub==="1") sub="tutorial";
  const pedida=rotaTreino();
  if(pedida||sub){ S.usuario.nome=(sess.user&&sess.user.email)||"Equipe"; return tutEntrar(pedida||sub, pedida&&pedida!==sub?(pedida==="simulacao"?"nova":null):null); }
  return _abrirNuvemOrig(sess); };
const _topoOrig=topo;
topo=function(){
  if(S.modo!=="tutorial"){ _topoOrig();
    if(S.modo==="nuvem"){ const rp=$("#rodape-extra"); rp.insertAdjacentHTML("beforeend",`<a class="lk" href="#/tutorial">Abrir o tutorial</a><a class="lk" href="#/simulacao">Abrir a simulação</a>`); }
    return; }
  const m=$("#menu"), t=$("#topo-dir"), rp=$("#rodape-extra"), a=ROTA[0]||"", sim=TUT.sub==="simulacao";
  const sec=a===""||a==="projeto"?"carteira":["painel","sensibilidade","etiqueta","metodo"].includes(a)?"paineis":a==="como"?"glossario":"";
  m.innerHTML=[["#/","Carteira","carteira"],["#/painel","Painéis","paineis"],["#/como","Glossário","glossario"]].map(([h,x,k])=>`<a href="${h}"${sec===k?` aria-current="page"`:""}>${x}</a>`).join("");
  t.innerHTML=`<div class="tut-modos" role="group" aria-label="Forma de treino"><button type="button" data-acao="treino" data-v="tutorial" aria-pressed="${!sim}">Tutorial</button><button type="button" data-acao="treino" data-v="simulacao" aria-pressed="${sim}">Simulação</button></div>
   <label><span class="rot">Estou como</span> <select data-muda="papel" aria-label="Estou como">${PAPEIS.map(p=>`<option${p===S.usuario.papel?" selected":""}>${esc(p)}</option>`).join("")}</select></label>
   <button class="bt peq" data-acao="tour" data-v="${sim?simPassoAtual():0}">${sim?"Roteiro da simulação":"Tour guiado"}</button>
   <button class="bt discreto peq" data-acao="tutSair">${sim?"Sair da simulação":"Sair do tutorial"}</button>`;
  rp.innerHTML=sim?`<span>Simulação: nada vai para o banco.</span><button type="button" class="lk" data-acao="simRecomecar">Recomeçar a simulação</button>`
    :`<span>Carteira de treino: nada vai para o banco.</span><button type="button" class="lk" data-acao="tutRecomecar">Recomeçar com a avaliação</button><button type="button" class="lk" data-acao="tutZerar">Recomeçar do zero</button>`; };
/* no banco, um aviso de uma vez só apresenta o treino */
const _vInicioOrig=vInicio;
vInicio=function(M){ _vInicioOrig(M); let fechado=false; try{ fechado=localStorage.getItem("matriz.tutorial.avisoFechado2")==="1"; }catch(e){}
  if(S.modo==="nuvem"&&!fechado){ M.insertAdjacentHTML("afterbegin",`<div class="tut-convite"><div><b>Novo: tutorial e simulação.</b> Cinco Canvas reais (P04, P10, P21, N01 e N05) numa carteira de treino separada do banco. No tutorial, um tour guiado pelas nove etapas. Na simulação, você assume o papel de quem faz cada etapa, da abertura do ciclo ao registro.</div><div class="acoes"><a class="bt" href="#/tutorial">Abrir o tutorial</a><a class="bt sec" href="#/simulacao">Abrir a simulação</a><button class="bt discreto" data-acao="tutAvisoFechar">Agora não</button></div></div>`); } };

ACOES.tutAvisoFechar=()=>{ try{ localStorage.setItem("matriz.tutorial.avisoFechado2","1"); }catch(e){} render(); };
const limpaTreino=()=>{ try{ sessionStorage.removeItem(TUT.chaveModo); Object.values(TUT.chaves).forEach(k=>sessionStorage.removeItem(k)); }catch(e){} Dados._tut=false; };
ACOES.tutSair=async()=>{ tourFechar(); limpaTreino(); S.modo=null; S.vista.aba7=""; S.base={}; S.est={}; S.canvas={}; S.cenario=1; S.usuario.papel=UGE;
  if(Dados.sb){ const {data}=await Dados.sb.auth.getSession(); if(data&&data.session){ ir("#/"); return _abrirNuvemOrig(data.session); } }
  ir("#/"); render(); };
ACOES.treino=d=>{ if(d.v===TUT.sub) return; tutEntrar(d.v,d.v==="simulacao"?"nova":null); };
ACOES.tutRecomecar=()=>{ tutEntrar("tutorial","aval").then(()=>aviso("Tutorial recomeçado com a avaliação registrada")); };
ACOES.tutZerar=()=>{ tutEntrar("tutorial","zero").then(()=>aviso("Tutorial recomeçado do zero: os cinco Canvas aguardam a etapa 3")); };
ACOES.simRecomecar=()=>{ tutEntrar("simulacao","nova").then(()=>aviso("Simulação recomeçada: o ciclo ainda não abriu")); };
/* fora do treino, os botões de saída de sempre */
const _sairOrig=ACOES.sair;
ACOES.sair=async(d,el)=>{ limpaTreino(); return _sairOrig(d,el); };
window.addEventListener("hashchange",()=>{ const sub=rotaTreino(); if(!sub) return;
  if(S.modo==="tutorial"&&TUT.sub===sub){ ir("#/"); setTimeout(()=>tourAbrir(sub==="simulacao"?simPassoAtual():0),400); return; }
  if(Dados.sb) Dados.sb.auth.getSession().then(({data})=>{ if(data&&data.session) tutEntrar(sub,sub==="simulacao"?"nova":null); else aviso("Entre com o seu login para abrir o "+NOME_SUB[sub]+"."); });
  else aviso("O "+NOME_SUB[sub]+" precisa do login."); });

/* ---------- tour guiado (tutorial) ---------- */
/* cada passo: tela (h), o que destacar (q: seletor CSS, {t: texto, em: seletores onde procurar} ou uma lista, do mais ao menos específico),
   título, texto e, se for preciso, o que fazer antes (abrir: abre a dobra; fazer: muda a vista) */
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

/* ---------- simulação: cada etapa no papel de quem faz ---------- */
/* aplica a resposta da avaliação preliminar a uma etapa, para os projetos que estão nela */
const simReal=code=>(Dados._demo&&Dados._demo.real||{})[code]||{};
const simNaEtapa=n=>projetos().filter(c=>estacao(c)===n);
async function simAplica(n,partes){
  const L=simNaEtapa(n), feitos=[];
  for(const c of L){ const r=simReal(c.code), e=E(c.code); let mudou=false;
    partes.forEach(k=>{ if(r[k]!=null){ e[k]=clone(r[k]); mudou=true; } });
    if(!mudou) continue;
    (r.log||[]).filter(g=>g.etapa===n).forEach(g=>(e.log=e.log||[]).push({em:new Date().toISOString(),por:quem(),etapa:n,oque:g.oque}));
    await Dados.gravarProjeto(c.code,e); feitos.push(c); }
  return feitos; }
const listaCods=L=>L.map(c=>c.code).join(", ");
const SIM=[
  {h:"#/",q:".trilho",t:"Simulação: o ciclo 2027 do começo ao fim",papel:UGE,
   como:"Em cada passo você assume o papel de quem faz a etapa (o campo Estou como, no alto, muda sozinho). Você pode registrar as respostas na própria tela ou usar Fazer por mim, que aplica as respostas da avaliação preliminar da equipe. Os cinco Canvas ainda não foram enviados: o ciclo nem abriu."},
  {n:1,h:"#/etapa/1",antes:()=>{ S.vista.aba1="ciclo"; },q:['[data-acao="publicar"]',{t:"Regras publicadas",em:"p"}],t:"Abertura do ciclo",papel:UGE,
   como:"A Unidade de Gestão Estratégica revê as lições do ciclo anterior, define o calendário e a régua (pesos, faixas do farol, regra do teto) e publica as regras. A Diretoria Executiva fixa o teto de recurso novo. Sem regras publicadas, as áreas não preenchem o Canvas.",
   feito:()=>!!S.ciclo.publicadoEm,
   fazer:async()=>{ const c=clone(S.ciclo), em=new Date().toISOString(); c.publicadoEm=em; c.publicadoPor=quem(); c.historico=[...(c.historico||[]),{em,por:quem(),oque:"Regras publicadas."}]; S.ciclo=c; await Dados.gravarCiclo(c); R={}; return "Regras do ciclo 2027 publicadas. As áreas já podem enviar o Canvas."; }},
  {n:2,h:"#/etapa/2",q:[{t:"Cadastrar novo Canvas",em:"h2"}],t:"Canvas: a área propõe o projeto",papel:AREA,
   como:"A área que propõe preenche o Canvas pelo formulário (problema, meta com indicador, entregas, orçamento, pilares) ou revê o que já cadastrou, diz se o projeto é novo ou continuação e, se houver pedido político formal, pede a etiqueta à Diretoria Executiva. Depois envia o Canvas à Unidade de Gestão Estratégica.",
   feito:()=>!simNaEtapa(2).length,
   fazer:async()=>{ const L=simNaEtapa(2), em=new Date().toISOString(); for(const c of L){ const e=E(c.code); e.ficha={...(e.ficha||{}),enviada:true,enviadaEm:em}; (e.log=e.log||[]).push({em,por:quem(),etapa:2,oque:"Canvas enviado à Unidade de Gestão Estratégica."}); await Dados.gravarProjeto(c.code,e); }
     return "Canvas enviados: "+listaCods(L)+". Todos seguem para a elegibilidade."; }},
  {n:3,h:"#/etapa/3/N01",q:[{t:"Elegibilidade já registrada",em:"p"},{t:"1. O Canvas está completo?",em:"h3"}],t:"Elegibilidade: a porta de entrada",papel:UGE,
   como:"A Unidade de Gestão Estratégica responde quatro perguntas de sim ou não: o Canvas está completo, está no papel legal da Agência, repete a entrega de outro projeto, tem indicador ou plano de medição. Sem nota. A Unidade Jurídica dá parecer quando há dúvida legal. Na tela, o N01.",
   feito:()=>!simNaEtapa(3).length,
   fazer:async()=>{ const F=await simAplica(3,["porta"]); const sai=F.filter(c=>estacao(c)===8); return "Elegibilidade registrada para "+listaCods(F)+"."+(sai.length?" "+listaCods(sai)+" para aqui: sem indicador nem plano de medição, volta para reformular.":""); }},
  {n:4,h:"#/etapa/4/N05",q:[{t:"Resultado já registrado",em:"p"},".trabalho .bloco"],t:"Vínculo à Nova Indústria Brasil",papel:UGE,
   como:"A Unidade de Gestão Estratégica percorre a árvore da missão com as respostas do Canvas: em que frente o projeto atua, que elo da cadeia toca, se a solução é nacional. A nota de aderência (1, 3 ou 5) sai das respostas; ninguém a atribui. Na tela, o N05.",
   feito:()=>!simNaEtapa(4).length,
   fazer:async()=>{ const F=await simAplica(4,["arvore","abdi"]); const sai=F.filter(c=>estacao(c)===8); return "Árvore registrada para "+listaCods(F)+"."+(sai.length?" "+listaCods(sai)+": não se insere na missão, volta para reformular.":"")+" O P04 sai aderente prioritário."; }},
  {n:5,h:"#/etapa/5/P04",q:[{t:"As duas leituras",em:"h2"},".trabalho .bloco"],t:"Pontuação: duas leituras independentes",papel:UGE,
   como:"Dois analistas da Unidade de Gestão Estratégica dão, cada um sem ver o outro, notas de 1 a 5 para resultados medidos, escala e articulação e Indústria 5.0. Se diferem em 2 pontos ou mais, conciliam. O valor é a média das quatro notas, com a aderência da árvore. Na tela, o P04.",
   feito:()=>!simNaEtapa(5).length,
   fazer:async()=>{ const F=await simAplica(5,["leituras"]); return "Duas leituras registradas para "+listaCods(F)+". O P04 chega a 4,38, o maior valor da carteira."; }},
  {n:6,h:"#/etapa/6/P04",q:[{t:"Instrumento",em:"h3"}],t:"Farol: o projeto consegue andar?",papel:SUPX,
   como:"A Superintendência Executiva responde quatro perguntas com fatos de orçamento e contratos: instrumento, execução histórica, dependências e prazo, e confirma o custo. O farol fica fora da nota: verde segue, amarelo segue com condição, vermelho trava. Na tela, o P04.",
   feito:()=>!simNaEtapa(6).length,
   fazer:async()=>{ const F=await simAplica(6,["farol"]); return "Farol registrado para "+listaCods(F)+". P04 e P10 ficam amarelos; P21, verde."; }},
  {n:7,h:"#/etapa/7",q:['.linha-teto','.conta'],t:"Portfólio: até onde o dinheiro alcança",papel:UGE,
   como:"A Unidade de Gestão Estratégica não responde nada aqui: a matriz ordena os projetos pelo valor, aplica o teto e sugere uma saída para cada um. Na simulação, o teto de recurso novo publicado nas regras é de R$ 50 milhões: o P04 e o P10 pedem R$ 17 milhões juntos e os dois ficam acima da linha."},
  {n:8,h:"#/etapa/8",q:[{t:"Decididos",em:"h2"},{t:"A decidir",em:"h2"}],t:"Decisão da Diretoria Executiva",papel:DIRX,
   como:"A Diretoria Executiva vê cada sugestão e segue ou decide diferente, com motivo obrigatório. A decisão vai para o registro do projeto e a lista do Conselho Deliberativo, que aprova o Plano de Ação. Fazer por mim segue todas as sugestões.",
   feito:()=>!rec().linhas.filter(l=>l.saida&&!E(l.code).decisao).length,
   fazer:async()=>{ const L=rec().linhas.filter(l=>l.saida&&!E(l.code).decisao), em=new Date().toISOString();
     for(const l of L){ const e=E(l.code); e.decisao={tipo:"seguir",saida:l.saida,sugestao:l.saida,motivo:"",fronteira:!!l.fronteira,por:quem(),em}; (e.log=e.log||[]).push({em,por:quem(),etapa:8,oque:"Decisão: sugestão confirmada ("+rotSaida(l.saida).toLowerCase()+")."}); await Dados.gravarProjeto(l.code,e); }
     return "Decisões registradas: "+L.map(l=>l.code+" ("+rotSaida(l.saida).toLowerCase()+")").join(", ")+"."; }},
  {n:9,h:"#/projeto/P04",q:[{t:"Registro",em:"h2"}],t:"Registro e revisão",papel:UGE,
   como:"Cada passo ficou registrado no percurso do projeto: o que foi respondido, por quem e quando. A Unidade de Gestão Estratégica acompanha a execução e revê as notas no meio do ciclo; a Unidade de Auditoria confere uma amostra sorteada. As lições abrem o ciclo seguinte."},
  {h:"#/",q:".pg-fatos",t:"Fim da simulação",papel:UGE,
   como:"Os cinco Canvas percorreram as nove etapas: P04 e P10 priorizados dentro do teto de R$ 50 milhões, P21 mantido sem recurso novo, N01 e N05 devolvidos para reformular. Para repetir, use Recomeçar a simulação, no rodapé. Para ver a carteira já avaliada, troque para Tutorial."}
];
/* o passo em que a simulação está: o primeiro ainda por fazer */
function simPassoAtual(){ if(S.modo!=="tutorial"||TUT.sub!=="simulacao") return 0; const i=SIM.findIndex(p=>p.feito&&!p.feito()); return i<0?SIM.length-1:i; }
ACOES.simFazer=async()=>{ const p=SIM[TUT.passo]; if(!p||!p.fazer) return; const b=document.querySelector('[data-acao="simFazer"]'); if(b) b.disabled=true;
  try{ TUT.res=await p.fazer(); }catch(e){ console.error(e); TUT.res="Não foi possível registrar. Tente de novo."; }
  _rec=null; render(); tourAbrir(TUT.passo,true); };

const GUIA=()=>TUT.sub==="simulacao"?SIM:TOUR;
const tourRaiz=()=>{ let r=$("#tour"); if(!r){ document.body.insertAdjacentHTML("beforeend",`<div id="tour" class="tour" hidden><div class="tour-foco"></div><svg class="tour-seta" aria-hidden="true"><defs><marker id="tour-ponta" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z"/></marker></defs><line/></svg><div class="tour-cartao" role="dialog" aria-modal="false" aria-labelledby="tour-tit"></div></div>`); r=$("#tour"); } return r; };
function tourAcha(q){
  if(!q) return null; if(Array.isArray(q)){ for(const x of q){ const el=tourAcha(x); if(el) return el; } return null; }
  if(typeof q==="string"){ const el=document.querySelector(q); return el&&el.offsetParent!==null?el:null; }
  const L=[...document.querySelectorAll(q.em||"h1,h2,h3,p,b,span,button,a,summary")].filter(e=>e.textContent.trim().startsWith(q.t)&&e.offsetParent!==null);
  return L[0]||null; }
/* fica: mantém o resultado de "Fazer por mim" no cartão */
async function tourAbrir(i,fica){
  i=+i||0; if(S.modo!=="tutorial"){ aviso("O roteiro funciona no tutorial e na simulação."); return; }
  if(!fica) TUT.res=""; const G=GUIA(), sim=G===SIM;
  TUT.passo=i; const p=G[i], raiz=tourRaiz(); raiz.hidden=false; raiz.classList.add("vai");
  if(sim&&p.papel&&S.usuario.papel!==p.papel){ S.usuario.papel=p.papel; }
  const alvo=p.h.replace(/^#\/?/,""), atual=location.hash.replace(/^#\/?/,"");
  if(p.antes) p.antes(); if(p.fazer&&!sim) p.fazer();
  if(alvo!==atual) ir(p.h); else render();
  let el=null; for(let k=0;k<25;k++){ await new Promise(r=>setTimeout(r,80)); el=tourAcha(p.q); if(el||!p.q) break; }
  if(TUT.passo!==i) return;
  if(p.abrir&&el){ const d=el.parentElement&&el.parentElement.querySelector(p.abrir)||document.querySelector(p.abrir); const det=d&&d.closest("details"); if(det&&!det.open) det.open=true; }
  TUT.el=el; if(el) el.scrollIntoView({block:"center",behavior:"instant"});
  const c=raiz.querySelector(".tour-cartao"), feito=sim&&p.feito?p.feito():false, e=p.n?ETAPAS[p.n-1]:null;
  const corpo=sim?`${e?`<p class="tour-etapa">Etapa ${p.n} de 9</p>`:""}<h2 id="tour-tit">${esc(p.t)}</h2>
      <p class="tour-papel"><span class="rot">Você está como</span> <b>${esc(p.papel)}</b></p>
      ${e?`<dl class="tour-dl"><dt>Quem faz</dt><dd>${esc(e.faz)}</dd><dt>Entra</dt><dd>${esc(e.entra)}</dd><dt>Sai</dt><dd>${esc(e.sai)}</dd></dl>`:""}
      <p>${esc(p.como)}</p>
      ${TUT.res?`<p class="nota ok tour-res">${esc(TUT.res)}</p>`:feito&&p.fazer?`<p class="nota ok tour-res">Etapa feita. Siga para a próxima.</p>`:""}`
    :`<h2 id="tour-tit">${esc(p.t)}</h2><p>${esc(p.x)}</p>${p.q&&!el?`<p class="meta">Este passo não aparece agora, talvez porque a carteira foi recomeçada do zero.</p>`:""}`;
  const faz=sim&&p.fazer&&!feito?`<button class="bt peq" data-acao="simFazer">Fazer por mim</button>`:"";
  c.innerHTML=`<p class="tour-num"><span>${i+1}</span> de ${G.length}</p>${corpo}
    <div class="acoes">${i>0?`<button class="bt discreto peq" data-acao="tour" data-v="${i-1}">Anterior</button>`:""}${faz}${i<G.length-1?`<button class="bt ${faz?"sec ":""}peq" data-acao="tour" data-v="${i+1}">${faz?"Pular":"Próximo"}</button>`:`<button class="bt peq" data-acao="tourFim">Concluir</button>`}<button class="bt discreto peq" data-acao="tourFim">Fechar</button></div>`;
  c.classList.toggle("sim",sim);
  raiz.classList.remove("vai"); tourDesenha(); c.querySelector(".acoes .bt:not(.discreto)")?.focus({preventScroll:true}); }
function tourDesenha(){
  const raiz=$("#tour"); if(!raiz||raiz.hidden) return;
  const foco=raiz.querySelector(".tour-foco"), c=raiz.querySelector(".tour-cartao"), ln=raiz.querySelector(".tour-seta line"), W=innerWidth, H=innerHeight, m=16;
  const el=TUT.el&&document.contains(TUT.el)?TUT.el:null;
  if(!el){ foco.style.cssText=`left:${W/2}px;top:${H/2}px;width:0;height:0;border-width:0`; c.style.left=Math.max(m,(W-c.offsetWidth)/2)+"px"; c.style.top=Math.max(m,(H-c.offsetHeight)/2)+"px"; ["x1","x2","y1","y2"].forEach(k=>ln.setAttribute(k,0)); return; }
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
function tourFechar(){ const r=$("#tour"); if(r) r.hidden=true; TUT.passo=-1; TUT.el=null; TUT.res=""; }
ACOES.tour=d=>tourAbrir(d.v);
ACOES.tourFim=()=>{ const sim=TUT.sub==="simulacao"; tourFechar(); try{ localStorage.setItem(sim?TUT.chaveSimVisto:TUT.chaveVisto,"1"); }catch(e){} };
addEventListener("resize",tourDesenha); addEventListener("scroll",tourDesenha,{passive:true});
document.addEventListener("keydown",ev=>{ if(TUT.passo<0||/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return; const n=GUIA().length;
  if(ev.key==="Escape") ACOES.tourFim(); else if(ev.key==="ArrowRight"&&TUT.passo<n-1) tourAbrir(TUT.passo+1); else if(ev.key==="ArrowLeft"&&TUT.passo>0) tourAbrir(TUT.passo-1); });
/* a tela se redesenha a cada clique: o destaque segue o elemento que está agora na página */
const _renderOrig=render;
render=function(){ _renderOrig(); if(TUT.passo>=0&&S.modo==="tutorial"){ const p=GUIA()[TUT.passo]; const el=p&&tourAcha(p.q); if(el) TUT.el=el; requestAnimationFrame(tourDesenha); } };

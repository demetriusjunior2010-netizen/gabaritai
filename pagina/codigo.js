/* Treino de código: aparece nos cursos em que a prova pede ou aproveita programação (C.cod).
   Problemas criados pela IA e conferidos aqui, editor, correção automática, programas livres e simulado de programação.
   Tudo fica na lista "codigo" do curso: k "p" é problema, "j" é programa livre e "s" é simulado. */
/* ---------- o Python, em rodar.js ---------- */
const Py=(()=>{let w=null,n=0,fila=Promise.resolve(),atual=null,liga_=null;const p={est:""};
  const muda=e=>{p.est=e;const s=$("kpy");if(s)s.innerHTML=vPy()};
  const fim=()=>{w?.terminate();w=null;liga_=null};
  p.liga=()=>liga_||=new Promise((ok,no)=>{if(p.est!="velho")muda("ligando");
    const falha=(e,velho)=>{fim();muda(velho?"velho":"falha");no({code:velho?"velho":"python",m:e})};
    try{w=new Worker("rodar.js")}catch(e){return falha(String(e))}
    w.onerror=e=>{falha(e.message||"");atual?.({code:"python"})};
    w.onmessage=({data:d})=>{if(d.t=="pronto"){muda("pronto");ok()}else if(d.t=="falha")falha(d.m,d.velho);else atual?.(null,d)}});
  /* lim conta só o tempo do programa; ele é parado se passar. */
  const um=async(q,lim)=>{await p.liga();const id=++n;return new Promise((ok,no)=>{let t=setTimeout(()=>para({code:"python"}),45000);
      const sai=()=>{clearTimeout(t);atual=null;p.para=null},para=e=>{sai();fim();muda("");p.liga().catch(()=>{});no(e)};
      p.para=()=>para({code:"parou"});
      atual=(e,d)=>{if(e){sai();return no(e)}if(d.id!=id)return;
        if(d.t=="ini"){clearTimeout(t);t=setTimeout(()=>{sai();fim();muda("");p.liga().catch(()=>{});ok({saida:"",erro:{tipo:"Tempo"},ms:lim})},lim)}
        if(d.t=="fim"){sai();ok(d)}if(d.t=="quebrou"){sai();no({code:"python",m:d.m})}};
      w.postMessage({...q,id})})};
  p.roda=(q,lim=5000)=>{const r=fila.then(()=>um(q,lim));fila=r.catch(()=>{});return r};
  return p})();
const VELHO=()=>self.APP?"Para rodar Python, o seu Android precisa atualizar uma peça. Abra a Play Store, procure por \"Android System WebView\" e toque em Atualizar. Faça o mesmo com o Chrome. Depois feche e abra este app.":"Para rodar Python, atualize o seu navegador.";
const vPy=()=>Py.est=="velho"?`<p class="warn" role="alert">${VELHO()}</p>`:Py.est=="falha"?`<p class="warn" role="alert">O Python não ligou. Feche o app, abra de novo e tente outra vez.</p>`:Py.est=="ligando"?gotas("Ligando o Python…"):"";
const errPy=e=>e?.code=="velho"?VELHO():e?.code=="parou"?"Você parou o programa.":e?.code=="python"?"O Python parou. Toque para tentar de novo.":msg(e).replace("As questões vieram","O problema veio");
/* ---------- que curso tem código ---------- */
const PROGR=/programa[çc][ãa]o|programador|algoritm|python|l[óo]gica de prog|estruturas? de dados|computa[çc][ãa]o|\bc[óo]digo\b(?! (penal|civil|de|tribut|processo))|\bjava\b|javascript|c\+\+/i,OLIMP=/\bOBI\b|olimp[íi]ada brasileira de inform|maratona de prog|\bICPC\b|programa[çc][ãa]o competitiva/i;
const semAc=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
/* Lê a resposta da IA sobre o tipo da prova e marca as matérias que se treinam programando. */
function limpaCod(o,mats,nome){let p=o&&typeof o=="object"&&["prova","parte","apoio"].includes(o.modo)?{modo:o.modo,min:num(o.minutos,30,360,120)}:null;
  if(!p&&OLIMP.test(nome))p={modo:"prova",min:120};if(!p&&PROGR.test(nome))p={modo:"apoio",min:120};if(!p)return null;
  const l=(Array.isArray(o?.materias)?o.materias:[]).map(semAc);let q=mats.filter(m=>l.includes(semAc(m.n)));if(!q.length)q=mats.filter(m=>PROGR.test(m.n)||m.t.some(t=>PROGR.test(t.n)));if(!q.length&&p.modo=="prova")q=mats;
  q.forEach(m=>m.c=true);return p}
const pareceCod=()=>C.doc&&!C.doc.cod&&(PROGR.test(C.prova)||OLIMP.test(C.prova)||MATERIAS.some(m=>PROGR.test(m.n)));
function ligaCod(on){const x=C.doc,mats=x.mats.map(m=>({...m}));const cod=on?x.cod?{...x.cod,off:false}:limpaCod({modo:OLIMP.test(x.prova)?"prova":"apoio"},mats,x.prova):{...x.cod,off:true};
  const doc={...x,cod,mats};MEUS[x.id]=doc;grava("cursos",x.id,doc);veste(daIA(doc))}
const vLigaCod=()=>`<section class="g"><h2>Treino de código</h2><p class="m" style="margin-top:8px">${C.cod?"Este curso tem a aba Código, com editor, Python e problemas corrigidos na hora.":"Liga a aba Código neste curso: editor, Python que roda sem internet e problemas corrigidos na hora."}</p><button class="b ${C.cod?"o":""}" data-a="kliga">${C.cod?"Desligar neste curso":"Ligar neste curso"}</button></section>`;
/* ---------- editor ---------- */
const KW=new Set("False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case".split(" ")),BI=new Set("print input int float str bool list dict set tuple range len sum min max sorted reversed enumerate zip map filter abs round open any all chr ord divmod pow type isinstance bin hex".split(" "));
const RX=/(#[^\n]*)|([rbfuRBFU]{0,2}(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(\b\d[\d_.]*\b)|([A-Za-z_\u00c0-\u024f][\w\u00c0-\u024f]*)/g;
const cores=c=>{let h="",i=0;c.replace(RX,(m,a,s,n,p,pos)=>{h+=esc(c.slice(i,pos));i=pos+m.length;const k=a?"kc":s?"ks":n?"kn":KW.has(p)?"kk":BI.has(p)?"kb":"";h+=k?`<i class="${k}">${esc(m)}</i>`:esc(m);return m});return h+esc(c.slice(i))};
const TEC=[["⇥","    ","recuo"],[":",":"],["(","("],[")",")"],["[","["],["]","]"],["\"","\""],["'","'"],["=","="],["<","<"],[">",">"],["+","+"],["-","-"],["*","*"],["/","/"],["%","%"],[",",","],["_","_"],["#","#"],["{","{"],["}","}"]];
const edt={};let edT=0,edK="",marca={};
const nums=(c,k)=>c.split("\n").map((_,i)=>marca[k]==i+1?`<b>${i+1}</b>`:i+1).join("\n");
const codDe=k=>edt[k]??D.codigo[k]?.cod??"";
const vEd=k=>{const c=codDe(k);return`<div class="ed"><pre class="nl" aria-hidden="true">${nums(c,k)}</pre><div class="cx"><div><pre class="hl" aria-hidden="true">${cores(c)}\n</pre><textarea id="kod" data-k="${k}" aria-label="Seu programa em Python" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="20000">\n${esc(c)}</textarea></div></div></div>
<div class="tec" role="group" aria-label="Símbolos">${TEC.map(([n,,r],i)=>`<button type="button" data-a="ktec" data-i="${i}" aria-label="${r||n}">${esc(n)}</button>`).join("")}</div>`};
function pintaEd(t){const k=t.dataset.k,e=t.closest(".ed");e.querySelector(".hl").innerHTML=cores(t.value)+"\n";e.querySelector(".nl").innerHTML=nums(t.value,k)}
function mudou(t){const k=t.dataset.k;edt[k]=t.value;if(marca[k])delete marca[k];pintaEd(t);edK=k;clearTimeout(edT);edT=setTimeout(guardaCod,900)}
function guardaCod(){clearTimeout(edT);const k=edK;edK="";if(k&&C&&pronto&&D.codigo[k]&&edt[k]!=null&&D.codigo[k].cod!==edt[k])put("codigo",k,{...D.codigo[k],cod:edt[k],d:Date.now()})}
function poeNoEd(s){const t=$("kod");if(!t)return;t.focus();t.setRangeText(s,t.selectionStart,t.selectionEnd,"end");mudou(t)}
document.addEventListener("input",e=>{const t=e.target;if(t.id!="kod")return;let p=t.selectionStart;
  const v=t.value.replace(/[\u201c\u201d]/g,'"').replace(/[\u2018\u2019]/g,"'").replace(/\u00a0/g," ");if(v!=t.value){t.value=v;t.setSelectionRange(p,p)}
  if((e.inputType=="insertLineBreak"||e.inputType=="insertParagraph"||e.data=="\n")&&v[p-1]=="\n"){const l=v.slice(v.lastIndexOf("\n",p-2)+1,p-1),r=l.match(/^ */)[0]+(/:\s*(#.*)?$/.test(l)?"    ":"");if(r)t.setRangeText(r,p,p,"end")}
  mudou(t)});
document.addEventListener("keydown",e=>{const t=e.target;if(t.id!="kod")return;if(e.key=="Escape")t.blur();
  if(e.key=="Tab"&&!e.shiftKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();poeNoEd("    ")}});
/* Com o teclado do celular aberto, a barra de abas dá lugar ao programa. */
for(const n of["focusin","focusout"])document.addEventListener(n,e=>{if(e.target.id=="kod")document.documentElement.classList.toggle("digita",n=="focusin")});
addEventListener("hashchange",()=>document.documentElement.classList.remove("digita"));
/* Apagar no recuo tira um nível inteiro. */
document.addEventListener("beforeinput",e=>{const t=e.target;if(t.id!="kod"||e.inputType!="deleteContentBackward"||!e.cancelable)return;const p=t.selectionStart;if(p!=t.selectionEnd)return;
  const l=t.value.slice(t.value.lastIndexOf("\n",p-1)+1,p);if(/^( {4})+$/.test(l)){e.preventDefault();t.setRangeText("",p-4,p,"end");mudou(t)}});
/* A barra de símbolos não tira o foco do editor, então o teclado não fecha. */
document.addEventListener("pointerdown",e=>{if(e.target.closest?.(".tec"))e.preventDefault()});document.addEventListener("mousedown",e=>{if(e.target.closest?.(".tec"))e.preventDefault()});
addEventListener("visibilitychange",()=>{if(edK)guardaCod()});
addEventListener("hashchange",()=>{if(edK)guardaCod();for(const k in resK)if(!resK[k].roda)delete resK[k];marca={};clearInterval(relT)});
/* ---------- erros em português ---------- */
const KERRO={Tempo:"O programa demorou demais e foi parado. Procure um laço que nunca termina ou um jeito com menos passos.",SaidaDemais:"O programa escreveu texto demais. Procure um print dentro de um laço que não termina.",
  SyntaxError:"O Python não entendeu esta linha. Veja se falta dois-pontos, parêntese ou aspas, nela ou na linha de cima.",IndentationError:"O recuo está errado. As linhas de dentro de um if, for, while ou def ficam 4 espaços para a direita.",TabError:"O recuo mistura tab com espaços. Use só espaços.",
  NameError:"Você usou um nome que ainda não existe. Confira a grafia e se a variável foi criada antes.",UnboundLocalError:"A variável foi usada dentro da função antes de receber um valor.",TypeError:"Você misturou tipos que não combinam, como texto com número. O input() devolve texto: use int() para virar número.",
  ValueError:"Um valor não pôde ser convertido. Se a linha tem vários números, use input().split().",IndexError:"Você pediu uma posição que a lista não tem. A última é len(lista) - 1.",KeyError:"O dicionário não tem essa chave.",ZeroDivisionError:"Houve uma divisão por zero.",
  EOFError:"O programa pediu mais entrada do que existe. Confira quantas linhas o enunciado manda ler.",RecursionError:"A função chamou a si mesma vezes demais. Confira a condição de parada.",AttributeError:"Este valor não tem essa função. Confira o nome e o tipo.",ModuleNotFoundError:"Este módulo não vem no app. Os da biblioteca padrão, como math e collections, funcionam.",MemoryError:"O programa usou memória demais.",AssertionError:"Um assert do programa falhou."};
const vErro=e=>`<div class="x"><strong>${e.tipo=="Tempo"?"Tempo esgotado":e.tipo=="SaidaDemais"?"Texto demais":e.linha?`Erro na linha ${e.linha}`:"Erro"}.</strong> ${KERRO[e.tipo]||"O programa parou no meio."}${e.msg?`<br><span class="m s mono">${esc(e.tipo+": "+e.msg)}</span>`:""}</div>`;
/* ---------- correção ---------- */
const limpaS=s=>String(s).replace(/\r/g,"").split("\n").map(l=>l.replace(/\s+$/,"")).join("\n").replace(/\n+$/,""),igual=(a,b)=>limpaS(a)==limpaS(b);
async function julga(p,cod,soEx,passo){const l=soEx?p.testes.slice(0,p.ex):p.testes,r=[],tot=l.length+(!soEx&&p.big?1:0);
  for(const[i,t]of l.entries()){passo?.(i+1,tot);const o=await Py.roda({cod,ent:t.i});r.push({ok:!o.erro&&igual(o.saida,t.o),saida:o.saida.slice(0,3000),erro:o.erro,ms:o.ms});
    if(o.erro&&/^(Tempo|SaidaDemais|SyntaxError|IndentationError|TabError)$/.test(o.erro.tipo))break}
  const ac=r.filter(x=>x.ok).length,peq=p.big?60:100;let big=null;
  if(!soEx&&p.big&&ac==l.length){passo?.(tot,tot);const o=await Py.roda({cod,ger:p.big.ger,ref:p.big.ref},8000);big={ok:!o.erro&&igual(o.saida,o.esp),erro:o.erro}}
  return{r,big,tot:l.length,ac,soEx,pts:soEx?null:Math.floor(peq*ac/l.length)+(big?.ok?40:0)}}
const resK={},ocupado=k=>resK[k]?.roda;
function pintaRes(k){const e=$("kres");if(!e||e.dataset.k!=k)return draw();e.innerHTML=vRes(k);document.querySelectorAll("[data-kk]").forEach(b=>b.disabled=!!ocupado(k));const t=$("kod");if(t)pintaEd(t)}
function vRes(k){const x=resK[k],p=D.codigo[k];if(!x)return"";if(x.roda)return`<div class="bl">${gotas(`<span id="kpasso">${x.passo||"Rodando…"}</span>`)}<button class="b o" style="margin-top:12px" data-a="kpara">Parar</button></div>`;
  if(x.falha)return`<p class="warn" role="alert">${esc(x.falha)}</p>`;
  if(x.livre)return`<div class="bl"><b>Saída</b><pre class="tela">${esc(x.livre.saida.slice(0,6000))||" "}</pre>${x.livre.erro?vErro(x.livre.erro):""}</div>`;
  const j=x.j,bad=j.r.findIndex(r=>!r.ok),f=j.r[bad],t=p.testes[bad],ex=bad<p.ex;
  return`<div class="bl" role="status">${j.soEx?`<h2>${bad<0?"Os exemplos deram certo":"Ainda não"}</h2>${bad<0?`<p style="margin-top:8px">Agora toque em Enviar para corrigir com todos os testes.</p>`:""}`:`<div class="res"><div><div class="nota">${j.pts}</div><p class="m" style="margin:4px 0 0">de 100 pontos</p></div>${broto(j.pts==100,1)}</div><p style="margin-top:10px">${j.pts==100?p.viu?"Certo. Como você viu a solução antes, este não conta para o nível.":x.subiu?`Certo, e você passou para o nível ${NIV[Math.min(2,x.subiu)]}.`:x.dominou?"Certo. Você dominou este assunto no nível da prova.":"Certo em todos os testes.":j.big&&!j.big.ok?j.big.erro?.tipo=="Tempo"?"A resposta está certa, mas o programa é lento para entradas grandes. Pense em um jeito com menos passos.":"Passou nos testes pequenos e falhou no grande.":`Passou em ${j.ac} de ${j.tot} testes.`}</p>`}
${f?`${ex?`<b class="rot">Exemplo ${bad+1}</b><div class="io"><div><span class="m s">Entrada</span><pre>${esc(t.i)}</pre></div><div><span class="m s">Saída certa</span><pre>${esc(t.o)}</pre></div></div>${f.erro&&!f.saida?"":`<span class="m s">A sua saída</span><pre class="tela">${esc(f.saida)||" "}</pre>`}`:`<p class="m">Falhou no teste ${bad+1}, que fica escondido. Pense nos casos extremos: o menor valor, valores iguais, zero.</p>`}${f.erro?vErro(f.erro):""}`:""}</div>`}
async function corrigeCod(k,soEx){if(ocupado(k))return;guardaCod();const p=D.codigo[k],cod=codDe(k),e0=E;if(!cod.trim()){resK[k]={falha:"Escreva o seu programa antes."};return pintaRes(k)}
  resK[k]={roda:1};delete marca[k];pintaRes(k);const passo=(i,n)=>{const t=resK[k].passo=`Teste ${i} de ${n}`,e=$("kpasso");if(e)e.textContent=t};
  try{const j=await julga(p,cod,soEx,passo);if(E!=e0)return;const x=resK[k]={j},f=j.r.find(r=>!r.ok);if(f?.erro?.linha)marca[k]=f.erro.linha;
    if(!soEx){const a=D.codigo[k];put("codigo",k,{...a,cod:codDe(k),pts:Math.max(a.pts||0,j.pts),env:(a.env||0)+1,d:Date.now(),...(j.pts==100&&!a.ok?{ok:Date.now()}:{})});
      if(j.pts==100&&!a.ok&&!a.viu)conta(a,x);if(a.s)pontuaSim(a.s,k,j.pts)}}
  catch(e){if(E!=e0)return;resK[k]={falha:errPy(e)}}
  pintaRes(k);$("kres")?.scrollIntoView({block:"nearest"});if(resK[k]?.j&&!soEx)$("kdep")&&($("kdep").innerHTML=vDepois(k))}
/* Cada nível pede dois problemas com 100 pontos, sem ver a solução. */
const PRANIVEL=2,jaNivel=s=>s.cod?.n==s.niv?s.cod.q:0;
function conta(p,x){if(!p.t||!top_(p.t))return;const s=st(p.t);if(s.niv>2||p.n!=s.niv)return;const q=jaNivel(s)+1;
  if(q<PRANIVEL)put("topicos",p.t,{...s,cod:{n:s.niv,q}});else{put("topicos",p.t,{...s,niv:s.niv+1,cod:{n:s.niv+1,q:0}});if(s.niv==2)x.dominou=1;else x.subiu=s.niv+1}}
/* ---------- a IA cria, o app confere: só passa se duas soluções diferentes derem a mesma resposta ---------- */
const CODFMT="Quando mostrar código, use Python 3 em bloco, começando com ```python em uma linha e terminando com ``` em outra. Use só a biblioteca padrão.";
const FACIL=["iniciante: um passo só, com 1 ou 2 ideias, entrada curta","intermediário: junta 2 ou 3 ideias e exige cuidado com casos extremos","nível da prova: exige escolher um bom algoritmo, e a solução ingênua fica lenta para entradas grandes"];
const src=(s,n=6000)=>typeof s=="string"?s.replace(/^\s*```\w*\n|\n?```\s*$/g,"").replace(/\r/g,"").slice(0,n):"",pre=(s,n)=>typeof s=="string"?s.replace(/\r/g,"").trim().slice(0,n):"";
async function criaUm(t,n,ctl,diz){const s=await sample;if(!s)throw{code:"sampling_disabled"};let falhou="";
  for(let vez=0;vez<2;vez++){diz(vez?"O primeiro veio com erro. Criando outro":"Escrevendo o enunciado");
    const ja=Object.values(D.codigo).filter(p=>p.k=="p"&&p.tit).map(p=>p.tit).slice(-25);
    const o=await s.json(`Crie um problema de programação inédito, em português do Brasil, para um estudante ${PERFIL_ALUNO}
Assunto que ele treina: ${t.n} (${t.m.n}).${t.d[2]?.length?" Pontos: "+t.d[2].join(" "):""}
Dificuldade: ${FACIL[n]}. O problema tem que precisar deste assunto, e não de assuntos mais avançados.
O programa lê da entrada padrão com input() e escreve com print(). A saída é uma só para cada entrada: se houver empate ou várias respostas, diga qual vale. Use uma situação concreta e curta. Não diga que caiu em prova nenhuma.${ja.length?"\nNão repita a ideia destes: "+ja.join("; "):""}${falhou?"\nNa tentativa anterior houve este erro, então confira melhor: "+falhou:""}
Resolva de dois jeitos diferentes em Python 3, só com a biblioteca padrão, e teste os dois mentalmente antes de responder.
Responda só com um objeto JSON:
{"titulo":"até 40 letras","enunciado":"a história e o que se pede, em até 120 palavras","entrada":"o que vem em cada linha","saida":"o que imprimir","restricoes":"limites de cada valor","solucao":"programa Python completo e eficiente, com comentários curtos em português","bruta":"outro programa Python completo, por outro caminho e o mais direto possível","entradas":["8 a 12 entradas completas de teste, pequenas; as 2 primeiras são os exemplos do enunciado; inclua casos extremos dentro dos limites"],"gerador":${n?'"programa Python que imprime uma entrada grande, perto do limite máximo, com números sorteados"':"null"}}`,{cache:false,signal:ctl.signal,modelTier:"complex"});
    const sol=src(o?.solucao),br=src(o?.bruta),ger_=src(o?.gerador),es=[...new Set((Array.isArray(o?.entradas)?o.entradas:[]).map(e=>pre(e,2000)).filter(Boolean))].slice(0,14),p={tit:txt(o?.titulo,60),e:pre(o?.enunciado,2500),ent:pre(o?.entrada,900),sai:pre(o?.saida,900),res:pre(o?.restricoes,600)};
    if(!p.tit||!p.e||!sol||!br||es.length<5){falhou="faltaram campos ou entradas de teste";continue}
    const ts=[];let bad=0,lento=0;
    for(const[i,e]of es.entries()){if(ctl.signal.aborted)throw{code:"cancelled"};diz(`Conferindo o teste ${i+1} de ${es.length}`);
      const a=await Py.roda({cod:sol,ent:e}),b=await Py.roda({cod:br,ent:e});
      if(a.erro||b.erro||!limpaS(a.saida)||a.saida.length>4000||!igual(a.saida,b.saida)){bad++;falhou=a.erro?`a solução deu ${a.erro.tipo}: ${a.erro.msg||""}`:b.erro?`a segunda solução deu ${b.erro.tipo}: ${b.erro.msg||""}`:"as duas soluções deram respostas diferentes para a entrada "+JSON.stringify(e.slice(0,120));if([a,b].some(z=>z.erro?.tipo=="Tempo")&&++lento>1)break;continue}
      ts.push({i:e,o:limpaS(a.saida)})}
    if(ts.length<5||bad>2||new Set(ts.map(x=>x.o)).size<2){falhou=falhou||"as saídas dos testes são todas iguais";continue}
    let big=null;if(n&&ger_){diz("Conferindo o teste grande");try{const g=await Py.roda({cod:sol,ger:ger_,ref:sol},3000);if(!g.erro&&limpaS(g.esp))big={ger:ger_,ref:sol}}catch(e){if(e?.code=="velho")throw e}}
    return{k:"p",t:t.id,n,...p,sol,testes:ts,ex:Math.min(2,ts.length),big,cod:"",ini:Date.now()}}
  throw{code:"problema"}}
async function novoProb(id){if(ger&&!ger.err)return;const t=top_(id),n=Math.min(st(id).niv,2),ctl=new AbortController(),g=ger={k:"cod"+id,ctl,err:"",tit:"A IA está criando o problema",txt:"Ligando o Python"},e0=E;draw();
  const diz=x=>{g.txt=x+"…";const e=$("gp");if(e&&ger==g)e.textContent=g.txt};
  try{await Py.liga();const p=await criaUm(t,n,ctl,diz);if(E!=e0)return;const k="p"+Date.now().toString(36);put("codigo",k,p);ger=null;if(rota()=="t-"+id||rota()=="codigo")return ir("c-"+k)}
  catch(e){if(E!=e0||e?.code=="trocou")return;ger=e?.code=="cancelled"||ctl.signal.aborted?null:{k:"cod"+id,err:e?.code=="problema"?"A IA errou duas vezes ao montar o problema. Toque para tentar de novo.":errPy(e)}}
  if(E==e0)draw()}
/* ---------- telas ---------- */
const probs=f=>Object.entries(D.codigo).filter(([,p])=>p.k=="p"&&!p.s&&(!f||f(p))).sort((a,b)=>b[1].ini-a[1].ini);
const vLinhas=(l,sub)=>`<div class="li pf">${l.map(([k,p])=>`<button data-go="c-${k}"><span class="m s">${dm(p.ini)}</span><span><b>${esc(p.tit)}</b><span class="m s">${sub(p)}</span></span><span class="pt">${p.pts??"–"}</span></button>`).join("")}</div>`;
function vCodTopico(t){if(Py.est=="")Py.liga().catch(()=>{});const s=st(t.id),n=Math.min(s.niv,2),l=probs(p=>p.t==t.id),oc=ger&&!ger.err||!pronto;
  return ger?.k=="cod"+t.id&&!ger.err?gera("cod"+t.id):`<div class="bl"><h3>${s.niv>2?"Assunto dominado":`Nível ${NIV[n]}: ${jaNivel(s)} de ${PRANIVEL} problemas`}</h3><p class="m">${s.niv>2?"Você pode continuar treinando no nível da prova.":`Faça 100 pontos em ${PRANIVEL} problemas, sem ver a solução, para passar de nível.`}</p>${barraNivel(s)}<div id="kpy">${vPy()}</div>${gera("cod"+t.id)}<button class="b larga${pronto?"":" carga"}" style="margin-top:12px" data-a="knovo" data-id="${t.id}" ${oc?"disabled":""}>${pronto?"Criar problema":"Carregando…"}</button></div>${l.length?`<div class="bl"><h3>Seus problemas</h3>${vLinhas(l,p=>`Nível ${NIV[p.n]}`)}</div>`:""}`}
const barraNivel=s=>s.niv>2?"":`<span class="bar" style="margin:0 0 12px"><i style="transform:scaleX(${jaNivel(s)/PRANIVEL})"></i></span>`;
/* O próximo assunto de código: da etapa atual para trás, o que tiver menos níveis. */
function proxCod(){const mes=mesAtual(),l=MATERIAS.filter(m=>m.cod).flatMap(m=>ksDe(m).map(k=>top_(m.id+"-"+k)));const ate=l.filter(t=>t.mes<=mes);return(ate.length?ate:l).sort((a,b)=>st(a.id).niv-st(b.id).niv||a.mes-b.mes)[0]}
function vCodigo(){if(Py.est=="")Py.liga().catch(()=>{});if(!pronto)return`<h1>Código</h1>${ESQ}`;
  const ps=probs(),ok=ps.filter(([,p])=>p.pts==100).length,prox=proxCod(),ab=ps.find(([,p])=>p.pts!=100&&(p.cod||"").trim()),js=Object.entries(D.codigo).filter(([,p])=>p.k=="j").sort((a,b)=>b[1].d-a[1].d),aq=AQUECE.filter(a=>D.codigo[a.id]?.pts!=100);
  const seus=ps.filter(([k])=>!k.startsWith("aq")),oc=prox&&ger?.k=="cod"+prox.id&&!ger.err;
  return`<h1>Código</h1><p class="m" style="margin-top:10px">Escreva programas em Python e veja a correção na hora. Funciona sem internet, menos para criar problemas novos.</p><div id="kpy">${vPy()}</div>
${oc?`<div style="margin-top:18px">${gera("cod"+prox.id)}</div>`:`<div class="hoje">${ab?card("c-"+ab[0],"#ffdf5a","Continuar",ab[1].tit,`${ab[1].pts||0} de 100 pontos`):""}${prox?`<button data-a="knovo" data-id="${prox.id}" style="${cor(prox.m.id)}" ${ger&&!ger.err?"disabled":""}><span>Problema novo</span><b>${esc(prox.n)}</b><span>Nível ${NIV[Math.min(2,st(prox.id).niv)]}</span></button>`:""}<button data-a="kprog" style="--c:#ffa45c"><span>Código livre</span><b>Criar um programa seu</b><span>${js.length?`${js.length} ${js.length>1?"guardados":"guardado"}`:"Para testar ideias"}</span></button></div>${prox?gera("cod"+prox.id):""}`}
${aq.length?`<section class="g"><h2>Aquecimento</h2><p class="m" style="margin-top:8px">Para quem nunca programou, um passo de cada vez.</p><div class="li pf">${AQUECE.map((a,i)=>{const d=D.codigo[a.id];return`<button data-a="kaq" data-id="${a.id}"><span class="m">${i+1}</span><b>${esc(a.tit)}</b><span class="pt">${d?.pts??"–"}</span></button>`}).join("")}</div></section>`:""}
${js.length?`<section class="g"><h2>Seus programas</h2><div class="li pf">${js.map(([k,p])=>`<button data-go="j-${k}"><span class="m s">${dm(p.d)}</span><b>${esc(p.tit)}</b><b>Abrir</b></button>`).join("")}</div></section>`:""}
${seus.length?`<section class="g"><h2>Seus problemas</h2><p class="m" style="margin-top:8px">${ok} ${ok==1?"resolvido":"resolvidos"} com 100 pontos.</p>${vLinhas(seus.slice(0,quantos),p=>esc(top_(p.t)?.n||""))}${seus.length>quantos?`<button class="b o" style="margin-top:14px" data-a="mais">Mostrar mais</button>`:""}</section>`:""}`}
function vDepois(k){const p=D.codigo[k],sim=p.s&&D.codigo[p.s],preso=sim&&!simFim(sim),r="c"+k;
  if(preso)return`<p class="m" style="margin-top:16px">Durante o simulado, a ajuda e a solução ficam fechadas.</p>`;
  REG[r]={modo:p.pts==100?"codfim":"cod",id:k,err:REG[r]?.err};
  return`${p.pts==100&&top_(p.t)&&!p.s?`<button class="b larga" style="margin-top:12px" data-go="t-${p.t}">Ir para o próximo problema</button>`:""}
<section class="g"><h2>Professor</h2><p class="m" style="margin-top:8px">${p.pts==100?"Ele vê o seu programa.":"Ele vê o seu programa e dá pistas, sem entregar a resposta."}</p><div data-conv="${r}">${conversa(r)}</div></section>
<section class="g"><h2>Solução</h2>${p.viu||p.pts==100?`<pre class="cod_">${cores(p.sol)}</pre>`:aberto.has("sol"+k)?`<p style="margin-top:8px">Ver agora? Este problema deixa de contar para o nível.</p><div class="r"><button class="b" data-a="kver" data-id="${k}">Ver a solução</button><button class="b o" data-a="knver" data-id="${k}">Cancelar</button></div>`:`<p class="m" style="margin-top:8px">Tente primeiro. Se travar, peça uma pista ao professor.</p><button class="b o" data-a="kqver" data-id="${k}">Ver a solução</button>`}</section>`}
function vP(k){const p=D.codigo[k],t=p&&top_(p.t),v=p?.s?["x-"+p.s,"Simulado"]:t?["t-"+t.id,t.n]:["codigo","Código"];
  if(!p)return`<button class="back" data-go="codigo">‹ Código</button>${pronto?`<p>Este problema não existe mais.</p>`:ESQ}`;if(Py.est=="")Py.liga().catch(()=>{});
  const sim=p.s&&D.codigo[p.s];
  return`<div style="${t?cor(t.m.id):""}"><button class="back" data-go="${v[0]}">‹ ${esc(v[1])}</button><div class="top"><h1 style="font-size:clamp(28px,7vw,42px)">${esc(p.tit)}</h1><p>${p.s?relogio(sim):p.t?`Nível ${NIV[p.n]}`:"Aquecimento"}${p.pts!=null?` · melhor nota: ${p.pts}`:""}</p></div>
<div class="bl"><p class="pre">${esc(p.e)}</p><h3>Entrada</h3><p class="pre">${esc(p.ent)}</p><h3>Saída</h3><p class="pre">${esc(p.sai)}</p>${p.res?`<h3>Limites</h3><p class="pre">${esc(p.res)}</p>`:""}
${p.testes.slice(0,p.ex).map((x,i)=>`<b class="rot">Exemplo ${i+1}</b><div class="io"><div><span class="m s">Entrada</span><pre>${esc(x.i)}</pre></div><div><span class="m s">Saída</span><pre>${esc(x.o)}</pre></div></div>`).join("")}</div>
<div class="bl"><h3>Seu programa</h3>${vEd(k)}<div id="kpy">${vPy()}</div><div class="dois"><button class="b o" data-a="kex" data-kk data-id="${k}" ${ocupado(k)?"disabled":""}>Testar exemplos</button><button class="b" data-a="kenv" data-kk data-id="${k}" ${ocupado(k)?"disabled":""}>Enviar</button></div>
<details><summary>Rodar com outra entrada</summary><textarea id="kent" class="mono" rows="3" maxlength="4000" aria-label="Entrada" spellcheck="false" autocapitalize="off">${esc(rasc["ke"+k]??p.testes[0]?.i??"")}</textarea><button class="b o" style="margin-top:10px" data-a="kroda" data-kk data-id="${k}" ${ocupado(k)?"disabled":""}>Rodar</button></details></div>
<div id="kres" data-k="${k}">${vRes(k)}</div><div id="kdep">${vDepois(k)}</div></div>`}
/* ---------- programa livre: conversa com input(), refeita do começo a cada linha digitada ---------- */
const con={};
const vCon=k=>{const c=con[k];if(!c)return"";
  return`<div class="bl"><b>${c.roda?"Rodando…":c.espera?"O programa está esperando você digitar":"O programa terminou"}</b><pre class="tela">${esc(c.saida.slice(-8000)).replace(/\x01([^\x02]*)\x02/g,"<i>$1</i>")||" "}</pre>${c.falha?`<p class="warn" role="alert">${esc(c.falha)}</p>`:""}${c.erro?vErro(c.erro):""}${c.espera?`<form data-f="klinha" class="con"><input id="klin" class="mono" aria-label="Digite para o programa" autocomplete="off" autocapitalize="off" enterkeyhint="send" maxlength="1000"><button class="b">Enviar</button></form>`:""}${c.roda?`<button class="b o" data-a="kpara">Parar</button>`:""}</div>`};
const pintaCon=k=>{const e=$("kcon");if(e){e.innerHTML=vCon(k);if(con[k]?.espera)$("klin")?.focus()}document.querySelectorAll("[data-kk]").forEach(b=>b.disabled=!!con[k]?.roda);const t=$("kod");if(t)pintaEd(t)};
async function rodaLivre(k,linha){guardaCod();const a=con[k];if(a?.roda)return;const c=con[k]=linha==null?{linhas:[],semente:Math.random()*1e9|0,saida:"",cod:codDe(k)}:{...a,linhas:[...a.linhas,linha],espera:false};c.roda=1;delete marca[k];pintaCon(k);
  try{const o=await Py.roda({cod:c.cod,linhas:c.linhas,semente:c.semente},10000);Object.assign(c,{saida:o.erro?.tipo=="Tempo"?c.saida:o.saida,erro:o.erro,espera:o.espera});if(o.erro?.linha)marca[k]=o.erro.linha}
  catch(e){c.falha=errPy(e)}
  c.roda=0;if(con[k]==c)pintaCon(k)}
function vJ(k){const p=D.codigo[k];if(!p)return`<button class="back" data-go="codigo">‹ Código</button>${pronto?`<p>Este programa não existe mais.</p>`:ESQ}`;if(Py.est=="")Py.liga().catch(()=>{});const r="j"+k;REG[r]={modo:"codlivre",id:k,err:REG[r]?.err};
  return`<button class="back" data-go="codigo">‹ Código</button><h1>${esc(p.tit)}</h1>
<div class="bl"><label class="rot" for="ktit" style="margin-top:0">Nome do programa</label><input id="ktit" data-k="${k}" maxlength="50" value="${esc(p.tit)}"><b class="rot">Programa</b>${vEd(k)}<div id="kpy">${vPy()}</div><button class="b larga" style="margin-top:12px" data-a="krl" data-kk data-id="${k}" ${con[k]?.roda?"disabled":""}>Rodar</button></div>
<div id="kcon">${vCon(k)}</div>
<section class="g"><h2>Professor</h2><p class="m" style="margin-top:8px">Ele vê este programa. Diga o que você quer criar ou o que não funcionou.</p><div data-conv="${r}">${conversa(r)}</div></section>
<div style="margin-top:16px">${aberto.has("del"+k)?`<p>Excluir "${esc(p.tit)}"? Não dá para desfazer.</p><div class="r"><button class="b" style="--c:var(--bad)" data-a="kdel" data-id="${k}">Excluir</button><button class="b o" data-a="kndel" data-id="${k}">Cancelar</button></div>`:`<button class="b o" data-a="kqdel" data-id="${k}">Excluir programa</button>`}</div>`}
function novoProg(cod,tit){const n=Object.values(D.codigo).filter(p=>p.k=="j").length+1,k="j"+Date.now().toString(36);put("codigo",k,{k:"j",tit:tit||"Programa "+n,cod:cod||'nome = input("Seu nome: ")\nprint("Olá,", nome)\n',d:Date.now()});ir("j-"+k)}
/* ---------- simulado de programação: três problemas com tempo marcado ---------- */
let relT=0;
const simAte=s=>s.ini+s.min*6e4,simFim=s=>s.fim||Date.now()>simAte(s),simTot=s=>Object.values(s.pts||{}).reduce((a,b)=>a+b,0);
const falta_=s=>{const m=Math.max(0,Math.ceil((simAte(s)-Date.now())/6e4));return m<60?`${m} min`:`${m/60|0}h${String(m%60).padStart(2,"0")}`};
const relogio=s=>{if(!s)return"";if(simFim(s))return"Simulado encerrado";clearInterval(relT);relT=setInterval(()=>{const e=$("krel");if(!e)return clearInterval(relT);if(simFim(s)){clearInterval(relT);return document.activeElement?.id=="kod"?e.textContent="acabou o tempo":draw()}e.textContent="Faltam "+falta_(s)},15000);return`<span id="krel">Faltam ${falta_(s)}</span>`};
function pontuaSim(id,k,pts){const s=D.codigo[id];if(s&&!simFim(s))put("codigo",id,{...s,pts:{...s.pts,[k]:Math.max(s.pts?.[k]||0,pts)}})}
async function novoSimCod(){if(ger&&!ger.err)return;const ctl=new AbortController(),g=ger={k:"simcod",ctl,err:"",tit:"Preparando 3 problemas",txt:"Ligando o Python",tot:3,pc:0},e0=E;draw();
  const mes=mesAtual(),l=MATERIAS.filter(m=>m.cod).flatMap(m=>ksDe(m).map(k=>top_(m.id+"-"+k))),ate=l.filter(t=>t.mes<=mes),pool=emb(ate.length>2?ate:l),max=C.dif(mes);
  try{await Py.liga();const ps=[];for(let i=0;i<3;i++){const diz=x=>{g.txt=`Problema ${i+1} de 3: ${x.toLowerCase()}…`;g.pc=i/3;const e=$("gp"),b=$("gb");if(e&&ger==g)e.textContent=g.txt;if(b&&ger==g)b.style.transform=`scaleX(${g.pc})`};ps.push(await criaUm(pool[i%pool.length],Math.min(i,max),ctl,diz));if(E!=e0)return}
    const id="s"+Date.now().toString(36),ks=ps.map((p,i)=>{const k="p"+Date.now().toString(36)+i;put("codigo",k,{...p,s:id});return k});
    put("codigo",id,{k:"s",ini:Date.now(),min:C.cod.min,ps:ks,pts:{}});ger=null;return ir("x-"+id)}
  catch(e){if(E!=e0||e?.code=="trocou")return;ger=e?.code=="cancelled"||ctl.signal.aborted?null:{k:"simcod",err:e?.code=="problema"?"A IA errou ao montar um dos problemas. Toque para tentar de novo.":errPy(e)}}
  if(E==e0)draw()}
function vSimCod(){const l=Object.entries(D.codigo).filter(([,p])=>p.k=="s").sort((a,b)=>b[1].ini-a[1].ini),h=C.cod.min/60;
  return`<div class="bl"><h2>Simulado de programação</h2><p style="margin-top:8px">Três problemas, do mais fácil ao mais difícil, em ${h==1?"1 hora":h%1?C.cod.min+" minutos":h+" horas"}. Vale até 300 pontos, sem ajuda do professor.</p>${gera("simcod")}${ger?.k=="simcod"&&!ger.err?"":`<button class="b larga" data-a="ksim" ${ger&&!ger.err||!pronto?"disabled":""}>Começar um simulado</button>`}</div>
${l.length?`<section class="g"><h2>Simulados de programação feitos</h2><div class="li pf">${l.map(([k,s])=>`<button data-go="x-${k}"><span class="m s">${dm(s.ini)}</span><span><b>3 problemas</b><span class="m s">${simFim(s)?"Encerrado":"Em andamento"}</span></span><span class="pt">${simTot(s)}/300</span></button>`).join("")}</div></section>`:""}`}
function vX(id){const s=D.codigo[id];if(!s)return`<button class="back" data-go="simulados">‹ Simulados</button>${pronto?"<p>Este simulado não existe mais.</p>":ESQ}`;const f=simFim(s);
  return`<button class="back" data-go="simulados">‹ Simulados</button><h1>${f?"Seu resultado":"Simulado"}</h1><div class="bl"><div class="res"><div><div class="nota">${simTot(s)}</div><p class="m" style="margin:4px 0 0">de 300 pontos</p></div>${broto(f&&simTot(s)>=200,1)}</div><p style="margin-top:10px">${f?"O tempo acabou. Agora você pode abrir cada problema, falar com o professor e ver a solução.":relogio(s)+". Você pode enviar cada problema quantas vezes quiser."}</p>${f?"":`<button class="b o" data-a="kfim" data-id="${id}">Encerrar agora</button>`}</div>
<section class="g"><h2>Problemas</h2><div class="li pf">${s.ps.map((k,i)=>`<button data-go="c-${k}"><span class="m">${i+1}</span><b>${esc(D.codigo[k]?.tit||"Problema")}</b><span class="pt">${s.pts?.[k]??"–"}</span></button>`).join("")}</div></section>`}
const vPerfilCod=()=>{const ps=probs(),ok=ps.filter(([,p])=>p.pts==100).length;return ps.length?`<section class="g"><h2>Programação</h2><p style="margin-top:8px"><b>${ok}</b> ${ok==1?"problema resolvido":"problemas resolvidos"} com 100 pontos, de ${ps.length} ${ps.length==1?"aberto":"abertos"}.</p><button class="b o" data-go="codigo">Abrir a aba Código</button></section>`:""};
/* ---------- professor ---------- */
Object.assign(PED,{kpista:"Me dê só uma pista para o próximo passo, a partir do meu programa. Não escreva a solução nem o trecho que falta. Até 80 palavras.",kerro:"Olhe o meu programa e me diga onde está o erro: aponte a linha e explique o que acontece ali, com um exemplo de entrada em que ele falha. Não reescreva o programa pronto. Até 150 palavras.",kenun:"Não entendi o problema. Explique com outras palavras o que é dado e o que se pede, e refaça o primeiro exemplo na mão, passo a passo. Não dê a solução.",kmelhor:"O programa passou em tudo. Mostre como ele poderia ficar mais claro ou mais rápido, com o trecho em Python, e compare com a solução do app. Até 200 palavras.",koutro:"Mostre outro jeito de resolver, com o programa em Python, e diga quando cada jeito é melhor.",kideia:"Me dê três ideias de programas pequenos para eu criar, do meu nível, com os passos de cada um, sem o código pronto.",kexpl:"Explique este programa linha por linha, com palavras simples."});
Object.assign(CHIPS,{cod:[["kpista","Me dê uma pista"],["kerro","Onde está o erro?"],["kenun","Não entendi o problema"]],codfim:[["kmelhor","Dá para melhorar?"],["koutro","Outro jeito de resolver"]],codlivre:[["kerro","Onde está o erro?"],["kexpl","Explique o programa"],["kideia","Me dê ideias"]]});
function ctxCod(o){const p=D.codigo[o.id],c=codDe(o.id),x=resK[o.id]?.j,f=x?.r.find(r=>!r.ok),i=x?.r.indexOf(f),e=con[o.id]?.erro;
  if(p.k=="j")return`Programa livre que ele está criando em Python, chamado ${JSON.stringify(p.tit)}:
${c}
${e?`Último erro ao rodar: ${e.tipo}: ${e.msg||""}${e.linha?`, linha ${e.linha}`:""}.`:""}
Ajude a criar e a entender. Pode mostrar trechos de código, mas deixe para ele as partes que ele consegue fazer.`;
  return`Problema de programação: ${p.tit}
${p.e}
Entrada: ${p.ent}
Saída: ${p.sai}
Limites: ${p.res}
Exemplo: entrada ${JSON.stringify(p.testes[0].i)}, saída ${JSON.stringify(p.testes[0].o)}
Solução de referência, conferida pelo app:
${p.sol}
Programa dele agora:
${c||"(vazio)"}
${x?`Último resultado: ${x.pts!=null?x.pts+" pontos. ":""}${f?`Falhou no teste ${i+1}, entrada ${JSON.stringify(x.r&&p.testes[i].i.slice(0,300))}, saída certa ${JSON.stringify(p.testes[i].o.slice(0,300))}, saída dele ${JSON.stringify(f.saida.slice(0,300))}${f.erro?`, erro ${f.erro.tipo}: ${f.erro.msg||""} na linha ${f.erro.linha}`:""}.`:x.big&&!x.big.ok?"Passou nos pequenos e falhou no teste grande.":"Passou."}`:""}
${o.modo=="cod"&&!p.viu?"Ele AINDA está resolvendo. NÃO escreva a solução nem o programa corrigido inteiro, mesmo que ele peça. Dê uma pista por vez e, se precisar de código, mostre um exemplo de outra situação.":""}`}
/* ---------- aquecimento ---------- */
const AQUECE=[
{id:"aq1",tit:"Repita o nome",e:"Leia um nome e responda com uma saudação.\n\nO comando input() lê uma linha, e o print() escreve na tela.",ent:"Uma linha com o nome.",sai:"A palavra Oi, um espaço e o nome.",sol:'nome = input()\nprint("Oi", nome)\n',testes:[["Ana","Oi Ana"],["Zeca","Oi Zeca"],["Maria Luz","Oi Maria Luz"],["X","Oi X"]]},
{id:"aq2",tit:"Soma de dois números",e:"Leia dois números inteiros e mostre a soma.\n\nO input() devolve um texto. Para fazer conta, transforme em número com int().",ent:"Duas linhas, com um número inteiro em cada uma.",sai:"A soma dos dois.",sol:"a = int(input())\nb = int(input())\nprint(a + b)\n",testes:[["2\n3","5"],["10\n-4","6"],["0\n0","0"],["1000000\n1","1000001"]]},
{id:"aq3",tit:"Par ou ímpar",e:"Leia um número e diga se ele é par ou ímpar.\n\nO sinal % dá o resto da divisão: 7 % 2 é 1. O if escolhe o caminho.",ent:"Um número inteiro, de 0 para cima.",sai:"A palavra par ou a palavra impar, sem acento.",sol:'n = int(input())\nif n % 2 == 0:\n    print("par")\nelse:\n    print("impar")\n',testes:[["7","impar"],["10","par"],["0","par"],["999","impar"]]},
{id:"aq4",tit:"Contagem",e:"Leia um número n e escreva os números de 1 até n, um em cada linha.\n\nO for repete: for i in range(1, 4) passa por 1, 2 e 3. O fim fica de fora.",ent:"Um número inteiro n, de 1 a 100.",sai:"Os números de 1 a n, um por linha.",sol:"n = int(input())\nfor i in range(1, n + 1):\n    print(i)\n",testes:[["3","1\n2\n3"],["1","1"],["5","1\n2\n3\n4\n5"],["12","1\n2\n3\n4\n5\n6\n7\n8\n9\n10\n11\n12"]]},
{id:"aq5",tit:"A maior nota",e:"Leia as notas de uma turma, todas na mesma linha, e mostre a maior.\n\ninput().split() separa a linha em pedaços. Transforme cada um em número antes de comparar.",ent:"Uma linha com números inteiros de 0 a 100, separados por espaço.",sai:"A maior nota.",sol:"notas = [int(x) for x in input().split()]\nmaior = notas[0]\nfor x in notas:\n    if x > maior:\n        maior = x\nprint(maior)\n",testes:[["70 95 80","95"],["9 100 20","100"],["5","5"],["0 0 0","0"]]}];
/* ---------- toques ---------- */
document.addEventListener("click",ev=>{const b=ev.target.closest("button"),a=b?.dataset.a;if(!a||a[0]!="k"||!C||!pronto)return;const id=b.dataset.id,fica=()=>{const y=scrollY;draw();scrollTo(0,y)};
  if(a=="ktec")poeNoEd(TEC[b.dataset.i][1]);
  if(a=="kliga"){ligaCod(!C.cod);fica()}
  if(a=="knovo")novoProb(id);if(a=="ksim")novoSimCod();if(a=="kpara")Py.para?.();
  if(a=="kex")corrigeCod(id,true);if(a=="kenv")corrigeCod(id,false);
  if(a=="kroda"&&!ocupado(id)){const ent=$("kent").value,e0=E;guardaCod();resK[id]={roda:1};pintaRes(id);Py.roda({cod:codDe(id),ent}).then(o=>{resK[id]={livre:o};if(o.erro?.linha)marca[id]=o.erro.linha},e=>{resK[id]={falha:errPy(e)}}).then(()=>{if(E==e0)pintaRes(id)})}
  if(a=="kqver"){aberto.add("sol"+id);$("kdep").innerHTML=vDepois(id)}if(a=="knver"){aberto.delete("sol"+id);$("kdep").innerHTML=vDepois(id)}
  if(a=="kver"){guardaCod();put("codigo",id,{...D.codigo[id],viu:Date.now()});$("kdep").innerHTML=vDepois(id)}
  if(a=="kaq"){const q=AQUECE.find(x=>x.id==id);if(!D.codigo[id])put("codigo",id,{k:"p",t:"",n:0,tit:q.tit,e:q.e,ent:q.ent,sai:q.sai,res:"",sol:q.sol,testes:q.testes.map(([i,o])=>({i,o})),ex:2,big:null,cod:"",ini:Date.now()});ir("c-"+id)}
  if(a=="kprog")novoProg();if(a=="kabre"){const t=top_(id);novoProg(t.d[7],t.n)}
  if(a=="krl")rodaLivre(id);
  if(a=="kqdel"){aberto.add("del"+id);fica()}if(a=="kndel"){aberto.delete("del"+id);fica()}
  if(a=="kdel"){edK="";delete D.codigo[id];delete edt[id];grava(C.id+"_codigo",id,null);ir("codigo")}
  if(a=="kfim"){put("codigo",id,{...D.codigo[id],fim:Date.now()});draw();scrollTo(0,0)}});
document.addEventListener("submit",ev=>{if(ev.target.dataset.f!="klinha")return;ev.preventDefault();rodaLivre(rota().slice(2),$("klin").value)});
document.addEventListener("input",e=>{const t=e.target;if(t.id=="kent")rasc["ke"+rota().slice(2)]=t.value;if(t.id=="ktit"){const k=t.dataset.k;clearTimeout(t._t);t._t=setTimeout(()=>{if(D.codigo[k])put("codigo",k,{...D.codigo[k],tit:txt(t.value,50)||"Programa"})},700)}});

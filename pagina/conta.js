/* Conta e salvamento. No APK, self.APP (../android/web/app-android.js) troca a conta Claude por e-mail e senha.
   Na página do Claude, quem entra é a conta Claude da pessoa; cada uma só lê e grava em data/users/<id>/, que nem o dono do app vê.
   Sem conta disponível, a pessoa pode escolher guardar só neste aparelho (localStorage). */
const LS="gabaritai:",cap=s=>s?s[0].toUpperCase()+s.slice(1):"";
const lsLe=k=>{try{return JSON.parse(localStorage.getItem(LS+k))}catch{return null}},lsPoe=(k,v)=>{try{v===null?localStorage.removeItem(LS+k):localStorage.setItem(LS+k,JSON.stringify(v));return true}catch{return false}};
const espera=(p,ms)=>Promise.race([p,new Promise((_,n)=>setTimeout(()=>n({code:"tempo"}),ms))]);
let db=null,uid=null,local=false,fase="abrindo",PF=null,MEUS={},RES={},nomeConta="",errConta="",entrando=false;
const lista_=l=>`data/users/${uid}/lists/${l}`,docPerfil=()=>db.doc(`data/users/${uid}/perfil`),copia=v=>JSON.parse(JSON.stringify(v));
/* Uma gravação por vez em cada documento; se chegarem várias, só a última vale. v === null apaga. */
const NAO_ABRIU="Não consegui abrir seu progresso. Confira a internet e abra o app de novo.",pend={},andando={};
function grava(l,id,v){
  if(local){const m=lsLe(l)||{};if(v===null)delete m[id];else m[id]=v;if(!lsPoe(l,m)){salvaErro="Não há espaço para salvar neste aparelho.";aviso()}return Promise.resolve()}
  const k=lista_(l)+"/"+id;pend[k]=v===null?null:copia(v);
  return andando[k]||=(async()=>{while(k in pend){const x=pend[k];delete pend[k];
    try{await(x===null?db.doc(k).delete():db.doc(k).set(x));if(salvaErro&&salvaErro!=NAO_ABRIU){salvaErro="";aviso()}}
    catch(e){salvaErro=e?.code=="quota_exceeded"?"O espaço do app acabou. Exclua um curso que você não usa.":"Não consegui salvar a última mudança. Confira a internet e tente de novo.";aviso()}}delete andando[k]})()}
async function leLista(l){if(local)return lsLe(l)||{};const s=await espera(db.collection(lista_(l)).get(),15000),o={};for(const x of s.docs)o[x.id]=copia(x.data());return o}
const lePessoais=async()=>{[MEUS,RES]=await Promise.all([leLista("cursos"),leLista("resumos")])};
async function abreConta(){fase="abrindo";errConta="";draw();
  try{
    if(lsLe("local")){local=true;self.APOIO?.carrega(null);PF=lsLe("perfil");await lePessoais()}
    else if(self.APP&&!await APP.quem()){local=false;fase="entrar";return draw()}
    else{local=false;const usa=async n=>typeof claude=="undefined"?null:claude.use(n);
      const[u,d]=await espera(Promise.all([usa("user"),usa("db")]),20000);db=d;uid=u&&await u.id();
      if(!db||!uid){fase="erro";errConta="Não encontrei sua conta Claude nesta página. Entre em claude.ai e abra o app de novo.";return draw()}
      const eu=await u.me();nomeConta=eu.name||"";
      const p=await espera(docPerfil().get(),15000);PF=p.exists?copia(p.data()):null;if(self.APP&&await APP.visitante())return;if(PF)await lePessoais()}
    fase=PF?(lsLe("saiu")?"fora":"dentro"):"novo"}
  catch(e){fase="erro";errConta=self.APP?APP.motivo(e):"Não consegui abrir sua conta. Confira a internet e tente de novo."}
  draw()}
async function salvaPerfil(p){if(local){lsPoe("perfil",p);PF=p;return}await espera(docPerfil().set(copia(p)),15000);PF=p}
async function criaConta(){const n=nomeOk($("nome")?.value);if(!n){errConta="Escreva o seu nome para entrar.";draw();$("nome")?.focus();return}
  if(entrando)return;entrando=true;errConta="";draw();
  try{await salvaPerfil({nome:n,cor:PF?.cor||CORES[0],desde:PF?.desde||Date.now()});lsPoe("saiu",null);fase="dentro"}
  catch(e){errConta=self.APP?APP.motivo(e):"Sua conta abriu, mas não deixou salvar. Se este app foi compartilhado com você, peça ao dono acesso de Colaborador. Você também pode usar só neste aparelho."}
  entrando=false;draw();scrollTo(0,0)}
const nomeOk=s=>String(s||"").replace(/\s+/g," ").trim().slice(0,40);
function sair(){guardaRes();fechaCurso();if(self.APP&&!local)return APP.sair();lsPoe("saiu",1);fase="fora";history.replaceState(null,"","#cursos");draw();scrollTo(0,0)}
/* cartão-resposta gigante: as bolinhas pintadas formam um "certo" */
const CARTAZ=(()=>{const v=["......a","a....ab","ab..ab.",".abab..","..ab..."],k=["#5cb8ff","#7be08a","#ffdf5a","#ff8fbd","#ffa45c"];
  return`<svg class="cartaz" viewBox="0 0 364 268" aria-hidden="true">${v.map((l,y)=>[...l].map((c,x)=>{const X=30+x*51,Y=30+y*52,on=c!=".";return`<g style="--k:${x*3+y*2};transform-origin:${X}px ${Y}px"><circle cx="${X}" cy="${Y}" r="21" fill="${on?k[y]:"none"}" stroke="${on?k[y]:"#555"}" stroke-width="3"/><text x="${X}" y="${Y+7}" text-anchor="middle" font-size="20" font-weight="800" fill="${on?"#000":"#8a8a85"}">${"ABCDEFG"[x]}</text></g>`}).join("")).join("")}</svg>`})();
function vLogin(){const f=fase,oi=PF?esc(PF.nome):"";
  const corpo=f=="abrindo"?crescendo("Abrindo sua conta","Só um instante.")
  :f=="entrar"||f=="juntar"?APP.tela(f)
  :f=="erro"?`<p class="warn" role="alert">${esc(errConta)}</p><div class="r"><button class="b" data-a="tentar">Tentar de novo</button><button class="b o" data-a="local">Usar só neste aparelho</button></div>${self.APP?APP.outra():""}`
  :f=="fora"?`<h2>Olá de novo, ${oi}</h2><p class="m" style="margin-top:8px">Seus cursos e resultados estão guardados.</p><button class="b" data-a="voltar">Entrar como ${oi}</button>`
  :`<form data-f="conta"><label for="nome"><b>Como você quer ser chamado?</b></label><input id="nome" maxlength="40" autocomplete="given-name" value="${esc(rasc.nome??nomeConta.split(" ")[0])}" ${entrando?"readonly":""}>${errConta?`<p class="warn" role="alert">${esc(errConta)}</p>`:""}<div class="r" style="margin-top:12px"><button class="b${entrando?" carga":""}" type="submit" ${entrando?"disabled":""}>${entrando?"Entrando…":"Criar minha conta"}</button>${errConta&&!local?`<button class="b o" type="button" data-a="local">Usar só neste aparelho</button>`:""}</div></form><p class="m s" style="margin-top:14px">${local?"Seus dados ficam só neste aparelho.":self.APP?"Seus resultados ficam na sua conta.":"Você entra com a sua conta Claude, sem criar outra senha. Seus resultados ficam visíveis só para você."}</p>${self.APP?APP.outra():""}`;
  return`<div class="login">${CARTAZ}<section><h1>Gabaritaí</h1><p class="ch">Cursinhos do zero para a prova que você escolher.</p><div class="bl">${corpo}</div></section></div>`}
function vConta(){return`<button class="back" data-go="/cursos">‹ Meus cursos</button><h1>Sua conta</h1>
<section class="g" style="margin-top:18px"><h2 style="margin-bottom:12px">Você</h2><form data-f="perfil"><label for="nome"><b>Nome</b></label><div class="con"><input id="nome" maxlength="40" value="${esc(rasc.nome??PF.nome)}"><button class="b" type="submit">Salvar</button></div><p id="okp" class="s" role="status" style="margin-top:8px"></p></form>
<b class="rot">Sua cor</b><div class="r">${CORES.map((c,i)=>`<button class="cor" style="--c:${c}" data-a="cor" data-c="${c}" aria-label="${NCOR[i]}" aria-pressed="${PF.cor==c}"></button>`).join("")}</div></section>
<section class="g"><button class="linha" data-go="/aparencia">${ICO("cores")}<span>Aparência<span class="m s" style="display:block;font-weight:500">Claro ou escuro, cores e animações</span></span><span aria-hidden="true">›</span></button></section>
<section class="g"><h2>Onde ficam seus dados</h2><p style="margin-top:8px">${local?self.APP?"Só neste celular. Se você desinstalar o app ou perder o celular, eles somem.":"Só neste aparelho. Se você limpar os dados do navegador, eles somem.":self.APP?APP.onde():"Na sua conta Claude, em qualquer aparelho em que você abrir o app. Ninguém mais vê, nem quem criou o app."}</p>${local?`<button class="b o" data-a="usaconta">${self.APP?"Entrar ou criar conta":"Entrar com a conta Claude"}</button><p class="m s" style="margin-top:8px">${self.APP?"O que está neste celular pode ir junto para a conta.":"O que está neste aparelho continua aqui, mas não passa para a conta."}</p>`:""}</section>${self.APOIO?APOIO.conta():""}${self.APP?APP.extras():""}
<button class="b o larga" style="margin-top:18px" data-a="sair">Sair</button>`}
/* ---------- aparência ---------- */
const trio=(rot,a,l,v)=>`<div class="seg tres" style="grid-template-columns:repeat(${l.length},minmax(0,1fr))" role="group" aria-label="${rot}">${l.map(([k,n])=>`<button data-a="${a}" data-v="${k}" aria-pressed="${k==v}">${n}</button>`).join("")}</div>`;
function vAparencia(){return`<button class="back" data-go="/cursos">‹ Meus cursos</button><h1>Aparência</h1><p class="m" style="margin-top:10px">Muda na hora e vale para este aparelho.</p>
<section class="g"><h2>Claro ou escuro</h2>${trio("Claro ou escuro","apmodo",MODOS,AP.P.modo)}<p class="m s" style="margin-top:10px">No automático, o app acompanha o tema do celular.</p></section>
<section class="g"><h2>Tema</h2><div class="temas" role="group" aria-label="Tema">${TEMAS.map(([k,n])=>`<button class="tema" data-tema="${k}" data-modo="${AP.real()}" data-a="aptema" data-v="${k}" aria-pressed="${k==AP.P.tema}"><span aria-hidden="true"><i></i><i></i></span>${n}</button>`).join("")}</div><p class="m s" style="margin-top:12px">As cores das matérias não mudam, para você continuar achando cada uma pela cor.</p></section>
<section class="g"><h2>Animações</h2>${trio("Animações","apmov",[["sim","Ligadas"],["nao","Desligadas"]],AP.P.calma?"nao":"sim")}</section>`}

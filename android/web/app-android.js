/* Partes que só existem no aplicativo: login, visitante, aviso da IA, backup, atualização e botão Voltar.
   Os nomes usados aqui (esc, $, draw, grava, PF, MEUS…) são dos arquivos da pasta pagina. */
window.APP = (() => {
  let erro = '', recado = '', ocupado = false, email = '', visita = null, conta = null, passo = '', lido = null, bk = '';
  const LISTA = /^(cursos|resumos|[a-z0-9]{1,40}_(conversas|aulas|feitas|topicos|simulados|provas|disc|config))$/, ID = /^[\w-]{1,120}$/;
  const ERR = { not_granted: 'A IA só funciona depois que você aceita o aviso. Toque de novo quando quiser aceitar.', rate_limited: 'O limite gratuito da IA acabou por agora. Ele vale para todos que usam o app. Tente mais tarde; o conteúdo pronto continua funcionando.', sampling_disabled: 'A IA ainda não está ligada neste app.', rede: 'Sem internet agora. Conecte e tente de novo.', refused: 'A IA não respondeu a esse pedido. Tente escrever de outro jeito.', invalid_json: 'As questões vieram com erro. Toque para tentar de novo.' };
  const daConta = e => ({ 'auth/invalid-credential': 'E-mail ou senha errados.', 'auth/wrong-password': 'E-mail ou senha errados.', 'auth/user-not-found': 'E-mail ou senha errados.', 'auth/invalid-email': 'Esse e-mail não é válido.', 'auth/email-already-in-use': 'Já existe uma conta com esse e-mail, talvez a do Minhas Notas. Toque em Entrar.', 'auth/weak-password': 'Use uma senha com pelo menos 6 caracteres.', 'auth/password-does-not-meet-requirements': 'Use uma senha mais forte.', 'auth/missing-password': 'Digite a senha.', 'auth/network-request-failed': 'Sem internet agora. Tente de novo.', 'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.' })[e?.code] || 'Não deu certo agora. Tente de novo.';

  /* ---------- login ---------- */
  function tela(f) {
    if (f === 'juntar') return `<h2>Quais resultados usar?</h2><p class="m" style="margin-top:8px">Sua conta já tem resultados, e este celular também. Enquanto você não escolher, nada muda.</p>${erro ? `<p class="warn" role="alert">${esc(erro)}</p>` : ''}<div class="r"><button class="b" data-a="juntar" ${ocupado ? 'disabled' : ''}>${ocupado ? 'Juntando…' : 'Juntar os dois'}</button><button class="b o" data-a="soconta" ${ocupado ? 'disabled' : ''}>Usar só os da conta</button></div><p class="m s" style="margin-top:14px">Ao juntar, o que já está na conta não é trocado.</p>`;
    return `<form data-f="login"><label for="email"><b>E-mail</b></label><input id="email" type="email" autocomplete="email" autocapitalize="none" value="${esc(email)}"><label for="senha" style="display:block;margin-top:12px"><b>Senha</b></label><input id="senha" type="password" autocomplete="current-password">${erro ? `<p class="warn" role="alert">${esc(erro)}</p>` : ''}${recado ? `<p role="status" style="margin:12px 0">${esc(recado)}</p>` : ''}<div class="r" style="margin-top:14px"><button class="b" type="submit" ${ocupado ? 'disabled' : ''}>${ocupado ? 'Um momento…' : 'Entrar'}</button><button class="b o" type="button" data-a="criar" ${ocupado ? 'disabled' : ''}>Criar conta</button></div></form><div class="r" style="margin-top:8px"><button class="back" data-a="esqueci">Esqueci a senha</button></div><button class="b o" style="margin-top:12px" data-a="local">Continuar sem conta</button><p class="m s" style="margin-top:14px">Quem já tem conta no Minhas Notas usa o mesmo e-mail e senha. Sem conta, os resultados ficam só neste celular. Com conta, ficam no Firebase, do Google, e quem administra o app consegue ver esses dados.</p>`;
  }
  async function entrar(nova) {
    if (ocupado) return; email = $('email').value.trim(); const s = $('senha').value; erro = recado = '';
    if (!email || !s) { erro = email ? 'Digite a senha.' : 'Digite o e-mail.'; return draw(); }
    ocupado = true; draw();
    try { await (nova ? Nuvem.criar(email, s) : Nuvem.entrar(email, s)); lsPoe('saiu', null); ocupado = false; await abreConta(); scrollTo(0, 0); }
    catch (e) { ocupado = false; erro = daConta(e); draw(); }
  }
  async function esqueci() {
    email = $('email').value.trim(); erro = recado = ''; if (!email) { erro = 'Digite o e-mail e toque de novo em "Esqueci a senha".'; return draw(); }
    try { await Nuvem.esqueci(email); recado = 'Se houver uma conta com esse e-mail, chega uma mensagem para criar outra senha. Olhe também o spam.'; } catch (e) { erro = daConta(e); } draw();
  }
  async function sai() {
    // As mudanças que ainda não chegaram ao servidor continuam no aparelho e sobem quando a pessoa entrar de novo.
    await Nuvem.enviado(4000).catch(() => {}); await Nuvem.sair(); PF = null; MEUS = {}; RES = {}; db = uid = null; erro = recado = passo = ''; history.replaceState(null, '', '#cursos'); await abreConta(); scrollTo(0, 0);
  }
  /* ---------- o que foi feito sem conta ---------- */
  function guardado() {
    const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i).slice(LS.length); if (localStorage.key(i).startsWith(LS) && LISTA.test(k)) { const v = lsLe(k); if (v && Object.keys(v).length) o[k] = v; } } return o;
  }
  const larga = () => { Object.keys(guardado()).forEach(k => lsPoe(k, null)); lsPoe('perfil', null); };
  async function visitante() { // devolve true se a tela passou para a escolha
    const p = lsLe('perfil'); if (!p || lsLe('naojuntar') === uid) return false; const g = guardado();
    if (!PF) { await salvaPerfil(p); await envia(g, false); larga(); return false; }
    if (!Object.keys(g).some(k => /_(topicos|simulados|provas|disc|feitas)$/.test(k) || k === 'cursos')) return false;
    visita = g; fase = 'juntar'; erro = ''; draw(); return true;
  }
  async function envia(g, troca) { // troca: o que vem de fora substitui o que existe
    for (const l in g) { const tem = troca ? {} : await leLista(l); await Promise.all(Object.keys(g[l]).filter(i => !Object.hasOwn(tem, i)).map(i => grava(l, i, g[l][i]))); }
    if (salvaErro) throw 0;
  }
  async function junta(sim) {
    if (ocupado) return; ocupado = true; erro = ''; draw();
    try { if (sim) { await envia(visita, false); larga(); } else lsPoe('naojuntar', uid); visita = null; await lePessoais(); fase = 'dentro'; }
    catch { erro = 'Não consegui juntar agora. Confira a internet e tente de novo.'; }
    ocupado = false; draw(); scrollTo(0, 0);
  }
  /* ---------- aviso da IA, uma vez por aparelho ---------- */
  let pedindo = null;
  function aceite() {
    if (lsLe('ia')) return Promise.resolve();
    return pedindo ||= new Promise((ok, no) => {
      const d = document.createElement('dialog'); d.id = 'aviso'; d.setAttribute('aria-labelledby', 'avt');
      d.innerHTML = `<h2 id="avt">Antes de usar a IA</h2><p style="margin-top:12px">As questões, aulas e respostas vêm do Gemini, do Google. O que você escrever vai para lá, e o Google pode usar para melhorar os produtos dele. Não escreva dados pessoais.</p><p>O Google pede <b>18 anos ou mais</b> para usar esta IA. O conteúdo pronto do Enem e da OBMEP funciona sem ela.</p><p>A IA pode errar. Confira o que for importante.</p><div class="r"><button class="b" value="sim">Tenho 18 anos ou mais e aceito</button><button class="b o" value="nao">Agora não</button></div>`;
      const fim = sim => { pedindo = null; d.remove(); if (sim) { lsPoe('ia', Date.now()); ok(); } else no({ code: 'not_granted' }); };
      d.addEventListener('click', e => { const v = e.target.value; if (v) fim(v === 'sim'); }); d.addEventListener('cancel', e => { e.preventDefault(); fim(false); });
      document.body.append(d); d.showModal();
    });
  }
  /* ---------- backup ---------- */
  const todas = () => ['cursos', 'resumos', ...[...Object.keys(FIXOS), ...Object.keys(MEUS)].flatMap(c => COLS.map(x => c + '_' + x))];
  async function backup() {
    bk = 'Juntando seus dados…'; pinta();
    try {
      const listas = {}; await Promise.all(todas().map(async l => { const v = await leLista(l); if (Object.keys(v).length) listas[l] = v; }));
      const nome = `gabaritai-${isoDe(new Date())}.json`, b = new Blob([JSON.stringify({ app: 'Gabaritaí', versao: 1, salvoEm: new Date().toISOString(), perfil: PF, listas })], { type: 'application/json' });
      await (await claude.use('downloads')).save({ filename: nome, data: b }); bk = `Arquivo ${nome} salvo.`;
    } catch (e) { bk = e?.code === 'declined' ? 'O backup não foi salvo.' : 'Não consegui fazer o backup. Confira a internet e tente de novo.'; } pinta();
  }
  async function escolhe(f) {
    lido = null; try {
      const o = JSON.parse(await f.text()); if (o.app !== 'Gabaritaí' || !o.listas) throw 0;
      const g = {}; for (const [l, v] of Object.entries(o.listas)) if (LISTA.test(l) && v && typeof v === 'object') g[l] = Object.fromEntries(Object.entries(v).filter(([i, x]) => ID.test(i) && x && typeof x === 'object')); 
      if (g.cursos) for (const [i, x] of Object.entries(g.cursos)) if (x.id !== i || !/^c[a-z0-9]+$/.test(i) || !Array.isArray(x.mats) || !/^#[0-9a-f]{3,8}$/i.test(x.cor)) delete g.cursos[i];
      lido = g; const n = Object.values(g).reduce((s, v) => s + Object.keys(v).length, 0); bk = `Backup de ${porExt(isoDe(new Date(o.salvoEm)), 1)}, com ${n} registros. Restaurar troca os registros iguais pelos do arquivo.`;
    } catch { lido = null; bk = 'Esse arquivo não é um backup do Gabaritaí.'; } pinta();
  }
  async function restaura() { const g = lido; if (!g) return; lido = null; bk = 'Restaurando…'; pinta(); try { await envia(g, true); await lePessoais(); fechaCurso(); bk = 'Backup restaurado.'; } catch { bk = 'Não consegui restaurar tudo. Confira a internet e tente de novo.'; } pinta(); }
  /* ---------- apagar os dados da conta ---------- */
  async function apaga() {
    passo = 'apagando'; pinta(); try {
      for (const l of todas()) for (const id of await Nuvem.doServidor(lista_(l))) await grava(l, id, null);
      await docPerfil().delete(); if (salvaErro || !await Nuvem.enviado(20000)) throw 0; fechaCurso(); passo = ''; await sai();
    } catch { passo = 'erro'; pinta(); }
  }
  const pinta = () => { if (partes()[0] === 'conta' && fase === 'dentro') { const y = scrollY; draw(); scrollTo(0, y); } };
  const onde = () => `Na sua conta (${esc(conta?.email || '')}), guardada no Firebase, do Google. Entre com o mesmo e-mail em outro celular para ver tudo. Sem internet, o app guarda aqui e envia depois. Quem administra o app consegue ver esses dados.`;
  const extras = () => `<section class="g"><h2>Backup</h2><p style="margin-top:8px">Um arquivo com seus cursos, resultados e conversas.</p><div class="r"><button class="b o" data-a="bksalva">Salvar backup</button><button class="b o" data-a="bkabre">Escolher arquivo para restaurar</button><input type="file" id="bkarq" hidden></div>${bk ? `<p role="status" style="margin-top:12px">${esc(bk)}</p>` : ''}${lido ? '<button class="b" data-a="bkvolta">Restaurar</button>' : ''}</section>
<section class="g"><h2>Atualização</h2><p id="vertxt" role="status" style="margin-top:8px">Você está na versão ${esc(VERSAO)}.</p>${FONTE && window.Ponte ? '<button class="b o" data-a="procura">Procurar atualização</button>' : ''}</section>${local ? '' : `<section class="g"><h2>Apagar meus dados</h2>${passo === 'apagando' ? '<p role="status" style="margin-top:8px">Apagando…</p>' : passo ? `${passo === 'erro' ? '<p class="warn" role="alert">Não consegui apagar tudo. Confira a internet e tente de novo.</p>' : ''}<p style="margin-top:8px">Apagar todos os seus cursos e resultados do Gabaritaí? Não dá para desfazer.</p><div class="r"><button class="b" style="--c:var(--bad)" data-a="zerasim">Apagar tudo</button><button class="b o" data-a="zeranao">Cancelar</button></div>` : '<p style="margin-top:8px">Apaga seus cursos e resultados do Gabaritaí. O login continua, porque é o mesmo do Minhas Notas.</p><button class="b o" data-a="zera">Apagar meus dados</button>'}</section>`}`;
  /* ---------- atualização: o mesmo caminho do Minhas Notas ---------- */
  const FONTE = window.ATUALIZACAO; let nova = null, vista = 0, baixando = false;
  async function procura(agora) {
    if (!FONTE || !window.Ponte || !agora && (baixando || Date.now() - vista < 30 * 6e4)) return;
    try {
      const r = await fetch(`${FONTE}/versao.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return 'erro';
      const v = await r.json(); vista = Date.now(); if (baixando && !agora) return;
      if (!(v.codigo > Ponte.versao()) || !/^[\w.-]+\.apk$/.test(v.arquivo) || !/^[0-9a-f]{64}$/.test(v.sha256)) return 'igual';
      nova = v; $('novat').innerHTML = `<b>Nova versão disponível: ${esc(v.nome)}</b><br>${esc(v.novidades)}`; $('novav').hidden = false; return 'nova';
    } catch { return 'erro'; }
  }
  async function atualizar() {
    if (baixando) return; baixando = true; $('novab').disabled = true; $('novat').textContent = 'Baixando a atualização…';
    await procura(true); $('novat').textContent = 'Baixando a atualização…';
    try { await Ponte.atualizar(nova.arquivo, nova.sha256); $('novat').textContent = 'Confirme a instalação na tela do Android. Seus resultados continuam aqui.'; }
    catch (e) { $('novat').textContent = e.message === 'permissao' ? 'Permita que o Gabaritaí instale apps, volte para cá e toque em Atualizar de novo.' : 'Não consegui baixar a atualização. Confira a internet e tente de novo.'; }
    finally { baixando = false; $('novab').disabled = false; }
  }
  async function procuraBotao() { $('vertxt').textContent = 'Procurando…'; const r = await procura(true), e = $('vertxt'); if (e) e.textContent = r === 'erro' ? 'Não consegui procurar. Confira a internet.' : r === 'nova' ? 'Há uma versão nova. Toque em Atualizar, no topo.' : `Você já tem a mais nova (${VERSAO}).`; if (r === 'nova') scrollTo(0, 0); }
  addEventListener('DOMContentLoaded', () => { $('novab').onclick = atualizar; $('novad').onclick = () => { $('novav').hidden = true; }; procura(); });
  document.addEventListener('baixando', e => { $('novat').textContent = `Baixando a atualização… ${e.detail}%`; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) procura(); });
  document.addEventListener('change', e => { if (e.target.id === 'bkarq' && e.target.files[0]) escolhe(e.target.files[0]); });
  document.addEventListener('input', e => { if (e.target.id === 'email') email = e.target.value; });
  /* ---------- botão Voltar: true se o app tratou ---------- */
  window.__voltar = () => {
    const d = $('aviso'); if (d) { d.querySelector('[value=nao]').click(); return true; }
    if (fase !== 'dentro') return false; const [a, t] = partes(); if (!a || a === 'cursos') return false;
    if (a === 'novo' || a === 'conta' || t === 'hoje' || !t) { location.hash = 'cursos'; return true; }
    const b = [...document.querySelectorAll('#app .back[data-go]')].find(x => x.dataset.go !== '/cursos'); if (b) b.click(); else location.hash = a + '-hoje'; return true;
  };
  const ACOES = { criar: () => entrar(true), esqueci, juntar: () => junta(true), soconta: () => junta(false), bksalva: backup, bkabre: () => $('bkarq').click(), bkvolta: restaura, procura: procuraBotao, zera: () => { passo = 'certeza'; pinta(); }, zeranao: () => { passo = ''; pinta(); }, zerasim: apaga };
  return {
    ERR, tela, entrar, visitante, aceite, onde, extras, quem: async () => conta = await espera(Nuvem.quem(), 20000), sair: sai,
    falhou: e => { salvaErro = e?.code === 'permission-denied' ? 'A conta não deixou salvar a última mudança. O app ainda não foi liberado no Firebase.' : 'Não consegui salvar a última mudança. Confira a internet e tente de novo.'; aviso(); },
    acao: a => Object.hasOwn(ACOES, a) && (ACOES[a](), true),
  };
})();

/* Limite de cursos, liberação por e-mail (pagamento ou presente) e doação por Pix. Só existe no aplicativo.
   No Firestore: admins/<uid> diz quem administra e só muda pelo console; liberacoes/<e-mail> guarda { extra, tudo };
   pedidos/<uid> é o "já paguei" de quem espera; config/pix guarda a chave que recebe. */
window.APOIO = (() => {
  const GRATIS = 3, PACOTE = 5, PRECO = 5, REAIS = `R$ ${PRECO}`;
  let dono = null, lib = null, pix = lsLeSeguro('pix'), admin = false, pedido = false, pedidos = [], liberados = [], aviso_ = '', alvo = '', form = null, doar = false, editaPix = false, ocupado = false;
  // conta.js, que tem lsLe, carrega depois deste arquivo.
  function lsLeSeguro(k) { try { return JSON.parse(localStorage.getItem('gabaritai:' + k)); } catch { return null; } }
  const email_ = s => String(s || '').trim().toLowerCase(), emailOk = s => /^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(s) && s.length <= 200;
  const naTela = () => fase === 'dentro' && ['', 'cursos', 'novo', 'conta'].includes(partes()[0]) || C && partes()[1] === 'perfil';
  const pinta = () => { if (!naTela() || NV.ctl) return; const a = document.activeElement?.id, y = scrollY; draw(); scrollTo(0, y); if (a && $(a)) $(a).focus({ preventScroll: true }); };

  /* ---------- o que esta conta pode ---------- */
  const limite = () => !local && (admin || lib?.tudo) ? Infinity : GRATIS + (local ? 0 : lib?.extra || 0);
  const usados = () => Object.keys(MEUS).length, cheio = () => usados() >= limite();
  const conta_ = () => limite() === Infinity ? 'Cursos ilimitados' : `${usados()} de ${limite()} cursos usados`;
  /* Sem internet, vale o que o aparelho viu por último nesta conta. */
  async function carrega(uid) {
    if (dono !== uid) { dono = uid; const g = uid && lsLeSeguro('lib:' + uid); lib = g?.lib || null; admin = !!g?.admin; pedido = false; pedidos = []; liberados = []; aviso_ = alvo = ''; form = null; doar = editaPix = false; }
    const tenta = p => p.catch(() => undefined), [p, l, a, q] = await Promise.all([tenta(Nuvem.pix()), ...(uid ? [tenta(Nuvem.liberacao()), tenta(Nuvem.souAdmin()), tenta(Nuvem.meuPedido())] : [])]);
    if (dono !== uid) return;
    if (p !== undefined) { pix = p; lsPoe('pix', p); }
    if (uid) { if (l !== undefined) lib = l; if (a !== undefined) admin = a; if (q !== undefined) pedido = q; if (l !== undefined && a !== undefined) lsPoe('lib:' + uid, { lib, admin }); if (admin) await listas(); }
    if (dono === uid) pinta();
  }
  async function listas() { try { [pedidos, liberados] = await Promise.all([Nuvem.pedidos(), Nuvem.liberados()]); } catch { aviso_ = 'Não consegui abrir os pedidos agora.'; } }

  /* ---------- Pix copia e cola: o texto padrão do Banco Central, com o CRC no fim ---------- */
  const campo = (i, v) => i + String(v.length).padStart(2, '0') + v;
  const simples = (s, n) => String(s || '').normalize('NFD').replace(/[^A-Za-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, n).trim();
  function crc(s) { let c = 0xFFFF; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (let j = 0; j < 8; j++) c = (c & 0x8000 ? c << 1 ^ 0x1021 : c << 1) & 0xFFFF; } return c.toString(16).toUpperCase().padStart(4, '0'); }
  function codigo(valor) {
    const s = campo('00', '01') + campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', pix.chave)) + campo('52', '0000') + campo('53', '986') + (valor ? campo('54', valor.toFixed(2)) : '')
      + campo('58', 'BR') + campo('59', simples(pix.nome, 25) || 'GABARITAI') + campo('60', simples(pix.cidade, 15) || 'BRASIL') + campo('62', campo('05', '***')) + '6304';
    return s + crc(s);
  }
  /* Aceita os cinco tipos de chave e devolve no formato que o banco espera. A aleatória costuma vir colada com texto,
     caracteres invisíveis, outro tipo de traço ou sem traços. Dígito a mais ou a menos é recusado, para o dinheiro não ir para outra chave. */
  const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}';
  const cpfOk = n => !/^(\d)\1*$/.test(n) && [9, 10].every(k => { let t = 0; for (let i = 0; i < k; i++) t += n[i] * (k + 1 - i); return t * 10 % 11 % 10 === +n[k]; });
  function chaveOk(s) {
    s = String(s || '').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff\u00ad]/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').trim();
    const junto = s.replace(/\s/g, ''), n = s.replace(/\D/g, ''), cola = junto.match(/br\.gov\.bcb\.pix(.*)/i);
    // Texto do QR Code (Pix copia e cola): a chave vem dentro dele, no campo 01, com o tamanho antes.
    if (cola) { const c = cola[1].match(/^01(\d\d)(.+)/); return c && c[2].length >= +c[1] ? chaveOk(c[2].slice(0, +c[1])) : ''; }
    if (s.includes('@')) return emailOk(email_(s)) && s.length <= 77 ? email_(s) : '';
    const sozinha = new RegExp('(?:^|[^0-9a-z-])(' + UUID + ')(?![0-9a-z-])', 'i'), u = s.match(sozinha) || junto.match(sozinha);
    if (u) return u[1].toLowerCase();
    if (/^[0-9a-f]{32}$/i.test(junto)) return junto.toLowerCase().replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-');
    if (/^\+55\d{10,11}$/.test(s.replace(/[\s()-]/g, ''))) return '+' + n;
    return /^[\d.\-/\s]+$/.test(s) && (n.length === 11 && cpfOk(n) || n.length === 14) ? n : '';
  }
  const erroChave = s => /br\.gov\.bcb\.pix/i.test(s) ? 'Esse QR Code não traz a chave ou veio cortado. No app do banco, abra Minhas chaves, copie a chave aleatória e cole aqui.' : /^[\d\s()+.\-/]+$/.test(s) && s.replace(/\D/g, '').length <= 14 ? 'Esse número não parece um CPF ou CNPJ. Se for telefone, comece com +55. O melhor é usar uma chave aleatória.' : 'Não reconheci essa chave. A aleatória tem 36 caracteres, com letras, números e traços. No app do banco, toque em copiar a chave e cole aqui inteira.';
  const vPix = (id, valor) => `<p style="margin-top:12px">Copie o código e cole no app do seu banco, em Pix copia e cola.${valor ? '' : ' Você escolhe o valor lá.'}</p><textarea id="${id}" class="s" rows="3" readonly aria-label="Código Pix">${esc(codigo(valor))}</textarea><div class="r"><button class="b" data-a="pixcopia" data-k="${id}">Copiar código Pix</button></div><p id="${id}m" class="s" role="status" style="margin-top:8px"></p><p class="m s">Quem recebe: ${esc(pix.nome)}. Confira o nome no banco antes de pagar.</p>`;
  async function copia_(b) {
    const t = $(b.dataset.k); let ok = false;
    try { await navigator.clipboard.writeText(t.value); ok = true; } catch { t.focus(); t.select(); try { ok = document.execCommand('copy'); } catch { /* fica selecionado */ } }
    $(b.dataset.k + 'm').textContent = ok ? 'Código copiado.' : 'Não consegui copiar. Segure o dedo no código e escolha Copiar.';
  }

  /* ---------- telas ---------- */
  const vDoar = () => !pix?.chave ? '' : `<section class="g"><h2>Apoie o Gabaritaí</h2><p style="margin-top:8px">O app é feito por uma pessoa só. Se ele te ajuda, você pode doar qualquer valor.</p>${doar ? vPix('pixd') + '<p class="m s">A doação é livre e não aumenta o número de cursos.</p>' : '<button class="b" data-a="doar">Fazer uma doação</button>'}</section>`;
  function vLimite() {
    const l = limite();
    return `<button class="back" data-go="/cursos">‹ Meus cursos</button><h1>${cheio() ? `Você usou seus ${l} cursos` : 'Mais cursos'}</h1><p class="m" style="margin-top:10px">${cheio() ? 'Os que você já tem continuam funcionando. Para criar outro, exclua um deles no perfil do curso ou libere mais espaço.' : `${conta_()}.`}</p>
<section class="g"><h2>Mais ${PACOTE} cursos por ${REAIS}</h2><p style="margin-top:8px">Você paga uma vez só, por Pix. A liberação é manual e pode levar até 24 horas.</p>${local
      ? '<p>A compra fica ligada à sua conta, então entre ou crie uma antes.</p><button class="b" data-a="usaconta">Entrar ou criar conta</button>'
      : pedido ? '<div class="box" style="margin-top:12px" role="status"><b>Pagamento em conferência</b><p class="m" style="margin-top:6px">Quem administra o app confere o Pix e libera em até 24 horas. Seus cursos continuam funcionando enquanto isso.</p></div><div class="r" style="margin-top:12px"><button class="b o" data-a="libver">Ver se já liberou</button></div>'
      : pix?.chave ? `${vPix('pixc', PRECO)}<p style="margin-top:14px">Depois de pagar, toque abaixo. Seu nome e seu e-mail vão para quem administra o app, que confere o Pix e libera.</p><button class="b o" data-a="paguei" ${ocupado ? 'disabled' : ''}>Já paguei</button>`
      : '<p class="m">A compra ainda não está aberta.</p>'}${aviso_ ? `<p role="status" style="margin-top:12px">${esc(aviso_)}</p>` : ''}</section>`;
  }
  const oQue = x => x.tudo ? 'Tudo liberado' : `Mais ${x.extra || 0} cursos`;
  const item = (tit, sub, botoes) => `<div class="box" style="margin-top:10px"><b style="overflow-wrap:anywhere">${esc(tit)}</b><p class="m s" style="margin:4px 0 10px">${esc(sub)}</p><div class="r">${botoes}</div></div>`;
  function vAdmin() {
    if (!admin || local) return '';
    const f = form || pix || {}, d = ocupado ? 'disabled' : '';
    return `<section class="g"><h2>Liberar cursos</h2><p class="m" style="margin-top:8px">Só você, que administra o app, vê esta parte.</p>
${pedidos.length ? `<h3 style="margin-top:16px">Dizem que pagaram</h3><p class="m s" style="margin-top:4px">Confira no banco se o Pix caiu antes de liberar.</p>${pedidos.map(p => item(p.email, `${p.nome}, em ${new Date(p.t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}`, `<button class="b" data-a="pedsim" data-k="${esc(p.id)}" ${d}>Pix caiu, liberar ${PACOTE}</button><button class="b o" data-a="pednao" data-k="${esc(p.id)}" ${d}>Recusar</button>`)).join('')}` : ''}
<label for="libmail" style="display:block;margin-top:16px"><b>E-mail da pessoa no Gabaritaí</b></label><input id="libmail" type="email" autocapitalize="none" autocomplete="off" value="${esc(alvo)}"><div class="r" style="margin-top:12px"><button class="b" data-a="libtudo" ${d}>Dar tudo de presente</button><button class="b o" data-a="libmais" ${d}>Dar mais ${PACOTE} cursos</button></div><p class="m s" style="margin-top:8px">Só libere para quem já criou a conta. O app não confirma o e-mail no cadastro, então outra pessoa poderia usar esse e-mail e ficar com o presente.</p>${aviso_ ? `<p role="status" style="margin-top:12px">${esc(aviso_)}</p>` : ''}
${liberados.length ? `<h3 style="margin-top:16px">Já liberados</h3>${liberados.map(x => item(x.email, oQue(x), `<button class="b o" data-a="libtira" data-k="${esc(x.email)}" ${d}>Tirar</button>`)).join('')}` : ''}</section>
<section class="g"><h2>Pix que recebe</h2>${editaPix || !pix?.chave ? `<p style="margin-top:8px">Use uma <b>chave aleatória</b>. Cole a chave ou o código do QR Code (Pix copia e cola). Todo mundo que usa o app vê esta chave, então CPF ou telefone ficariam expostos.</p><label for="pxc"><b>Chave</b></label><input id="pxc" autocapitalize="none" autocomplete="off" maxlength="500" value="${esc(f.chave)}"><label for="pxn" style="display:block;margin-top:12px"><b>Nome de quem recebe</b> <span class="m">como está no banco</span></label><input id="pxn" maxlength="60" value="${esc(f.nome)}"><label for="pxl" style="display:block;margin-top:12px"><b>Cidade</b></label><input id="pxl" maxlength="40" value="${esc(f.cidade)}"><p id="pxm" class="warn" role="alert" hidden></p><div class="r" style="margin-top:12px"><button class="b" data-a="pixsalva" ${d}>Salvar Pix</button>${pix?.chave ? '<button class="b o" data-a="pixcancela">Cancelar</button>' : ''}</div>` : `<p style="margin-top:8px;overflow-wrap:anywhere">${esc(pix.chave)}<br><span class="m">${esc(pix.nome)}, ${esc(pix.cidade)}</span></p><button class="b o" data-a="pixedita">Trocar</button>`}</section>`;
  }
  const vConta = () => `<section class="g"><h2>Seus cursos</h2><p style="margin-top:8px">${conta_()}.${!local && lib?.tudo ? ' Você ganhou acesso a tudo.' : ''}</p>${limite() === Infinity ? '' : `<button class="b o" data-a="vermais">Liberar mais cursos</button>`}</section>${vDoar()}${vAdmin()}`;

  /* ---------- ações ---------- */
  const faz = async (f, certo, errado = 'Não deu certo. Confira a internet e tente de novo.') => {
    if (ocupado) return; ocupado = true; aviso_ = ''; pinta();
    try { await espera(f(), 15000); aviso_ = certo; } catch (e) { aviso_ = e?.code === 'permission-denied' ? 'O Firebase não deixou. Falta publicar as regras novas.' : errado; }
    if (admin) await listas(); ocupado = false; pinta();
  };
  const libera = v => () => { const e = email_(alvo); if (!emailOk(e)) { aviso_ = 'Escreva o e-mail completo da pessoa.'; return pinta(); } return faz(async () => { await Nuvem.libera(e, v); alvo = ''; }, v.tudo ? `Tudo liberado para ${e}.` : `Mais ${v.extra} cursos para ${e}.`); };
  const ACOES = {
    doar: () => { doar = true; pinta(); }, pixcopia: copia_, vermais: () => { aviso_ = ''; mostra = true; location.hash = 'novo'; },
    paguei: () => faz(async () => { await Nuvem.pede(PF.nome); pedido = true; }, ''),
    libver: async () => { await carrega(dono); if (cheio()) { aviso_ = pedido ? 'Ainda não foi liberado.' : 'O pedido foi recusado. Confira se o Pix saiu da sua conta.'; pinta(); } else { aviso_ = ''; } },
    libtudo: libera({ tudo: true }), libmais: libera({ extra: PACOTE }),
    libtira: b => faz(() => Nuvem.tira(b.dataset.k), `A liberação de ${b.dataset.k} foi tirada. Os cursos que a pessoa já criou continuam.`),
    pedsim: b => { const p = pedidos.find(x => x.id === b.dataset.k); if (p) return faz(() => Nuvem.libera(email_(p.email), { extra: PACOTE }, p.id), `Mais ${PACOTE} cursos para ${p.email}.`); },
    pednao: b => faz(() => Nuvem.recusa(b.dataset.k), 'Pedido recusado.'),
    pixedita: () => { editaPix = true; form = { ...pix }; pinta(); }, pixcancela: () => { editaPix = false; form = null; pinta(); },
    pixsalva: () => {
      const v = { chave: chaveOk($('pxc').value), nome: $('pxn').value.trim(), cidade: $('pxl').value.trim() }, m = $('pxm');
      const e = !v.chave ? erroChave($('pxc').value) : !simples(v.nome, 25) ? 'Escreva o nome de quem recebe.' : !simples(v.cidade, 15) ? 'Escreva a cidade.' : '';
      if (e) { m.textContent = e; m.hidden = false; return; }
      return faz(async () => { await Nuvem.poePix(v); pix = v; lsPoe('pix', v); editaPix = false; form = null; }, 'Pix salvo. O botão de doação já aparece para todos.');
    },
  };
  /* "Liberar mais cursos" abre a tela de compra mesmo antes de o limite chegar. */
  let mostra = false; addEventListener('hashchange', () => { if (partes()[0] !== 'novo') mostra = false; doar = false; });
  document.addEventListener('input', e => { const i = e.target.id; if (i === 'libmail') alvo = e.target.value; const k = { pxc: 'chave', pxn: 'nome', pxl: 'cidade' }[i]; if (k) form = { ...(form || pix || {}), [k]: e.target.value }; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && fase === 'dentro' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) carrega(local ? null : dono); });
  return {
    carrega, cheio, resumo: conta_, conta: vConta, doar: vDoar, limite: vLimite, barra: () => mostra || cheio(),
    acao: (a, b) => Object.hasOwn(ACOES, a) && (ACOES[a](b), true),
  };
})();

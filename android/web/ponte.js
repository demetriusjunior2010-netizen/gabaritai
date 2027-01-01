/* Liga a página às funções do Android: salvar arquivo, atualizar e botão Voltar. */
(() => {
  const A = window.Android; if (!A) return;
  const espera = () => { let p = null; return { nova: f => new Promise((res, rej) => { p?.rej(new Error('cancelado')); p = { res, rej }; f(); }), fim: erro => { const q = p; p = null; if (q) erro ? q.rej(new Error(erro)) : q.res(); } }; };
  const arq = espera(), atu = espera();
  window.__salvo = erro => arq.fim(erro);
  window.__atualizado = erro => atu.fim(erro);
  let prova = null, solta = null;
  window.__prova = (ok, s) => { const q = solta; prova = solta = null; if (q) ok ? q.ok(s) : q.no(new Error(s)); };
  window.__baixando = p => document.dispatchEvent(new CustomEvent('baixando', { detail: p }));
  const b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  window.Ponte = {
    versao: () => A.versao(),
    trabalha: t => A.trabalha(t), descansa: () => A.descansa(), pronto: (t, x) => A.pronto(t, x),
    // Vários pedidos ao mesmo tempo usam a mesma verificação.
    prova: () => prova ||= new Promise((ok, no) => { solta = { ok, no }; A.prova(); setTimeout(() => { if (solta?.no === no) window.__prova(false, 'o Google demorou demais'); }, 45000); }),
    salvar: async (nome, blob) => { const d = await b64(blob); return arq.nova(() => A.salvar(nome, blob.type || 'application/octet-stream', d)); },
    atualizar: (arquivo, sha) => atu.nova(() => A.atualizar(arquivo, sha)),
  };
})();

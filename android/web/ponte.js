/* Liga a página às funções do Android: salvar arquivo, atualizar e botão Voltar. */
(() => {
  const A = window.Android; if (!A) return;
  const espera = () => { let p = null; return { nova: f => new Promise((res, rej) => { p?.rej(new Error('cancelado')); p = { res, rej }; f(); }), fim: erro => { const q = p; p = null; if (q) erro ? q.rej(new Error(erro)) : q.res(); } }; };
  const arq = espera(), atu = espera();
  window.__salvo = erro => arq.fim(erro);
  window.__atualizado = erro => atu.fim(erro);
  window.__baixando = p => document.dispatchEvent(new CustomEvent('baixando', { detail: p }));
  const b64 = async b => { const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  window.Ponte = {
    versao: () => A.versao(),
    salvar: async (nome, blob) => { const d = await b64(blob); return arq.nova(() => A.salvar(nome, blob.type || 'application/octet-stream', d)); },
    atualizar: (arquivo, sha) => atu.nova(() => A.atualizar(arquivo, sha)),
  };
})();

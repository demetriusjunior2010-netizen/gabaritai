/* A mesma interface de IA que a página usa no Claude, aqui pelo Gemini do Firebase AI Logic. */
(() => {
  // Se um modelo não existir mais ou estiver sem cota, tenta o próximo.
  const MODELOS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'], C = window.CONFIG_NUVEM;
  const url = m => `${window.EMULADOR ? 'http://127.0.0.1:9300' : 'https://firebasevertexai.googleapis.com'}/v1beta/projects/${C.projectId}/models/${m}:streamGenerateContent?alt=sse`;
  const deHttp = s => ({ code: s === 429 || s === 503 ? 'rate_limited' : s === 401 ? 'appcheck' : s === 403 ? 'sampling_disabled' : s === 404 ? 'sem_modelo' : 'falha' });
  async function chama(modelo, corpo, o, ctl, prova) {
    let r; try { r = await fetch(url(modelo), { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': C.apiKey, ...(prova ? { 'X-Firebase-AppCheck': prova } : {}) }, body: JSON.stringify(corpo), signal: ctl.signal }); }
    catch (e) { throw ctl.signal.aborted ? e : { code: 'rede' }; }
    if (!r.ok) throw deHttp(r.status);
    const l = r.body.getReader(), d = new TextDecoder(); let resto = '', text = '', fim = '', recusa = false;
    const linha = s => {
      if (!s.startsWith('data:')) return; const j = JSON.parse(s.slice(5));
      if (j.error) throw { ...deHttp(j.error.code), text };
      if (j.promptFeedback?.blockReason) recusa = true;
      const c = j.candidates?.[0]; if (!c) return; if (c.finishReason) fim = c.finishReason;
      const n = (c.content?.parts || []).filter(p => p.text && !p.thought).map(p => p.text).join(''); if (n) { text += n; o.onText?.({ text }); }
    };
    try {
      for (;;) { const { done, value } = await l.read(); resto += done ? d.decode() : d.decode(value, { stream: true }); const ls = resto.split(/\r?\n/); resto = done ? '' : ls.pop(); ls.forEach(linha); if (done) break; }
    } catch (e) { throw ctl.signal.aborted ? { text } : e?.code ? e : { code: 'rede', text }; }
    if (recusa || !['', 'STOP', 'MAX_TOKENS'].includes(fim)) throw { code: 'refused' };
    if (!text || !fim) throw { code: 'falha', text };
    return { text, truncated: fim === 'MAX_TOKENS' };
  }
  async function pede(msgs, o = {}, json) {
    await window.APP.aceite();
    const l = typeof msgs === 'string' ? [{ role: 'user', content: msgs }] : msgs;
    // O Gemini pede turnos alternados: junta mensagens seguidas da mesma pessoa.
    const contents = []; for (const m of l) { const role = m.role === 'assistant' ? 'model' : 'user', u = contents[contents.length - 1]; if (u?.role === role) u.parts.push({ text: m.content }); else contents.push({ role, parts: [{ text: m.content }] }); }
    const corpo = { contents, ...(json ? { generationConfig: { responseMimeType: 'application/json' } } : {}) };
    const ctl = new AbortController(), para = () => ctl.abort(); if (o.signal?.aborted) throw { code: 'cancelled' };
    o.signal?.addEventListener('abort', para); const relogio = setTimeout(para, 240000);
    try {
      let prova = ''; if (window.Ponte) {
        const parou = new Promise((_, no) => ctl.signal.addEventListener('abort', () => no({ code: 'falha' })));
        try { prova = await Promise.race([Ponte.prova(), parou]); }
        catch (e) { if (ctl.signal.aborted) throw e; if (!navigator.onLine) throw { code: 'rede' }; window.APP.ERR.appcheck = `O Google não confirmou este aplicativo, então a IA não respondeu. Detalhe: ${String(e?.message || '').slice(0, 160)}`; throw { code: 'appcheck' }; }
      }
      let erro; for (const m of MODELOS) { try { return await chama(m, corpo, o, ctl, prova); } catch (e) { erro = e; if (ctl.signal.aborted || !['rate_limited', 'sem_modelo'].includes(e?.code)) throw e; } }
      throw erro.code === 'sem_modelo' ? { code: 'sampling_disabled' } : erro;
    } catch (e) { throw o.signal?.aborted ? { code: 'cancelled', text: e?.text } : e; }
    finally { clearTimeout(relogio); o.signal?.removeEventListener('abort', para); }
  }
  const ia = (m, o) => pede(m, o, false);
  ia.json = async (m, o) => {
    const { text, truncated } = await pede(m, o, true); if (truncated) throw { code: 'invalid_json' };
    try { return JSON.parse(text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '')); } catch { throw { code: 'invalid_json' }; }
  };
  ia.limits = async () => ({ webSearch: false }); // a faixa gratuita não inclui a pesquisa do Google
  const downloads = { save: async ({ filename, data }) => {
    if (window.Ponte) { try { return await Ponte.salvar(filename, data); } catch (e) { throw { code: e.message === 'cancelado' ? 'declined' : 'falha' }; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } };
  const user = { id: async () => (await Nuvem.quem())?.uid, me: async () => ({ name: '' }) };
  window.claude = { use: async n => ({ sample: ia, downloads, user, db: Nuvem.db })[n] || null };
})();

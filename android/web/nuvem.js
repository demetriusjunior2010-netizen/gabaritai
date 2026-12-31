/* Firebase: conta por e-mail e senha e uma cópia dos dados no aparelho, que vai para a conta quando há internet.
   Cada documento do app fica em gabaritai/<uid>/<lista>/<id>, como texto JSON. */
import { initializeApp } from 'firebase/app';
import { initializeAuth, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, reauthenticateWithCredential, EmailAuthProvider, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, doc, collection, getDoc, getDocs, getDocFromCache, getDocsFromCache, getDocsFromServer, getDocFromServer, writeBatch, increment, setDoc, deleteDoc, waitForPendingWrites, connectFirestoreEmulator } from 'firebase/firestore';

const app = initializeApp(window.CONFIG_NUVEM);
const auth = initializeAuth(app, { persistence: browserLocalPersistence }); // um lugar só: com dois, um login antigo podia voltar
const db = initializeFirestore(app, { localCache: persistentLocalCache() });
if (window.EMULADOR) { connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); connectFirestoreEmulator(db, '127.0.0.1', 8080); }

const primeira = new Promise(r => { const f = onAuthStateChanged(auth, u => { f(); r(u); }); });
const lugar = p => { const [, , uid, tipo, lista, id] = p.split('/'); return tipo === 'perfil' ? ['gabaritai', uid] : id ? ['gabaritai', uid, lista, id] : ['gabaritai', uid, lista]; };
const abre = s => { const v = s.exists() ? JSON.parse(s.data().s) : undefined; return { id: s.id, exists: s.exists(), data: () => v }; };
const marca = p => 'gabaritai:visto:' + p, visto = p => localStorage.getItem(marca(p));
/* Sem internet, uma lista nunca aberta neste aparelho viria vazia, e o app gravaria por cima do progresso. Melhor avisar. */
const semRede = () => Object.assign(new Error('sem rede'), { code: 'unavailable' });
/* Sem rede, vai direto à cópia do aparelho. Com rede ruim, usa a cópia depois de 6 s, se ela existir; se não, continua esperando o servidor. */
const le = async (servidor, copia, serve) => {
  const c = async () => { let s; try { s = await copia(); } catch { throw semRede(); } if (!serve(s)) throw semRede(); return s; };
  if (!navigator.onLine) return c();
  return new Promise((ok, no) => {
    const t = setTimeout(() => c().then(ok, () => {}), 6000), fim = f => v => { clearTimeout(t); f(v); };
    servidor().then(s => !s.metadata.fromCache || serve(s) ? fim(ok)(s) : fim(no)(semRede()), fim(no));
  });
};
/* A gravação já está segura no aparelho; não vale segurar a tela até o servidor responder. Recusa que chega depois vira aviso. */
const logo = p => { let r; p.catch(e => { if (r) window.APP?.falhou(e); }); return Promise.race([p, new Promise(ok => setTimeout(() => { r = 1; ok(); }, 3000))]); };

const eu = () => auth.currentUser, email = () => eu().email.toLowerCase(), so = async (...p) => { const s = await getDocFromServer(doc(db, ...p)); return s.exists() ? s.data() : null; };
const todos = async l => (await getDocsFromServer(collection(db, l))).docs.map(d => ({ ...d.data(), id: d.id }));

window.Nuvem = {
  /* Limite de cursos, liberações e Pix (apoio.js). */
  pix: () => so('config', 'pix'), poePix: v => setDoc(doc(db, 'config', 'pix'), v),
  liberacao: () => so('liberacoes', email()), souAdmin: async () => !!await so('admins', eu().uid), meuPedido: async () => !!await so('pedidos', eu().uid),
  pede: nome => setDoc(doc(db, 'pedidos', eu().uid), { email: email(), nome, t: Date.now() }),
  pedidos: async () => (await todos('pedidos')).sort((a, b) => a.t - b.t), liberados: async () => (await todos('liberacoes')).map(x => ({ ...x, email: x.id })),
  libera: (e, v, pedido) => { const b = writeBatch(db); b.set(doc(db, 'liberacoes', e), { ...(v.tudo ? { tudo: true } : { extra: increment(v.extra) }), t: Date.now() }, { merge: true }); if (pedido) b.delete(doc(db, 'pedidos', pedido)); return b.commit(); },
  tira: e => deleteDoc(doc(db, 'liberacoes', e)), recusa: id => deleteDoc(doc(db, 'pedidos', id)),
  quem: async () => { await primeira; return auth.currentUser; },
  entrar: (e, s) => signInWithEmailAndPassword(auth, e, s),
  criar: (e, s) => createUserWithEmailAndPassword(auth, e, s),
  esqueci: e => sendPasswordResetEmail(auth, e),
  sair: () => signOut(auth),
  confirma: s => reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, s)),
  apagaLogin: () => deleteUser(auth.currentUser),
  /* Devolve true se tudo já chegou ao servidor. */
  enviado: ms => Promise.race([waitForPendingWrites(db).then(() => true), new Promise(r => setTimeout(() => r(false), ms))]),
  doServidor: async p => (await getDocsFromServer(collection(db, ...lugar(p)))).docs.map(d => d.id),
  db: {
    doc: p => {
      const r = doc(db, ...lugar(p));
      return {
        get: async () => abre(await le(() => getDoc(r), () => getDocFromCache(r), s => s.exists())),
        set: v => logo(setDoc(r, { s: JSON.stringify(v), t: Date.now() })),
        delete: () => logo(deleteDoc(r)),
      };
    },
    collection: p => ({
      get: async () => {
        const c = collection(db, ...lugar(p)), s = await le(() => getDocs(c), () => getDocsFromCache(c), () => visto(p));
        if (!s.metadata.fromCache) localStorage.setItem(marca(p), '1');
        return { docs: s.docs.map(abre) };
      },
    }),
  },
};

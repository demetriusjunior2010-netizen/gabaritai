/* Roda o Python fora da tela, para um programa travado não travar o app. Pedidos e respostas estão explicados no fim. */
/* Monta em memória o pacote da biblioteca padrão a partir de py/stdlib.json, no formato (zip) que o Python espera. */
const TAB=(()=>{const t=new Uint32Array(256);for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[i]=c>>>0}return t})();
const crc=b=>{let c=~0>>>0;for(let i=0;i<b.length;i++)c=TAB[(c^b[i])&255]^(c>>>8);return~c>>>0};
function pacote(arqs){const E=new TextEncoder(),partes=[],dir=[];let pos=0;
  for(const{arquivo,fonte}of arqs){const n=E.encode(arquivo),d=E.encode(fonte),c=crc(d),cab=(sig,extra)=>{const h=new DataView(new ArrayBuffer(extra?46:30));let o=0;const u4=v=>{h.setUint32(o,v,true);o+=4},u2=v=>{h.setUint16(o,v,true);o+=2};
      u4(sig);if(extra)u2(20);u2(20);u2(0x800);u2(0);u2(0);u2(0x5a21);u4(c);u4(d.length);u4(d.length);u2(n.length);u2(0);if(extra){u2(0);u2(0);u2(0);u4(0);u4(pos)}return new Uint8Array(h.buffer)};
    dir.push(cab(0x02014b50,1),n);const l=cab(0x04034b50,0);partes.push(l,n,d);pos+=l.length+n.length+d.length}
  const tam=dir.reduce((s,x)=>s+x.length,0),f=new DataView(new ArrayBuffer(22));f.setUint32(0,0x06054b50,true);f.setUint16(8,arqs.length,true);f.setUint16(10,arqs.length,true);f.setUint32(12,tam,true);f.setUint32(16,pos,true);
  return new Blob([...partes,...dir,new Uint8Array(f.buffer)])}
const ARNES=`
import sys, io, json, time, traceback, ast, os, shutil, random
class _Muito(BaseException): pass
class _Falta(BaseException): pass
_sono = time.sleep
class _Saida(io.StringIO):
    def write(self, s):
        self.n = getattr(self, "n", 0) + len(s)
        if self.n > 2000000: raise _Muito()
        return super().write(s)
class _Teclado:
    # entrada de uma conversa: mostra o que foi digitado e avisa quando falta uma linha
    encoding = "utf-8"
    def __init__(self, linhas, sai): self.l = list(linhas); self.i = 0; self.sai = sai
    def readline(self, *a):
        if self.i >= len(self.l): raise _Falta()
        x = self.l[self.i]; self.i += 1; self.sai.write("\\x01" + x + "\\x02\\n"); return x + "\\n"
    def read(self, *a): return "".join(iter(self.readline, None))
    def readlines(self, *a): return list(iter(self.readline, None))
    def __iter__(self): return self
    def __next__(self): return self.readline()
    def fileno(self): raise io.UnsupportedOperation()
    def isatty(self): return False
    def flush(self): pass
class _Troca(ast.NodeTransformer):
    # "except:" sem tipo não pode engolir o aviso de que falta entrada
    def visit_ExceptHandler(self, n):
        self.generic_visit(n)
        if n.type is None or (isinstance(n.type, ast.Name) and n.type.id == "BaseException"):
            n.type = ast.copy_location(ast.Name("Exception", ast.Load()), n)
        return n
def _roda(cod, ent, linhas=None, semente=0):
    velho = sys.stdin, sys.stdout, sys.stderr, sys.getrecursionlimit(), os.getcwd()
    sai = _Saida(); conversa = linhas is not None
    shutil.rmtree("/tmp/projeto", ignore_errors=True); os.makedirs("/tmp/projeto"); os.chdir("/tmp/projeto")
    if conversa:
        random.seed(semente); time.sleep = lambda s=0: None
        sys.stdin = _Teclado(json.loads(linhas), sai)
    else:
        random.seed(); sys.stdin = io.StringIO(ent + ("" if ent.endswith("\\n") else "\\n"))
    sys.stdout = sys.stderr = sai
    erro = None; espera = False
    t = time.perf_counter()
    try:
        arv = compile(cod, "programa.py", "exec", ast.PyCF_ONLY_AST)
        exec(compile(_Troca().visit(arv) if conversa else arv, "programa.py", "exec"), {"__name__": "__main__"})
    except SystemExit:
        pass
    except _Falta:
        espera = True
    except _Muito:
        erro = {"tipo": "SaidaDemais", "msg": "", "linha": None}
    except SyntaxError as e:
        erro = {"tipo": type(e).__name__, "msg": e.msg or "", "linha": e.lineno}
    except BaseException as e:
        q = [f.lineno for f in traceback.extract_tb(e.__traceback__) if f.filename == "programa.py"]
        erro = {"tipo": type(e).__name__, "msg": str(e)[:300], "linha": q[-1] if q else None}
    finally:
        ms = (time.perf_counter() - t) * 1000
        sys.stdin, sys.stdout, sys.stderr = velho[:3]
        sys.setrecursionlimit(velho[3]); os.chdir(velho[4]); time.sleep = _sono
    return json.dumps({"saida": sai.getvalue(), "erro": erro, "ms": round(ms), "espera": espera})
`;
/* O Python usa "externref", que só existe a partir do Chrome 96. Sem isso ele trava calado, então a conferência vem antes. */
const moderno=()=>{try{return WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,1,111,0]))}catch{return false}};
let py;
const base=new URL("./",location.href).href;
const ligar=(async()=>{if(!moderno())throw{velho:1};
  /* Baixa tudo antes e entrega pronto: não depende do tipo de arquivo que o servidor informa. */
  WebAssembly.instantiateStreaming=async(r,i)=>WebAssembly.instantiate(await(await r).arrayBuffer(),i);
  importScripts("py/pyodide.js");const r=await fetch(base+"py/stdlib.json");if(!r.ok)throw Error("stdlib "+r.status);
  /* A biblioteca é montada aqui e entregue como se viesse do servidor: endereços "blob:" são barrados pela trava do app no Android. */
  const u=base+"py/python_stdlib.zip",zip=pacote(await r.json()),busca=self.fetch.bind(self);self.fetch=(x,o)=>String(x?.url||x)==u?Promise.resolve(new Response(zip)):busca(x,o);
  py=await loadPyodide({indexURL:base+"py/",lockFileURL:base+"py/lock.json",stdLibURL:u,fullStdLib:false});py.runPython(ARNES);
  /* O programa do aluno (ou da IA) não precisa de internet nem dos dados do app: tira os dois do alcance dele. */
  for(const n of["js","pyodide_js"])try{py.unregisterJsModule(n)}catch{}
  for(const n of["fetch","XMLHttpRequest","WebSocket","EventSource","WebTransport","indexedDB","caches","BroadcastChannel","Worker","importScripts","navigator"]){for(let o=self;o;o=Object.getPrototypeOf(o))try{delete o[n]}catch{}if(self[n])try{Object.defineProperty(self,n,{value:undefined})}catch{}}
  postMessage({t:"pronto"})})().catch(e=>{py=null;postMessage({t:"falha",velho:!!e?.velho,m:String(e?.message||e).slice(0,300)})});
const roda=(c,e,l=null,s=0)=>{const f=py.globals.get("_roda");try{return JSON.parse(l?f(c,e,JSON.stringify(l),s):f(c,e))}finally{f.destroy()}};
/* Pedidos: {id,cod,ent} roda com a entrada pronta; {id,cod,ger,ref}: "ger" cria a entrada grande e "ref" dá a saída certa;
   {id,cod,linhas,semente}: conversa, com todas as linhas digitadas até agora.
   Respostas: "ini" quando o programa começa (o relógio conta daí), "fim" com {saida,erro,ms,espera} e, se houver "ger", {esp}. */
onmessage=async({data:q})=>{await ligar;if(!py)return;
  try{let ent=q.ent??"",esp;
    if(q.ger){const g=roda(q.ger,"");ent=g.saida;const r=g.erro?g:roda(q.ref,ent);if(r.erro)throw Error("teste grande: "+r.erro.tipo);esp=r.saida}
    postMessage({t:"ini",id:q.id});postMessage({t:"fim",id:q.id,...roda(q.cod,ent,q.linhas,q.semente),...(q.ger?{esp}:{})})}
  catch(e){postMessage({t:"quebrou",id:q.id,m:String(e.message||e).slice(0,300)})}};

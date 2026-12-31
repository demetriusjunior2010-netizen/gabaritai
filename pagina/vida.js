/* Movimento e espera. Tudo segue a mesma curva: começa devagar, acelera e vai parando até o ponto, como um galho ao vento.
   Rápido (.18s): o que mais se toca no estudo — bolinhas do cartão, abas, voltar, Exercícios/Explicação, Corrigir e Perguntar.
   Médio (.36s): o resto. Os tempos ficam em estilo.css (--rapida e --media). */
const broto=(flor,parado)=>`<svg class="broto${parado?" cresceu":""}" viewBox="0 0 120 120" aria-hidden="true"><ellipse class="terra" cx="60" cy="108" rx="30" ry="6"/><g class="planta"><path class="caule" pathLength="1" d="M60 106C60 86 56 70 60 42"/><path class="fo f1" d="M59 82C40 85 27 75 22 58c19-3 34 6 37 24z"/><path class="fo f2" d="M58 66c1-19 14-30 35-31 0 19-13 32-35 31z"/>${flor?`<g class="fo f3">${[0,72,144,216,288].map(a=>`<ellipse class="petala" cx="60" cy="24" rx="8" ry="13" transform="rotate(${a} 60 37)"/>`).join("")}<circle class="miolo" cx="60" cy="37" r="7"/></g>`:`<path class="fo f3" d="M60 46c-10-10-10-23 0-34 10 11 10 24 0 34z"/>`}</g></svg>`;
/* Espera longa da IA: a planta cresce e, quando dá para medir, a barra anda junto. */
const crescendo=(t,p,id="",barra)=>`<div class="esp" role="status">${broto()}<div><b>${t}</b><p class="m"${id?` id="${id}"`:""}>${p}</p></div>${barra==null?"":`<span class="bar"><i id="gb" style="transform:scaleX(${barra})"></i></span>`}</div>`;
const gotas=t=>`<p class="m gt" role="status"><span class="gotas" aria-hidden="true"><i></i><i></i><i></i></span>${t}</p>`;
const ESQ=`<div class="esq" role="status"><span class="sr">Carregando…</span><i></i><i></i><i></i></div>`;
const barraDe=(a,b)=>`<span class="pg"><i style="width:${b?Math.round(a/b*100):0}%"></i></span>`;
const ICO=(o=>k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${o[k]||o.materias}</svg>`)({
  hoje:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  materias:'<path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4C7 17.9 10 18.5 12 20c2-1.5 5-2.1 8.5-1.8V4.8C17 4.5 14 5 12 6.5zM12 6.5V20"/>',
  simulados:'<circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 2.5h5"/>',
  fase2:'<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19zM13.5 7l3.5 3.5"/>',
  erros:'<path d="M5 3.5h14v17H5zM9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"/>',
  perfil:'<circle cx="12" cy="8" r="4"/><path d="M4 20.5c.8-4.3 4-6.3 8-6.3s7.2 2 8 6.3"/>',
  cores:'<path d="M12 3c5 0 9 3.4 9 7.8 0 3-2.3 4.7-4.8 4.7h-1.7c-1.5 0-2 1.5-1.1 2.6.9 1.2.2 2.9-1.4 2.9-5 0-9-4-9-9s4-9 9-9z"/><path d="M7.5 11.5h.01M10.5 7.5h.01M15.5 8h.01"/>'});
/* Abas: os botões ficam no lugar e só a marca desliza. */
let abasAntes="";
function pintaAbas(h){const e=$("nav"),s=h.replace(/aria-current="page"/g,"");if(s!=abasAntes){abasAntes=s;e.innerHTML=h&&`<i class="marca_"></i>`+h}
  else{const d=document.createElement("div");d.innerHTML=h;const n=e.querySelectorAll("button");d.querySelectorAll("button").forEach((b,i)=>b.hasAttribute("aria-current")?n[i].setAttribute("aria-current","page"):n[i].removeAttribute("aria-current"))}
  const i=[...e.querySelectorAll("button")].findIndex(b=>b.hasAttribute("aria-current"));if(i>=0)e.style.setProperty("--i",i);$("abas").hidden=!h}
/* A entrada só acontece quando a tela muda. Se a mesma tela é redesenhada no meio, continua de onde estava. */
let telaAntes="",entrou=0,ligeira=false,entraT;
function anima(chave){const e=$("app"),t=performance.now();
  if(chave!=telaAntes){telaAntes=chave;entrou=t;e.className="entra"+(ligeira?" ligeira":"");e.style.setProperty("--ja","0ms");clearTimeout(entraT);entraT=setTimeout(()=>e.className="",1100)}
  else if(e.className)e.style.setProperty("--ja",-Math.round(t-entrou)+"ms");
  ligeira=false}
document.addEventListener("click",e=>{ligeira=!!e.target.closest?.("#nav button,.back")},true);
/* Toque: uma gota que se espalha a partir do dedo. */
document.addEventListener("pointerdown",e=>{const b=e.target.closest?.(".b,.curso,.hoje button,.mats button,.tema");if(!b||b.disabled||document.documentElement.classList.contains("calma")||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const r=b.getBoundingClientRect(),d=2*Math.max(r.width,r.height),o=document.createElement("span");o.className="onda";o.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.append(o);setTimeout(()=>o.remove(),700)});

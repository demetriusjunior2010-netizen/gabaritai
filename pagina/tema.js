/* Aparência: claro, escuro ou automático, e as cores do app. Roda antes de a página aparecer e vale para este aparelho. */
const TEMAS=[["cartao","Cartão"],["floresta","Floresta"],["mar","Mar"],["por","Pôr do sol"],["ipe","Ipê"]],MODOS=[["escuro","Escuro"],["claro","Claro"],["auto","Automático"]];
const AP=(()=>{const K="gabaritai-aparencia",R=document.documentElement,P={modo:"escuro",tema:"cartao",calma:false},mq=matchMedia("(prefers-color-scheme: dark)");
  try{const v=JSON.parse(localStorage.getItem(K));if(MODOS.some(m=>m[0]==v?.modo))P.modo=v.modo;if(TEMAS.some(t=>t[0]==v?.tema))P.tema=v.tema;P.calma=v?.calma===true}catch{}
  const noite=()=>{try{if(self.Android?.noite)return Android.noite()}catch{}const t=R.dataset.theme;return t?t=="dark":mq.matches};
  const real=()=>P.modo=="auto"?noite()?"escuro":"claro":P.modo;
  function aplica(){R.dataset.modo=real();R.dataset.tema=P.tema;R.classList.toggle("calma",P.calma);
    try{self.Android?.aparencia?.(getComputedStyle(R).getPropertyValue("--bg").trim(),real()=="claro")}catch{}}
  const muda=(k,v)=>{P[k]=v;try{localStorage.setItem(K,JSON.stringify(P))}catch{}R.classList.add("troca");aplica();setTimeout(()=>R.classList.remove("troca"),700)};
  const reve=()=>{if(P.modo=="auto")aplica()};mq.addEventListener?.("change",reve);document.addEventListener("visibilitychange",reve);self.__noite=reve;
  aplica();return{P,real,muda}})();

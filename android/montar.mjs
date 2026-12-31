/* Junta a página (pasta pagina) e as partes do app em app/src/main/assets, no formato que WebViews antigos entendem.
   node montar.mjs            → app de verdade
   node montar.mjs --teste X  → monta em X ligado aos emuladores locais */
import { build, transform } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url)), raiz = join(aqui, '..'), cima = join(raiz, 'pagina'), web = join(aqui, 'web');
const teste = process.argv[2] === '--teste', saida = teste ? process.argv[3] : join(aqui, 'app/src/main/assets');
const v = JSON.parse(readFileSync(join(raiz, 'versao.json'), 'utf8')), alvo = 'chrome80';
rmSync(saida, { recursive: true, force: true }); mkdirSync(saida, { recursive: true });
const js = async (de, para) => writeFileSync(join(saida, para), (await transform(readFileSync(de, 'utf8'), { target: alvo, charset: 'utf8' })).code);
for (const f of ['tema.js', 'vida.js', 'estudo.js', 'conta.js', 'cursos.js', 'codigo.js', 'rodar.js', 'app.js']) await js(join(cima, f), f);
for (const f of ['ponte.js', 'app-android.js', 'apoio.js', 'ia.js']) await js(join(web, f), f);
const css = async (de, para) => writeFileSync(join(saida, para), (await transform(readFileSync(de, 'utf8'), { loader: 'css', target: alvo, charset: 'utf8' })).code);
await css(join(cima, 'estilo.css'), 'estilo.css'); await css(join(web, 'android.css'), 'android.css');
cpSync(join(cima, 'py'), join(saida, 'py'), { recursive: true, filter: f => !f.endsWith('.md') }); // o Python
for (const f of ['DejaVuSans.ttf', 'DejaVuSans-Bold.ttf']) cpSync(join(cima, f), join(saida, f));
for (const f of ['index.html', 'archivo.woff2', 'jspdf.umd.min.js']) cpSync(join(web, f), join(saida, f));
await build({ entryPoints: [join(web, 'nuvem.js')], outfile: join(saida, 'nuvem.js'), bundle: true, minify: true, format: 'iife', target: alvo, legalComments: 'none' });
// Object.hasOwn e Array.at só existem a partir do Chrome 93.
const nuvem = `window.CONFIG_NUVEM = ${readFileSync(join(web, 'firebase.json'), 'utf8').trim()};`;
writeFileSync(join(saida, 'config.js'), `Object.hasOwn=Object.hasOwn||((o,k)=>Object.prototype.hasOwnProperty.call(o,k));
Array.prototype.at=Array.prototype.at||function(i){return this[i<0?this.length+i:i]};
${teste ? 'window.CONFIG_NUVEM = {"apiKey":"teste","projectId":"demo-gabaritai","authDomain":"localhost"}; window.EMULADOR = true;' : nuvem}
window.ATUALIZACAO = ${teste ? '"/atualiza"' : '"https://raw.githubusercontent.com/demetriusjunior2010-netizen/gabaritai/main"'};
window.VERSAO = ${JSON.stringify(v.nome)};
`);
if (teste) { const p = join(saida, 'index.html'); writeFileSync(p, readFileSync(p, 'utf8').replace(/<meta http-equiv.*\n/, '')); }
console.log('Montado em', saida, 'versão', v.nome);

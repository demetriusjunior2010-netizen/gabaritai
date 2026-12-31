Python que roda dentro do app, sem internet: Pyodide 0.26.4 (Python 3.12), do pacote npm `pyodide`.

- `pyodide.js`, `pyodide.asm.js`, `pyodide.asm.wasm`: como vieram no pacote. Pyodide usa a licença MPL 2.0 (https://github.com/pyodide/pyodide).
- `stdlib.json`: a biblioteca padrão do Python em texto (licença PSF), sem os módulos que não servem para estudar. `../rodar.js` remonta o pacote na memória.
- `lock.json`: só os dados da versão, sem pacotes extras.

Precisa do Chrome ou Android System WebView 96 ou mais novo. Nos mais velhos, o app avisa.

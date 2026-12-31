# Gabaritaí

Cursinhos do zero para a prova que você escolher: Enem e OBMEP prontos, e outros criados com IA.

[Baixar o app para Android](https://raw.githubusercontent.com/demetriusjunior2010-netizen/gabaritai/main/Gabaritai-1.0.apk)

## Ligar o Firebase (uma vez)

O app usa o mesmo projeto do Minhas Notas (`minhas-notas-78878`).

1. **Salvar na conta.** Em [Firestore › Regras](https://console.firebase.google.com/project/minhas-notas-78878/firestore/rules), mantenha tudo o que já existe e cole este bloco logo abaixo da linha `match /databases/{database}/documents {`. Depois toque em **Publicar**.

   ```
   match /gabaritai/{uid} {
     allow read, write: if request.auth != null && request.auth.uid == uid;
     match /{lista}/{id} {
       allow read, write: if request.auth != null && request.auth.uid == uid;
     }
   }
   ```

2. **IA.** Em [AI Logic](https://console.firebase.google.com/project/minhas-notas-78878/ailogic), toque em **Começar** e escolha **Gemini Developer API**. Fique no plano Spark, que não cobra.

Sem o passo 1, o app só funciona sem conta. Sem o passo 2, só o conteúdo pronto funciona.

## Pastas

- `pagina/`: telas, motor de estudo e cursos prontos (a mesma página que roda no Claude).
- `android/`: o aplicativo. `web/` tem login, IA, backup e atualização.
- `versao.json`: o que o app consulta para saber se há versão nova.

## Lançar uma versão

1. Em `versao.json`, aumente `codigo` e mude `nome`, `novidades` e `arquivo`.
2. Em `android/`: `npm install`, `npm run montar` e `GABARITAI_CHAVE=/caminho/chave.properties gradle assembleRelease`.
3. Copie `app/build/outputs/apk/release/app-release.apk` para a raiz com o nome de `arquivo` e ponha o SHA-256 dele em `versao.json`.
4. Envie tudo junto para a `main`. Os celulares avisam sozinhos.

A chave de assinatura fica fora do repositório. Sem ela, o Android não aceita atualizar o app já instalado.

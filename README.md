# Gabaritaí

Cursinhos do zero para a prova que você escolher: cada pessoa cria os seus com IA.

[Baixar o app para Android](https://raw.githubusercontent.com/demetriusjunior2010-netizen/gabaritai/main/Gabaritai-1.8.apk)

## Firebase

O app tem projeto próprio: `gabaritai-fce06`, separado do Minhas Notas. A ligação fica em `android/web/firebase.json`.

1. **Login:** Authentication › E-mail/senha ativado.
2. **Banco:** as regras do Firestore são as de `android/firestore.rules`.
3. **IA:** AI Logic com **Gemini Developer API**, no plano Spark, que não cobra.
4. **App Check:** a IA só responde ao aplicativo verificado pelo Google. Em App Check › Apps, registre o app Android com **Play Integrity** e este SHA-256:

   ```
   EE:33:68:F3:F5:D1:87:5A:A3:A3:FC:70:2A:C7:A4:F5:12:39:49:32:8A:23:30:E7:A4:01:31:0B:13:A6:83:DD
   ```

   Como o app não está na Play Store, nas configurações avançadas não exija `PLAY_RECOGNIZED` nem `LICENSED`, e use integridade do dispositivo (*device integrity*). A Play Integrity API precisa estar ativada no Google Cloud do projeto.

5. **Quem administra:** em Authentication › Users, copie o UID da sua conta. Em Firestore › Dados, crie a coleção `admins` com um documento cujo ID é esse UID (pode ter um campo qualquer). Só pelo console dá para criar administradores.

## Treino de código

Quando a prova pede ou aproveita programação, o curso ganha a aba Código (`pagina/codigo.js`). O Python roda dentro do app, sem internet, em `pagina/rodar.js`, com os arquivos de `pagina/py/`. Ele precisa do Android System WebView 96 ou mais novo.

- A IA cria cada problema com duas soluções diferentes. O app só aceita o problema se as duas derem a mesma resposta nos testes.
- Em Perfil, dá para ligar ou desligar o treino em qualquer curso.

## Criação de cursos

`android/web/ia.js` começa por um modelo do Gemini e chama o outro se o primeiro demorar ou parar no meio. Enquanto a IA escreve, o serviço `Trabalho.java` mantém o app vivo com a tela apagada, e uma notificação avisa quando o curso fica pronto. Tirar o app da lista de recentes para tudo; o botão Continuar retoma as explicações que faltam.

## Limite de cursos, Pix e presentes

Cada pessoa tem 3 cursos. R$ 5 liberam mais 5. Os números ficam no começo de `android/web/apoio.js`.

- Quem administra vê, em Sua conta, onde cadastrar a chave Pix, os avisos de "já paguei" e o campo para liberar cursos pelo e-mail. A chave fica no Firestore, não no repositório.
- O app não sabe se o Pix caiu: confira no banco antes de liberar.
- As regras impedem que alguém libere cursos para si. A contagem de cursos é feita pelo app.

## Pastas

- `pagina/`: telas e motor de estudo (a mesma página que roda no Claude). `tema.js` tem os temas e `vida.js` as animações, telas de espera e o deslize entre abas.
- `android/`: o aplicativo. `web/` tem login, IA, backup e atualização.
- `versao.json`: o que o app consulta para saber se há versão nova.

## Lançar uma versão

1. Em `versao.json`, aumente `codigo` e mude `nome`, `novidades` e `arquivo`.
2. Em `android/`: `npm install`, `npm run montar` e `GABARITAI_CHAVE=/caminho/chave.properties gradle assembleRelease`.
3. Copie `app/build/outputs/apk/release/app-release.apk` para a raiz com o nome de `arquivo` e ponha o SHA-256 dele em `versao.json`.
4. Envie tudo junto para a `main`. Os celulares avisam sozinhos.

A chave de assinatura fica fora do repositório. Sem ela, o Android não aceita atualizar o app já instalado.

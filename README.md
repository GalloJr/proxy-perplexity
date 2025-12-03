# Perplexity Proxy (OpenAI-Compatible) para Dyad

Proxy HTTP simples em Node.js/Express que expõe a API da Perplexity como um endpoint compatível com o padrão OpenAI (`/v1/chat/completions`), permitindo usar modelos como `sonar-pro` diretamente no Dyad como **Custom Provider**.[web:29][web:7]

## Requisitos

- Node.js 18+ instalado.
- Uma **Perplexity API Key** válida, obtida no painel da Perplexity (`PERPLEXITY_API_KEY`).[web:36][web:25]

## Instalação

git clone https://github.com/GalloJr/proxy-perplexity
cd proxy-perplexity

npm install

Crie um arquivo `.env` na raiz com:

PERPLEXITY_API_KEY=SUA_CHAVE_AQUI
PORT=9923

## Execução

npm start

O servidor iniciará em:
http://localhost:9923


## Endpoint exposto

O proxy implementa:

POST /chat/completions

Ele recebe o payload no formato OpenAI e encaminha para:
POST https://api.perplexity.ai/chat/completions

incluindo o header:
Authorization: Bearer PERPLEXITY_API_KEY

## Teste rápido via curl
curl http://localhost:9923/chat/completions
-H "Content-Type: application/json"
-d '{
"model": "sonar-pro",
"messages": [
{ "role": "user", "content": "Teste rápido de API, responda OK." }
]
}'

Se tudo estiver correto, você receberá um JSON de resposta no formato de Chat Completions da Perplexity, com `choices[0].message.content` contendo o texto gerado.[web:29][web:92]

## Uso com Dyad

1. Abra **Settings → Model Providers → Add Custom Provider**.
2. Preencha:
   - **Provider ID**: `perplexity`
   - **Display Name**: `Perplexity Proxy`
   - **API Base URL**: `http://localhost:9923`
   - **Environment Variable**: *(opcional, pode deixar em branco se a key estiver só no `.env` do proxy).*[web:7][web:43]
3. Dentro desse provider, clique em **Add Custom Model** e use:
   - **Model ID**: `sonar-pro`  
   - **Name**: `Perplexity Sonar Pro`  
   - Campos opcionais (Max Output Tokens, Context Window) podem ser ajustados conforme sua preferência.[web:29][web:122]

Depois disso, o modelo aparecerá na lista de modelos do Dyad e poderá ser usado normalmente em chats e apps.

## Ajuste de tamanho de payload

Para suportar prompts maiores enviados pelo Dyad, o proxy configura o parser JSON com limite aumentado:

app.use(express.json({ limit: "10mb" }));
Se necessário, ajuste esse valor (`10mb`, `20mb`, etc.), levando em conta memória disponível e segurança.[web:103][web:124]

---

Este projeto respeita os termos de uso e propriedade intelectual da Perplexity; use a API apenas conforme as políticas oficiais e nunca exponha sua API key em repositórios públicos.[web:36][web:25]
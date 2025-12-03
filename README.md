# Perplexity Proxy (OpenAI-Compatible) para Dyad

Proxy HTTP simples em Node.js/Express que expõe a API da Perplexity como endpoints compatíveis com o padrão OpenAI (`/chat/completions`), permitindo usar modelos como `sonar-pro` diretamente no Dyad como **Custom Provider** ou em qualquer cliente compatível com OpenAI.

---

## Recursos

- Rota de status em HTML (`/` ou `/status`) para checar status no navegador.
- Rota `POST /chat/completions` que encaminha para `https://api.perplexity.ai/chat/completions`. 
- Suporte a payloads grandes via `express.json({ limit: "10mb" })`. 
- Opções de execução:
  - Windows como serviço (node-windows).
  - Linux com systemd.
  - Docker / Docker Compose.

---

## Requisitos

- Node.js 18+ instalado.  
- Uma **Perplexity API Key** válida (`PERPLEXITY_API_KEY`), obtida no painel da Perplexity.

---

## Configuração do projeto

Clone o repositório e instale as dependências:

git clone https://seu-repo-aqui.git
cd proxy-perplexity

npm install

Crie um arquivo `.env` na raiz:

PERPLEXITY_API_KEY=SUA_CHAVE_AQUI
PORT=9923

> Nunca commite o `.env`. O projeto inclui um `.gitignore` ignorando `.env` e variações.

---

## Executando em modo desenvolvimento

npm start

O servidor iniciará normalmente em:

http://localhost:9923

Rotas principais:

- `GET /` – página HTML simples exibindo status “working”.  
- `GET /status` – mesma ideia, pode ser usada por monitoria externa.  
- `POST /chat/completions` – proxy de chat compatível com OpenAI → Perplexity.

---

## Teste rápido via curl

Com o proxy rodando:

curl http://localhost:9923/chat/completions
-H "Content-Type: application/json"
-d '{
"model": "sonar-pro",
"messages": [
{ "role": "user", "content": "Teste rápido de API, responda OK." }
]
}'

Se tudo estiver correto, você receberá um JSON no formato de Chat Completions (campo `choices[0].message.content` com a resposta).

---

## Uso com Dyad

1. Abra **Settings → Model Providers → Add Custom Provider**.  
2. Preencha:  
   - **Provider ID**: `perplexity`  
   - **Display Name**: `Perplexity Proxy`  
   - **API Base URL**: `http://localhost:9923`  
   - **Environment Variable**: opcional (a key já está no `.env` do proxy).

3. Dentro desse provider, clique em **Add Custom Model**:  
   - **Model ID**: `sonar-pro` (ou outro modelo válido da Perplexity).  
   - **Name**: `Perplexity Sonar Pro`  
   - **Max Output Tokens / Context Window**: opcionais; ajuste conforme sua preferência.

Depois disso, o modelo aparecerá na lista de modelos do Dyad e poderá ser usado normalmente.

---

## Executando como serviço no Windows

Este projeto inclui um script `install.js` usando o pacote `node-windows` para registrar o proxy como serviço.

### 1. Instalar dependência

npm install node-windows --save-dev

### 2. Script `install.js`

D:\Projects\proxy-perplexity\install.js

### 3. Instalar o serviço

Abra um **Prompt de Comando como Administrador**:

cd D:\Projects\proxy-perplexity
node install.js

Depois, verifique em `services.msc` o serviço **PerplexityProxy** (configurado como Automático).

### 4. Script `uninstall.js`

D:\Projects\proxy-perplexity\uninstall.js

---

## Executando como serviço no Linux (systemd)

Supondo que o projeto fique em `/opt/proxy-perplexity`:

sudo mkdir -p /opt/proxy-perplexity
sudo chown $USER:$USER /opt/proxy-perplexity
cd /opt/proxy-perplexity

clone ou copie os arquivos
npm install

Crie o `.env` em `/opt/proxy-perplexity/.env` como descrito antes.

Crie a unidade systemd em `/etc/systemd/system/perplexity-proxy.service`:

[Unit]
Description=Perplexity Proxy (OpenAI-compatible)
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/proxy-perplexity
ExecStart=/usr/bin/node index.js
Restart=always
RestartSec=5
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target

## Ative o serviço:

sudo systemctl daemon-reload
sudo systemctl enable perplexity-proxy
sudo systemctl start perplexity-proxy
sudo systemctl status perplexity-proxy

O proxy ficará rodando em background e iniciará automaticamente com o sistema.

---

## Execução via Docker

### Dockerfile

Na raiz do projeto

### docker-compose.yml

Na raiz do projeto

## Subir o container:

docker compose up -d
docker compose logs -f perplexity-proxy

O proxy ficará acessível em `http://localhost:9923` (ou pelo host configurado).

---

## Notas de segurança e limites

- **Proteja sua API key**: mantenha o `.env` fora do Git e use variáveis de ambiente em produção/dockers.  
- **Limite de payload**: o `express.json({ limit: "10mb" })` pode ser ajustado se você trabalhar com prompts muito grandes ou anexos via Dyad; valores muito altos podem consumir mais memória.  
- **Custos e quotas**: todo o consumo passa pela mesma conta/planos da Perplexity associados à sua key. Monitore o uso no painel da Perplexity.

Este projeto respeita os termos de uso e a propriedade intelectual da Perplexity; use a API apenas conforme as políticas oficiais e nunca exponha chaves em repositórios públicos.
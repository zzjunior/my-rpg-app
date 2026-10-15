# **🎲 Plano de Projeto: VTT & RPG Assistant D\&D 5e (Personal Edition)**

## **1\. Visão Geral do Projeto**

O **D\&D 5e VTT & AI Assistant** é uma plataforma web desenvolvida para uso pessoal e com amigos em sessões de RPG de mesa online (D\&D 5ª Edição). O foco é aliar a automação de fichas e salas síncronas com uma funcionalidade inovadora: **NPCs controlados por IA com interação por voz em tempo real (STT / TTS) e aprovação humana (Human-in-the-Loop)** pelo Mestre.

## **2\. Requisitos e Funcionalidades do Sistema**

### **2.1. Autenticação e Perfis**

> * **Cadastro Simplificado & Login:** Criação de conta com email/senha (implementado — ver [auth-architecture.md](./auth-architecture.md)). Login Social com Google (OAuth 2.0) fica para depois: exige credenciais do Google Cloud Console que o projeto ainda não tem.  
> * **Perfil do Usuário:** Armazenamento de preferências e listagem de fichas e campanhas.
> * **Credenciais de IA por usuário:** cada usuário conecta sua própria chave de IA (ex.: Gemini), guardada criptografada — o app funciona como um "hub" onde cada Mestre traz a IA que quiser (gratuita ou paga), sem depender de uma chave global do servidor nem de OAuth. Schema já existe (`ai_credentials`); a tela de gerenciamento ainda não foi construída.

### **2.2. Módulo de Fichas D\&D 5e (Player & SRD 5.1)**

> * **Criação e Gestão:** Raças, Classes, Antecedentes, Perícias e Talentos. Cálculo dinâmico de modificadores, Iniciativa, CA e PV.  
> * **Grimório e Inventário:** Slots de magia, concentração, itens, peso e sintonização.  
> * **Sincronização em Tempo Real:** Alterações (PV, dano, condições) refletem instantaneamente no painel do Mestre.

### **2.3. Módulo de Salas e Mesas Virtuais (VTT)**

> * **Modo Mestre (DM):** Gestão de cena, monitor de jogadores, turn tracker e painel de NPCs.  
> * **Modo Jogador:** Ficha integrada, rolador de dados com histórico e chat.  
> * **Comunicação:** WebSockets (Socket.io) para sincronização de rolagens e status.

### **2.4. Módulo de IA: Agentes de NPCs & Voz (Human-in-the-Loop)**

> * **Entrada de Voz (STT):** O jogador usa Push-to-Talk. O navegador transcreve a fala localmente (Web Speech API) a custo zero.  
> * **Processamento LLM:** Texto transcrito \+ contexto do NPC vão para o Gemini (Flash/Pro) usando a API Key do usuário.  
> * **Aprovação do Mestre:** A IA responde na tela do Mestre, que pode editar, rejeitar ou aprovar a fala.  
> * **Saída de Voz (TTS):** Texto aprovado é reproduzido para a sala via Web Speech Synthesis API nativa.

## **3\. Arquitetura de Hospedagem & Infraestrutura (Cenário "Tudo-em-Um" Gratuito)**

Para manter os custos zerados, evitar limitações de tempo de conexão em hospedagens compartilhadas (como problemas com WebSockets) e utilizar o limite de 1 serviço ativo das plataformas freemium, adotaremos a estratégia de um **Single Container App (Monolito com Docker)**.

### **3.1. Estratégia de Containerização (Docker)**

Todo o sistema (Frontend e Backend) rodará dentro de um único serviço na nuvem:

> 1. **Frontend Estático:** O React (Vite) é "buildado" no processo do Docker (estágio Node), gerando uma pasta dist.  
> 2. **Backend Python (FastAPI):** O servidor Python fará o papel duplo:  
   * Gerenciar o WebSocket (python-socketio) para salas e mensagens.  
   * Conversar com a API do Gemini.  
   * **Servir a pasta estática do Frontend** (StaticFiles montado em `/`).
>
> Decisão detalhada e justificativa em [architecture.md](./architecture.md).

### **3.2. Distribuição dos Componentes**

| Camada | Tecnologia | Plataforma / Hospedagem | Justificativa   |
| :---- | :---- | :---- | :---- |
| Banco de Dados | MySQL 8.0 | Hostinger (Plano Compartilhado) | O MySQL já existe no seu plano. Basta habilitar o Acesso Remoto no hPanel para permitir a conexão do container. |
| Aplicação (Front \+ Back) | Docker (Node.js para build do frontend \+ Python/FastAPI no backend) | Render ou Koyeb | Ambos possuem suporte a Docker no plano gratuito. Mantém a aplicação unificada usando apenas a cota de 1 serviço. |

### **3.3. Comparativo para Deploy (Render vs Koyeb)**

> * **Render (Free Web Service):** Melhor performance em picos. O container entra em "sleep" após 15 min sem uso (causando um cold start de \~1 min na próxima visita), mas WebSockets ativos impedem o sleep durante o jogo.  
> * **Koyeb (Eco Tier):** Não hiberne e fica online 24/7. Limitação de 0.1 vCPU, o que pode gerar gargalos se muitos jogadores rolarem dados ou invocarem a IA simultaneamente. Deploy via Docker muito fluido.

### **3.4. Configuração do Banco Externo**

O acesso ao MySQL externo será configurado pela variável `DATABASE_URL`, no formato aceito pelo Prisma: `mysql://usuario:senha@host:porta/banco`. Credenciais ficam apenas no `.env` local ou nas variáveis secretas do provedor de deploy; o arquivo `.env.example` contém somente valores ilustrativos.

## **4\. Stack Tecnológica Detalhada**

> * **Frontend:** React (Vite), TypeScript, Tailwind CSS, Web Speech API (STT/TTS nativo).  
> * **Backend:** Python, FastAPI, python-socketio (WebSockets padrão sem necessidade de Redis).  
> * **Banco e ORM:** MySQL remoto (Hostinger) com SQLAlchemy 2.0 (async) \+ Alembic.  
> * **Inteligência Artificial:** SDK google-genai (Gemini Pro/Flash).  
> * **Infraestrutura:** Docker (Dockerfile multi-stage build: Node para o frontend, Python para o backend).
>
> Backend migrado de Node.js/Express para Python/FastAPI em 2026-09-30 — ver [architecture.md](./architecture.md) para o histórico da decisão e [development.md](./development.md) para rodar o ambiente local.

## **5\. Estrutura do Banco de Dados (MySQL / SQLAlchemy)**

\[Users\] (id, email, username, password\_hash, created\_at) — `google_id` fica de fora ate o Google OAuth ser implementado de verdade (ver [auth-architecture.md](./auth-architecture.md))  
\[AI\_Credentials\] (id, user\_id, provider, encrypted\_api\_key, created\_at, updated\_at) — chave de IA por usuario, criptografada, nao e uma env var global  
\[Characters\] (id, user\_id, class, stats\_json, spells\_json, inventory\_json, hp...)  
\[Campaigns\] (id, dm\_id, room\_code, scene\_context...)  
\[Campaign\_Players\] (campaign\_id, user\_id, character\_id)  
\[NPCs\] (id, campaign\_id, personality\_prompt, voice\_config...)  
\[Session\_Logs\] (id, campaign\_id, sender\_type, content...)

`Users` e `AI_Credentials` ja estao implementados e migrados (Alembic); as demais tabelas ainda nao existem.

## **6\. Roadmap de Implementação**

> 1. **Fase 1: Preparação de Ambiente (Docker & MySQL)**  
   * Configurar IP remoto do MySQL na Hostinger.  
   * Criar o repositório monolítico (uma pasta client, uma pasta server).  
   * Escrever o Dockerfile que faz o build do client e expõe a porta para o server.  
> 2. **Fase 2: Autenticação e Fichas**  
   * Desenvolver UI da ficha de D\&D e CRUD completo conectado via Prisma.  
> 3. **Fase 3: Motor de Sala (VTT & Socket.io)**  
   * Implementar salas de jogo e rolador de dados.  
   * Testar o Socket.io rodando no container (Render/Koyeb).  
> 4. **Fase 4: Integração Gemini e Fluxo de Voz**  
   * Adicionar botões Push-to-Talk (Web Speech API).  
   * Criar a ponte Node.js \-\> Gemini \-\> Mestre (Painel de aprovação).  
> 5. **Fase 5: Deploy e Teste de Estresse**  
   * Subir o Dockerfile final no Render ou Koyeb.  
   * Fazer sessão teste com os amigos para avaliar latência de áudio e cold starts.

## 7. Fontes de Referência D&D

Estas publicações são fontes web de consulta para regras, conteúdo de personagens, monstros e arquétipos. Devem ser consultadas quando uma tarefa depender desses assuntos; não devem ser copiadas integralmente nem armazenadas no repositório.

| Fonte | URL | Status de leitura web |
| :---- | :---- | :---- |
| Guia do Mestre | https://online.anyflip.com/brfv/hydx/mobile/index.html#p=1 | A publicação abre, mas o HTML expõe as páginas como imagens; texto integral não foi extraído. |
| Guia do Jogador | https://online.anyflip.com/yxmn/ahei/mobile/index.html#p=1 | A publicação abre, mas o HTML expõe as páginas como imagens; texto integral não foi extraído. |
| Guia dos Monstros | https://online.anyflip.com/iyqz/ggdt/mobile/index.html | A publicação abre, mas o HTML expõe as páginas como imagens; texto integral não foi extraído. |
| Novos Arquétipos | https://anyflip.com/ciugb/rcjb | A publicação e a versão textual são localizáveis, mas a rota `/basic` retornou HTTP 403 durante a consulta. |

As páginas foram verificadas em 2026-08-26. Os PDFs fornecidos localmente em `docs/` foram convertidos em contextos Markdown com o mesmo nome-base. O agente deve informar explicitamente quando uma consulta web não permitir confirmar o texto necessário e deve preferir o SRD ou uma fonte licenciada quando a implementação exigir dados estruturados.

## 8. Status de Implementação

* **Fase 1 iniciada:** estrutura monolítica criada com `client` React/Vite e `server` Python/FastAPI (migrado de Node/Express/TypeScript em 2026-09-30, ver [architecture.md](./architecture.md)).
* **Containerização:** `Dockerfile` multi-stage (Node para build do frontend, Python para o backend) validado localmente; expõe a porta 3000. `docker-compose.yml` criado para desenvolvimento local com hot reload.
* **Marco técnico:** endpoint `GET /api/health` disponível para verificar o servidor; documentação automática da API em `/docs` (Swagger, nativo do FastAPI).
* **Documentação de colaboração:** [CONTRIBUTING.md](../CONTRIBUTING.md) (fluxo de branches/commits) e [development.md](./development.md) (setup local via Docker) criados para onboarding de outro desenvolvedor no time.
* **Design system:** Tailwind CSS v4 + shadcn/ui (Base UI) configurados e implementados, ver [design-system.md](./design-system.md).
* **Autenticação e rotas:** cadastro/login com email/senha implementados (JWT em cookie httpOnly), schema `users` + `ai_credentials` migrado via Alembic (MySQL em dev via Docker e em produção), rotas `/login`, `/cadastro`, `/` e `/configuracoes` (protegidas) no frontend — ver [auth-architecture.md](./auth-architecture.md).
* **Credenciais de IA por usuário:** CRUD completo (`/api/ai-credentials`) e tela `/configuracoes` implementados — usuário cola o próprio token de qualquer provedor (Gemini, OpenAI, Anthropic ou outro), sem OAuth, chave criptografada no banco.
* **Hub pós-login imersivo:** casca do app com navegação responsiva (sidebar no desktop, abas inferiores no mobile), páginas Taverna, Heróis, Mesas, Grimório Arcano e Perfil, tema escuro padrão com alternância e ambientação de RPG em CSS. Heróis e Mesas por enquanto são estados vazios temáticos. Ver [spec](./superpowers/specs/2026-10-15-hub-shell-design.md) e [design-system.md](./design-system.md).
* **Deploy:** `render.yaml` configurado (Blueprint do Render, deploy automático a partir de `main`) — ver [deploy.md](./deploy.md).
* **Pendente:** Google OAuth, validar token de IA contra a API do provedor, usar a credencial numa chamada de IA de verdade, salas via python-socketio, fichas/campanhas (`Characters`, `Campaigns`, `NPCs`, `Session_Logs`).
# Arquitetura do Projeto — Migração de Backend (Node → Python)

> **Status:** Implementado (infraestrutura base) — ver seção 14 para o que ainda falta portar (autenticação, sockets, IA).
> **Data:** 2026-09-30
> **Relacionado a:** [context-plan-app.md](./context-plan-app.md) (plano de produto e stack original em Node.js)
> **Escopo deste documento:** decisão de arquitetura sobre trocar o backend de Node.js/Express para Python/FastAPI, mantendo o restante do plano de produto inalterado.

Este documento é um registro de decisão de arquitetura (ADR). Ele existe para que qualquer pessoa (ou agente) retomando o projeto entenda *por que* a stack mudou, *o que* mudou de fato e *o que* continua valendo do plano original, sem precisar reconstruir esse raciocínio do zero.

---

## 1. Contexto

O projeto está na Fase 1 do roadmap (ver `context-plan-app.md`, seção 8): a estrutura monolítica `client`/`server` foi criada, o `Dockerfile` multi-stage compila e expõe a porta 3000, e existe um único endpoint (`GET /api/health`). Nenhum schema de banco (Prisma), autenticação, socket ou integração com IA foi implementado ainda — o `client` é o scaffold padrão do Vite, sem Tailwind instalado.

Esse estado inicial é o motivo pelo qual esta decisão está sendo tomada agora: o custo de trocar o backend é baixo (não existe lógica de negócio para reescrever), mas o custo só cresce a cada sprint que passa em Node.

**Motivação da troca:**
- Preferência/familiaridade do desenvolvedor com Python para a próxima fase do projeto.
- FastAPI oferece tipagem forte (Pydantic), WebSockets nativos e documentação automática (OpenAPI), o que reduz atrito para um projeto solo mantido de forma intermitente.
- Nenhuma dependência já construída (Prisma schema, rotas, sockets) prende o projeto ao Node no backend.

**O que este documento não decide:** se a migração deve acontecer imediatamente ou em qual sprint — isso é uma decisão de planejamento, registrada em `context-plan-app.md` quando confirmada.

---

## 2. Decisão e Alternativas Consideradas

| Decisão | Escolha | Alternativas descartadas | Motivo |
|---|---|---|---|
| Framework web | **FastAPI** | Django, Flask | Django é "baterias inclusas" demais para um monolito pequeno (admin, ORM próprio, templates que não usaremos). Flask não tem async/WebSocket nativo tão maduro quanto FastAPI. |
| Realtime | **python-socketio** (ASGI) montado junto ao FastAPI | WebSockets nativos do FastAPI/Starlette | O client já tem `socket.io-client` instalado (`client/package.json`) e o plano de produto já assume semântica de salas do Socket.io. Manter o protocolo evita reescrever a camada de client. |
| ORM | **SQLAlchemy 2.0 (async) + Alembic** | Tortoise ORM, SQLModel | SQLAlchemy + Alembic é o par mais maduro e documentado para migrations com MySQL remoto; SQLModel foi considerado mas ainda é menos maduro para migrations complexas. |
| Driver MySQL | `asyncmy` | `aiomysql`, `PyMySQL` | `asyncmy` tem melhor performance em async puro; fallback para `aiomysql` se houver problema de compatibilidade com a Hostinger. |
| Validação/schemas | **Pydantic v2** | — | Nativo do FastAPI, sem alternativa real dentro do ecossistema. |
| SDK Gemini | **`google-genai`** (Python) | Chamadas HTTP manuais | SDK oficial, paridade de recursos com o `@google/genai` usado hoje no plano Node. |
| OAuth Google | **Authlib** | `google-auth`, implementação manual | Authlib cobre o fluxo OAuth2 completo (login social) com menos código boilerplate. |
| Servidor ASGI | **Uvicorn** | Hypercorn | Uvicorn é o padrão de facto para FastAPI e mais simples de configurar em Docker. |
| Build do frontend | **Mantém Node no estágio de build do Docker** | Servir frontend por outro meio | O client continua React/Vite/TS — não há motivo para trocar, e o Node já é necessário só para `npm run build`. |

---

## 3. Stack Tecnológica (Antes → Depois)

| Camada | Antes (Node) | Depois (Python) | Muda? |
|---|---|---|---|
| Frontend | React (Vite), TypeScript, Tailwind CSS, Web Speech API | *idêntico* | Não |
| Backend | Node.js, Express, Socket.io | Python 3.12, FastAPI, python-socketio, Uvicorn | **Sim** |
| ORM / Migrations | Prisma | SQLAlchemy 2.0 (async) + Alembic | **Sim** |
| Banco de dados | MySQL 8.0 (Hostinger, remoto) | *idêntico* | Não |
| IA | `@google/genai` (Gemini) | `google-genai` (Gemini) | Sim (SDK, não o provedor) |
| Autenticação | passport / lib Node equivalente | Authlib | **Sim** |
| Containerização | Docker multi-stage (2 estágios, ambos Node) | Docker multi-stage (3 estágios: Node p/ client, Python p/ server) | **Sim** (estrutura do Dockerfile) |
| Hospedagem | Render ou Koyeb (free, Docker) | *idêntico* | Não |
| Lint/format | oxlint (client) | ruff (server, novo) | Adiciona ferramenta |
| Testes | não definido | pytest (server) | Adiciona ferramenta |

**Node.js continua no projeto?** Sim — exclusivamente como toolchain de build do `client` (Vite/React/TypeScript). Não roda mais como runtime de aplicação.

---

## 4. Schema (Banco de Dados)

O modelo de dados conceitual definido em `context-plan-app.md` (seção 5) não muda — apenas a ferramenta que o materializa (Prisma → SQLAlchemy/Alembic). Nenhum schema Prisma chegou a ser escrito, então não há migração de dados a fazer, só a modelagem inicial em SQLAlchemy.

```
User          (id, email, username, google_id, created_at, ...)
Character     (id, user_id → User, class, stats_json, spells_json, inventory_json, hp, ...)
Campaign      (id, dm_id → User, room_code, scene_context, created_at, ...)
CampaignPlayer(campaign_id → Campaign, user_id → User, character_id → Character)
NPC           (id, campaign_id → Campaign, personality_prompt, voice_config, ...)
SessionLog    (id, campaign_id → Campaign, sender_type, content, created_at, ...)
```

**Convenções propostas:**
- Nomes de tabela em `snake_case` plural (`users`, `characters`, `campaigns`, `campaign_players`, `npcs`, `session_logs`) — convenção idiomática do SQLAlchemy/Alembic, diferente do PascalCase singular usado como notação conceitual no plano original.
- Campos JSON (`stats_json`, `spells_json`, `inventory_json`) mapeados como `JSON` do SQLAlchemy, validados na borda por schemas Pydantic específicos (ex.: `CharacterStats`, `SpellSlot`).
- Toda alteração de schema passa por uma migration Alembic versionada — nunca alterar tabelas manualmente no MySQL da Hostinger.

---

## 5. Estrutura (Arquitetura de Containers e Camadas)

O modelo "Single Container App" descrito em `context-plan-app.md` (seção 3) é mantido integralmente — só o que roda dentro do container Python muda.

```
┌─────────────────────────────────────────────┐
│  Container único (Render / Koyeb, free tier) │
│                                               │
│  Uvicorn (ASGI)                              │
│   ├─ FastAPI app        → REST (/api/**)     │
│   ├─ python-socketio    → WebSockets (salas) │
│   └─ StaticFiles        → serve client/dist  │
└─────────────────────────────────────────────┘
                    │
                    ▼
        MySQL 8.0 remoto (Hostinger)
                    │
                    ▼
        Gemini API (google-genai, chave do usuário)
```

Camadas dentro do backend (arquitetura em camadas simples, sem over-engineering para um projeto solo):

```
routers/   → endpoints HTTP (FastAPI routers), fino, delega para services
sockets/   → handlers de eventos Socket.io (salas, rolagens, chat)
services/  → regras de negócio (ficha, campanha, NPC, IA)
models/    → modelos SQLAlchemy (tabelas)
schemas/   → modelos Pydantic (entrada/saída da API)
db.py      → engine, sessão async, dependência de banco
main.py    → cria o app FastAPI, monta socket.io e StaticFiles
```

---

## 6. Arquivos (Estrutura de Pastas Proposta)

```
server/
├── app/
│   ├── main.py                # cria FastAPI app, monta Socket.IO e StaticFiles
│   ├── db.py                  # engine async + sessionmaker
│   ├── config.py               # leitura de variáveis de ambiente (pydantic-settings)
│   ├── models/                # tabelas SQLAlchemy
│   │   ├── user.py
│   │   ├── character.py
│   │   ├── campaign.py
│   │   └── npc.py
│   ├── schemas/                # modelos Pydantic (request/response)
│   ├── routers/                # endpoints REST
│   │   ├── auth.py
│   │   ├── characters.py
│   │   └── campaigns.py
│   ├── sockets/                # handlers de eventos em tempo real
│   │   └── rooms.py
│   └── services/                # regras de negócio e integração com Gemini
│       └── ai_npc.py
├── alembic/                     # migrations versionadas
├── tests/                       # pytest
├── pyproject.toml               # dependências + config de ruff/pytest
└── Dockerfile.server (ou estágio no Dockerfile raiz)

client/                          # inalterado (React/Vite/TS/Tailwind)
docs/                             # inalterado, este arquivo incluso
```

O `client/` não sofre nenhuma alteração estrutural nesta migração.

---

## 7. Features (Impacto por Módulo)

| Módulo (ver `context-plan-app.md` §2) | Impacto da migração |
|---|---|
| 2.1 Autenticação e Perfis | Reimplementar login/OAuth em Python (Authlib) em vez de lib Node. Nenhum código existente é perdido — nada foi implementado ainda. |
| 2.2 Fichas D&D 5e | Modelagem em SQLAlchemy + endpoints FastAPI. Cálculos de modificadores/CA/PV são lógica pura, portam sem dificuldade conceitual de uma linguagem para outra. |
| 2.3 Salas e VTT (Socket.io) | Handlers de sala migram para `python-socketio`. Protocolo e client (`socket.io-client`) permanecem os mesmos — sem mudança perceptível para o frontend. |
| 2.4 Agentes de NPC & Voz | STT/TTS continuam 100% no browser (Web Speech API), sem relação com o backend. Só a chamada ao Gemini muda de SDK JS para SDK Python (mesma API, mesmo modelo). |

---

## 8. Escopo

Esta decisão de arquitetura cobre:
- Troca do runtime e framework de backend (Node/Express → Python/FastAPI).
- Troca de ORM (Prisma → SQLAlchemy + Alembic).
- Troca de SDK de IA (`@google/genai` → `google-genai`).
- Troca de biblioteca de autenticação OAuth.
- Ajuste do `Dockerfile` para um novo estágio de build Python.
- Novas convenções de lint/test no backend (ruff, pytest).

---

## 9. Fora de Escopo

Esta migração **não** inclui:
- Qualquer mudança no frontend (React, Vite, TypeScript, Tailwind, Web Speech API) — permanece como está.
- Troca de banco de dados ou de provedor (continua MySQL 8.0 na Hostinger).
- Troca de provedor de hospedagem (continua Render/Koyeb, free tier, Docker).
- Troca de modelo/provedor de IA (continua Gemini, via chave do usuário).
- Reformulação do modelo de dados conceitual (as entidades de `context-plan-app.md` §5 continuam as mesmas).
- Definição de design visual ou identidade da interface (ver seção 10) — este documento não introduz mudanças de UI.

---

## 10. Design System

Definido em [design-system.md](./design-system.md): tokens de cor (violeta arcano + vermelho dracônico como paleta de marca, sobre uma base neutra clara), tipografia, espaçamento e a escolha de Tailwind CSS + shadcn/ui como base de componentes. A migração de backend não afeta essa camada — são frentes de trabalho independentes. Implementação no `client/` (instalar Tailwind, inicializar shadcn/ui) ainda pendente, como registrado no roadmap daquele documento.

---

## 11. Variáveis de Ambiente e Configuração

As variáveis já previstas em `.env.example` continuam válidas conceitualmente; só a forma de leitura muda (de `dotenv`/`process.env` para `pydantic-settings`):

| Variável | Uso | Muda? |
|---|---|---|
| `PORT` | Porta do Uvicorn | Não |
| `CORS_ORIGIN` | Origem permitida no CORS do FastAPI | Não |
| `DATABASE_URL` | Conexão MySQL — formato precisa mudar de `mysql://` (Prisma) para `mysql+asyncmy://` (SQLAlchemy) | **Sim**, formato da URL |
| `GEMINI_API_KEY` | Chave do usuário para `google-genai` | Não |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` / `GOOGLE_CALLBACK_URL` | OAuth via Authlib | Não (mesmos valores, lib diferente) |

---

## 12. Estratégia de Deploy e Hospedagem Gratuita

Confirmação direta à dúvida que motivou este documento: **sim, a hospedagem gratuita continua viável.** Render e Koyeb suportam qualquer linguagem via Docker — o comportamento de sleep (Render) ou o limite de vCPU (Koyeb Eco) é uma característica do *plano de hospedagem*, não do runtime da aplicação. Um container Python se comporta exatamente como um container Node nesse aspecto.

Deploy automático configurado via `render.yaml` (Blueprint do Render) — passo a passo operacional em [deploy.md](./deploy.md).

O `Dockerfile` continua com 2 estágios — o segundo estágio troca de base (Node → Python), já que `pip install` não precisa de um estágio de build separado como o `tsc` precisava:

```dockerfile
# 1. Build do client (Node) — inalterado
FROM node:22-alpine AS client-build
...

# 2. Imagem final: Python + client buildado
FROM python:3.12-slim AS production
COPY server/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY server/app ./app
COPY --from=client-build /app/client/dist ./dist-client
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "3000"]
```

Validado localmente: `docker build` + `docker run` servindo `/api/health` e o frontend estático no mesmo container, e `docker compose up` com hot reload nos dois serviços (client na porta 5173, server na porta 3000) — ver [development.md](./development.md).

Nenhuma mudança é necessária na tabela de distribuição de componentes de `context-plan-app.md` §3.2 (MySQL na Hostinger, app no Render/Koyeb).

---

## 13. Riscos e Trade-offs

- **Duas linguagens no mesmo repositório** (Python no server, TypeScript no client) — aumenta levemente a complexidade de tooling (dois gerenciadores de pacote, dois linters), mas é um padrão comum e bem suportado por Docker multi-stage.
- **Maturidade do `python-socketio`**: é uma biblioteca estabelecida e usada em produção, mas com comunidade menor que o Socket.io original em Node — risco baixo, mas vale monitorar durante a Fase 3 (motor de sala).
- **Curva de aprendizado**: se o desenvolvedor tiver menos prática com async/await em Python (asyncio) do que em Node, a Fase 3 (WebSockets) pode levar mais tempo que o estimado originalmente.
- **Sem código para migrar** reduz drasticamente o risco de regressão — o maior risco de uma migração tardia (perder funcionalidade já implementada) não se aplica aqui.

---

## 14. Roadmap de Migração

Substitui a Fase 1 de `context-plan-app.md` §6 caso esta decisão seja confirmada:

1. Criar `server/` em Python (FastAPI + Uvicorn), remover `server/` em Node.
2. Configurar SQLAlchemy + Alembic, escrever o schema inicial (equivalente à seção 4 deste documento) e rodar a primeira migration contra o MySQL da Hostinger.
3. Portar o endpoint `GET /api/health` como primeiro smoke test da nova stack.
4. Atualizar o `Dockerfile` para o modelo de 3 estágios (seção 12).
5. Validar deploy no Render/Koyeb com a nova imagem antes de reconstruir qualquer feature de produto.
6. Só então retomar as Fases 2–5 originais (autenticação, VTT, IA/voz, deploy final) sobre a nova base.

---

## 14.1. Guia de Desenvolvimento e Contribuição

O ambiente de desenvolvimento local (Docker Compose, hot reload) e o fluxo de branches/commits para trabalho em conjunto estão documentados separadamente, por serem guias operacionais e não decisões de arquitetura:
- [development.md](./development.md) — como rodar o projeto localmente.
- [CONTRIBUTING.md](../CONTRIBUTING.md) — fluxo de branches, commits e checklist de PR.

## 15. Referências

- [context-plan-app.md](./context-plan-app.md) — plano de produto original (stack Node, ainda a ser atualizado formalmente se esta migração for confirmada).
- FastAPI: https://fastapi.tiangolo.com/
- python-socketio: https://python-socketio.readthedocs.io/
- SQLAlchemy 2.0: https://docs.sqlalchemy.org/en/20/
- google-genai (Python): https://ai.google.dev/gemini-api/docs/sdks

---

## 16. Changelog deste documento

| Data | Mudança |
|---|---|
| 2026-09-30 | Criação do documento — proposta inicial de migração de backend Node → Python. |
| 2026-09-30 | Migração implementada: `server/` reescrito em FastAPI, `Dockerfile` de produção atualizado (2 estágios), `docker-compose.yml` de desenvolvimento criado, `CONTRIBUTING.md` e `development.md` adicionados. Build e execução validados via Docker. Falta portar: modelagem SQLAlchemy/Alembic, autenticação, sockets e integração com Gemini (nenhum existia antes da migração). |

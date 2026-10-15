# Autenticação, Usuários e Credenciais de IA

> **Status:** Implementado (email/senha + credenciais de IA por usuário) — Google OAuth documentado como próximo passo, não implementado.
> **Data:** 2026-09-30 (criação) / 2026-10-15 (credenciais de IA)
> **Relacionado a:** [architecture.md](./architecture.md) (backend Python/FastAPI), [design-system.md](./design-system.md) (componentes de UI usados nas telas), [context-plan-app.md](./context-plan-app.md) (plano de produto)
> **Escopo deste documento:** autenticação própria (cadastro/login), modelo de dados de usuário, arquitetura de rotas/telas no frontend, e a decisão de credenciais de IA por usuário.

---

## 1. Contexto

O backend Python só tinha um health-check; o frontend não tinha nenhuma rota, tela ou estado de autenticação. Esta é a primeira feature real do produto: cadastro → login → sessão → tela protegida → logout.

O plano original (`context-plan-app.md` §2.1) previa email/senha **e** Google OAuth. Duas decisões do usuário mudaram esse escopo:

1. **Google OAuth fica para depois.** O `.env` do projeto não tem credenciais do Google Cloud Console — implementar OAuth agora geraria código impossível de testar de verdade. Login social vira um próximo passo documentado (seção 9), não um placeholder inacabado no meio do caminho.
2. **Credenciais de IA pertencem ao usuário, não ao servidor.** Em vez de uma `GEMINI_API_KEY` global (como estava em `.env.example` antes), cada usuário guarda sua própria chave de IA no banco. Como só o Mestre de uma sessão usa IA naquela sessão, isso resolve o caso de uso principal do produto sem depender de OAuth: o app vira um "hub" onde cada Mestre conecta a IA que quiser (gratuita ou paga).

---

## 2. Decisões e Alternativas Consideradas

| Decisão | Escolha | Alternativas descartadas | Motivo |
|---|---|---|---|
| Sessão | **JWT em cookie `httpOnly`** | JWT em `localStorage`; sessão opaca em tabela `sessions` | Em produção front+back rodam na mesma origem (container único) — cookie same-origin evita exposição do token a XSS. Sessão em tabela daria revogação real, mas exigiria infra extra (tabela dedicada) sem necessidade clara neste estágio (ver riscos, seção 8). `SameSite=Lax` já cobre CSRF neste escopo. |
| Hash de senha | **`pwdlib[bcrypt]`** | `passlib[bcrypt]` | `passlib` está sem manutenção desde 2020 e quebra com `bcrypt>=4.1`; `pwdlib` é o substituto usado pelo próprio template oficial do FastAPI. |
| JWT | **`pyjwt`** | `python-jose` | Manutenção mais ativa, sem CVEs conhecidos pendentes. |
| Banco (dev) | **MySQL 8.0 em container** (serviço `db` no `docker-compose.yml`, volume próprio) | SQLite local (usado numa primeira versão, revertido); exigir MySQL remoto real desde o início | Mesmo motor e dialeto do banco de produção (Hostinger), sem depender de credenciais externas — evita diferenças de comportamento entre dev e produção. SQLite continua como fallback só para quem roda sem Docker (`database_url` vazia cai para `sqlite+aiosqlite:///./dev.db`), um caso de uso secundário, não o padrão do projeto. |
| Migrations | **Alembic com `render_as_batch=True`** desde a primeira migration | Alembic sem batch mode | SQLite não suporta `ALTER TABLE` completo; `render_as_batch` é obrigatório para SQLite e inofensivo no MySQL — evita quebrar migrations futuras (ex.: adicionar `google_id`). |
| Credenciais de IA | **Tabela `ai_credentials` separada**, chave criptografada com `Fernet` (`cryptography`), `ENCRYPTION_KEY` distinta da `SECRET_KEY` do JWT | Colunas soltas em `users`; hash em vez de criptografia | Tabela própria permite múltiplos provedores por usuário no futuro (`unique(user_id, provider)`) sem redesenho. Precisa ser criptografia (reversível), não hash, porque o valor real é necessário para chamar a API do provedor depois. Chave de criptografia separada da chave de assinatura do JWT — nunca reusar a mesma chave para dois propósitos. |
| `google_id` | **Fora da migration inicial** | Incluir coluna já, sem uso | Coluna sem código associado é exatamente o tipo de scaffolding morto que o projeto decidiu evitar. Entra numa migration própria quando o OAuth for implementado de verdade. |
| Rotas (frontend) | **`react-router`** (pacote unificado v7) | `react-router-dom` (descontinuado como pacote separado na v7) | É o pacote correto para v7 numa SPA Vite; modo declarativo simples (`<Routes>`/`<Route>`), sem loaders/data-router — não necessário neste escopo. |
| Chamadas à API | **Sempre relativas** (`/api/auth/...`, `credentials: 'include'`) | URL absoluta do backend + CORS explícito | Produção já é same-origin (container único). Em dev, um proxy do Vite (seção 5) torna tudo same-origin também, evitando qualquer complexidade de cookie cross-origin. |
| Formulários (frontend) | **`react-hook-form` + `zod`** com as primitivas `Field`/`FieldLabel`/`FieldError` do shadcn/ui | O componente `Form` "clássico" do shadcn/ui (wrapper de `react-hook-form`) | O registro `form` do shadcn/ui está quebrado/vazio na versão atual da CLI (preset Base UI ainda não portou esse wrapper — confirmado ao rodar `npx shadcn view @shadcn/form`, que retorna um item sem `files`). O substituto atual e funcional é `field` (primitivas de layout), usado com `react-hook-form` diretamente via `register()`. Para componentes controlados não-nativos (ex.: `Select`), usar `Controller` do `react-hook-form` em vez de `register()`. |
| Componentes controláveis (Button, Select) | **prop `render`** do Base UI | `asChild` (padrão Radix) | O `Button`/`Select` deste projeto vêm de `@base-ui/react`, não Radix — a API de composição polimórfica é `render={<Elemento />}`, não `asChild` + filho único. Confirmado lendo o `.d.ts` do pacote antes de usar. |
| Credenciais de IA: identificação do recurso | **`PUT /api/ai-credentials/{provider}`** (upsert idempotente, provider normalizado via `strip().lower()`) | `POST` com `provider` só no body | `provider` é a chave natural do recurso (reforçada pela unique constraint), não um ID gerado pelo servidor — semântica de PUT. Normalizar evita que "Gemini" e "gemini" colidam de formas inconsistentes com a unique constraint. |
| Entrada da chave de IA | **`SecretStr`** (Pydantic) no schema de request | `str` comum | Garante que `repr()`/`str()` nunca vazem o valor em log ou traceback acidental, mesmo sem ninguém logar a chave de propósito. |

---

## 3. Schema (Banco de Dados)

```
users
├── id               PK
├── email            unique, indexado
├── username         unique, indexado
├── password_hash
└── created_at

ai_credentials
├── id                    PK
├── user_id               FK -> users.id (ondelete CASCADE), indexado
├── provider              ex.: "gemini" — normalizado (strip + lower) antes de qualquer query/insert
├── encrypted_api_key     Text, criptografado com Fernet, NAO e hash
├── created_at
├── updated_at
└── unique(user_id, provider)
```

Migrations: `server/alembic/versions/02f19b8693bd_create_users_and_ai_credentials.py` (criação) e `e9fda78da640_widen_ai_credentials_encrypted_api_key.py` (`encrypted_api_key` de `VARCHAR(500)` para `Text` — o overhead do Fernet em base64 podia estourar 500 caracteres pra chaves de API longas).

CRUD completo implementado em 2026-10-15 (`routers/ai_credentials.py`, tela `/configuracoes`) — ver seção 6.

---

## 4. Estrutura (Backend)

```
Request
   │
   ▼
CORSMiddleware (allow_credentials=True)
   │
   ▼
routers/auth.py            ──uses──>  core/security.py (hash, JWT, Fernet)
routers/ai_credentials.py  ──uses──┘        │
   │                                  core/deps.py (get_current_user: le cookie -> decodifica JWT -> busca User)
   ▼
db.py (engine async: MySQL em dev/producao via Docker; SQLite so sem Docker)
   │
   ▼
models/ (User, AICredential — SQLAlchemy 2.0 declarative)
```

`routers/ai_credentials.py` reusa a mesma `get_current_user` dependency — toda query filtra explicitamente por `user_id`, nunca só por `provider` (senão um usuário mexeria na credencial de outro).

Cookie de sessão (`access_token`): `httpOnly`, `SameSite=Lax`, `secure` controlado por `COOKIE_SECURE` (False em dev, True em produção atrás de HTTPS), `max_age` = `JWT_EXPIRE_MINUTES` (7 dias por padrão).

---

## 5. Estrutura (Frontend — Rotas e Telas)

```
/login          -> LoginPage (publica)
/cadastro       -> RegisterPage (publica)
/               -> ProtectedRoute -> HomePage (landing, exige sessao)
/configuracoes  -> ProtectedRoute -> SettingsPage (credenciais de IA, exige sessao)
```

```
AuthProvider (features/auth/AuthContext.tsx)
   │  chama GET /api/auth/me no mount para saber se ja existe sessao
   ▼
AppRouter (routes/router.tsx)
   │
   ├── LoginPage / RegisterPage  ──chamam──>  features/auth/api.ts (fetch com credentials: 'include')
   └── ProtectedRoute            ──le──>      useAuth().user — redireciona para /login se nao autenticado
```

Em desenvolvimento, o Vite (`client/vite.config.ts`) faz proxy de `/api` para o backend — o alvo vem de `VITE_API_PROXY_TARGET` (setado como `http://server:3000` no `docker-compose.yml`, já que os dois serviços estão na mesma rede Docker; default `http://localhost:3000` para quem roda sem Docker). Isso mantém as chamadas do frontend sempre relativas, idênticas em dev e produção.

---

## 6. Arquivos

### Backend (`server/`)
```
app/
├── config.py                 # + secret_key, encryption_key, jwt_expire_minutes, cookie_secure
├── db.py                      # engine async, MySQL em dev/producao, SQLite so sem Docker
├── models/
│   ├── base.py                 # DeclarativeBase
│   ├── user.py
│   └── ai_credential.py         # encrypted_api_key: Text
├── schemas/
│   ├── auth.py                  # UserCreate, UserLogin, UserPublic (Pydantic)
│   └── ai_credential.py          # AICredentialCreate (api_key: SecretStr), AICredentialPublic
├── core/
│   ├── security.py               # hash/verify de senha, JWT, Fernet (encrypt/decrypt de chaves de IA)
│   └── deps.py                    # get_current_user
├── routers/
│   ├── auth.py                     # /api/auth/register, /login, /logout, /me
│   └── ai_credentials.py            # GET/PUT/DELETE /api/ai-credentials/{provider}
└── main.py                           # inclui auth.router e ai_credentials.router
alembic/                                # migrations (render_as_batch=True desde o inicio)
```

### Frontend (`client/`)
```
src/
├── routes/router.tsx
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── HomePage.tsx            # landing protegida (ex-conteudo de App.tsx)
│   └── SettingsPage.tsx          # /configuracoes — lista + form de credenciais de IA
├── features/
│   ├── auth/
│   │   ├── api.ts                 # reexporta de lib/api.ts
│   │   ├── AuthContext.tsx
│   │   └── ProtectedRoute.tsx
│   └── ai-credentials/
│       └── api.ts                  # listCredentials, upsertCredential, deleteCredential
├── lib/api.ts                        # request<T>/ApiError — extraido de features/auth/api.ts
└── App.tsx                            # shell: <AuthProvider><AppRouter /></AuthProvider>
```

---

## 7. Escopo

- Cadastro e login com email/senha, sessão via cookie `httpOnly`, logout.
- Modelo de dados `users` e `ai_credentials` (schema completo, migrado).
- CRUD completo de credenciais de IA (`GET`/`PUT`/`DELETE /api/ai-credentials/{provider}`), multi-provedor (sem OAuth — usuário cola o próprio token), chave nunca retornada em nenhuma resposta.
- Rotas e telas: `/login`, `/cadastro`, `/` (protegida), `/configuracoes` (protegida).
- Proxy de dev para chamadas de API sempre relativas.

---

## 8. Fora de Escopo (próximos passos documentados)

- **Google OAuth** — arquitetura já prevê o campo `google_id` como migration futura quando houver credenciais reais do Google Cloud Console.
- **Validar o token da credencial de IA contra a API real do provedor** — hoje só aceita, criptografa e salva; se o usuário colar uma chave inválida, só vai descobrir quando tentar usar a IA de fato.
- **Usar a credencial numa chamada de IA de verdade** — isso é a feature de NPCs/voz, mais adiante no roadmap de produto.
- **Reset de senha** e **verificação de email**.
- **Revogação de sessão server-side** — ver riscos, seção 9 a seguir.

---

## 9. Riscos e Trade-offs

- **JWT é stateless — logout não revoga.** `/api/auth/logout` apaga o cookie do browser, mas um token que já tenha vazado continua válido até expirar (7 dias por padrão). Aceitável para o escopo atual (app de mesa, grupo pequeno, baixo risco). Se algum dia for necessário "logout em todos os dispositivos" ou revogação imediata, a solução é migrar para sessão opaca em tabela (`sessions`, token aleatório com hash no banco) — não é uma mudança urgente, mas está registrada aqui para não ser esquecida.
- **Rotação de `ENCRYPTION_KEY` invalida todas as credenciais de IA já salvas** — não há versionamento de chave. Trocar `ENCRYPTION_KEY` em produção sem um plano de re-criptografia quebra o acesso às chaves de IA já cadastradas pelos usuários.
- **`COOKIE_SECURE` precisa ser `True` em produção** (Render/Koyeb, atrás de HTTPS) — se esquecido, o cookie de sessão trafega sem `Secure`, o que é uma regressão de segurança real, não cosmética.
- **MySQL reinicia internamente na primeira inicialização de um volume novo** (comportamento padrão da imagem oficial `mysql:8.0`: sobe um servidor temporário para rodar os scripts de init, depois reinicia). O `server` pode tentar conectar durante essa janela e falhar — mitigado por retentativa automática em `server/entrypoint.sh` (até 15 tentativas, 2s de intervalo), então nenhuma ação manual é necessária, mas o primeiro `docker compose up` de um volume novo pode demorar alguns segundos a mais que os seguintes.
- **Sem validação ativa do token de IA** (ver seção 8) — um usuário pode salvar uma chave inválida/expirada e só descobrir quando a IA de fato for chamada.

---

## 10. Roadmap

1. ~~Cadastro/login com email/senha, cookie httpOnly, schema de `users` e `ai_credentials`.~~ **Feito.**
2. ~~Tela de gerenciamento de credenciais de IA (`/configuracoes`, CRUD completo, multi-provedor).~~ **Feito.**
3. Validar o token de IA contra a API real do provedor antes de salvar.
4. Usar a credencial de IA numa chamada real (feature de NPCs/voz).
5. Google OAuth (Authlib) quando houver credenciais reais do Google Cloud Console — inclui migration nova para `google_id`.
6. Avaliar sessão opaca em tabela caso revogação imediata vire um requisito real.

---

## 11. Referências

- react-router: https://reactrouter.com/
- pwdlib: https://frankie567.github.io/pwdlib/
- PyJWT: https://pyjwt.readthedocs.io/
- Alembic (batch mode / SQLite): https://alembic.sqlalchemy.org/en/latest/batch.html
- cryptography (Fernet): https://cryptography.io/en/latest/fernet/

---

## 12. Changelog

| Data | Mudança |
|---|---|
| 2026-09-30 | Criação do documento e implementação: cadastro/login com email/senha, JWT em cookie httpOnly, schema `users` + `ai_credentials`, rotas `/login`/`/cadastro`/`/` no frontend. Validado via `docker compose up` (dev) e build de produção (`docker build` + `docker run`), ambos com o fluxo completo cadastro → login → me → logout testado via curl. |
| 2026-09-30 | Revisão: banco de dev trocado de SQLite para MySQL 8.0 em container (`docker-compose.yml`, serviço `db`) — dev e produção agora usam o mesmo motor de banco. Adicionado `server/entrypoint.sh` com retentativa automática de `alembic upgrade head`, necessário por causa do reinício interno do MySQL na primeira inicialização do volume. Fluxo completo revalidado contra o MySQL real (curl + consulta SQL direta). |
| 2026-10-15 | Implementada a tela de gerenciar credenciais de IA: `routers/ai_credentials.py` (`GET`/`PUT`/`DELETE /api/ai-credentials/{provider}`, upsert idempotente, provider normalizado, `SecretStr` na entrada), migration alterando `encrypted_api_key` para `Text`, página `/configuracoes` (`SettingsPage.tsx`, Select + Field, multi-provedor sem OAuth). Extraído `client/src/lib/api.ts` (helper `request`/`ApiError`) de `features/auth/api.ts` para reuso. Corrigido um bug real de ambiente: `server/entrypoint.sh` tinha virado CRLF num `git checkout` no Windows, quebrando o shebang dentro do container — corrigido e adicionado `.gitattributes` forçando LF em `*.sh`/`Dockerfile*`/`*.y*ml` pra não voltar a acontecer. Validado via curl (CRUD completo, normalização, 404 em delete duplicado) e inspeção direta do MySQL confirmando que a chave nunca aparece em texto claro. |

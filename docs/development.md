# Ambiente de Desenvolvimento

Este projeto roda em dois serviços (`client` e `server`) orquestrados via Docker Compose. O objetivo é que qualquer pessoa consiga rodar o projeto localmente com Docker instalado, sem precisar configurar Python ou Node.js na própria máquina.

Relacionado: [architecture.md](./architecture.md) (decisões de arquitetura) e [context-plan-app.md](./context-plan-app.md) (plano de produto).

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) instalado e rodando.
- Git.

Não é necessário instalar Python nem Node.js localmente — tudo roda dentro dos containers.

## Primeira vez configurando o projeto

1. Clone o repositório.
2. Copie o arquivo de variáveis de ambiente de exemplo:
   ```
   cp .env.example .env
   ```
3. Gere `SECRET_KEY` e `ENCRYPTION_KEY` (usados para assinar a sessão e criptografar credenciais de IA por usuário) e cole no `.env`:
   ```
   docker run --rm python:3.12-slim python -c "import secrets; print(secrets.token_urlsafe(64))"
   docker run --rm python:3.12-slim sh -c "pip install --quiet cryptography && python -c \"from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())\""
   ```
4. Deixe `DATABASE_URL` vazia no `.env` — o `docker-compose.yml` já sobrescreve essa variável apontando para o serviço `db` (um MySQL 8.0 rodando em container, com os mesmos dialeto/tipos do banco de produção). Só preencha `DATABASE_URL` no `.env` se quiser testar contra o MySQL real da Hostinger em vez do container local.

## Subindo o ambiente

```
docker compose up --build
```

- **Frontend (Vite):** http://localhost:5173
- **Backend (FastAPI):** http://localhost:3000
  - Health check: http://localhost:3000/api/health
  - Documentação interativa da API (Swagger, gerada automaticamente pelo FastAPI): http://localhost:3000/docs

Edições em arquivos dentro de `client/` ou `server/` são refletidas automaticamente nos containers (hot reload) — não é preciso reiniciar nada na maioria dos casos.

Para rodar em segundo plano: `docker compose up --build -d`. Para ver os logs depois: `docker compose logs -f`.

## Parando o ambiente

```
docker compose down
```

## Rodando só um dos serviços

```
docker compose up server
docker compose up client
```

Útil quando você só está trabalhando em um dos dois lados.

## Adicionando uma dependência nova

**No backend (Python):**
1. Adicione a biblioteca em `server/requirements.txt` (nome e versão, ex.: `httpx==0.28.1`).
2. Reconstrua a imagem: `docker compose build server`.
3. Suba de novo: `docker compose up server`.

**No frontend (Node):**
1. Rode `npm install <pacote> --prefix client` (isso já atualiza o `client/package.json` e o lockfile na sua máquina, mesmo sem Node instalado globalmente, *se* você tiver Node local; caso contrário, edite o `package.json` manualmente e depois `docker compose build client`).
2. Reconstrua a imagem: `docker compose build client`.
3. Suba de novo com `docker compose up -d --force-recreate --renew-anon-volumes`. O `--renew-anon-volumes` é necessário porque o `node_modules` do container roda num volume anônimo (para não ser sobrescrito pelo bind mount do código) — sem essa flag, o container continua usando o `node_modules` antigo mesmo depois do rebuild, e a dependência nova aparece como "Failed to resolve import".

## Testes do frontend (só local)

O `client/` usa **Vitest + Testing Library** (ambiente `jsdom`, setup em `client/src/test/setup.ts`). Os testes rodam **apenas no fluxo local**: não fazem parte do `Dockerfile`, do `Dockerfile.dev` nem do deploy no Render (decisão de 2026-10-15).

```
cd client
npm test            # modo watch
npm test -- --run   # uma execução só
```

O script `test` chama `node ./node_modules/vitest/vitest.mjs` em vez de `vitest` direto: o `&` no nome da pasta (`my-d&d-app`) quebra os atalhos `.cmd` do npm no Windows. Pelo mesmo motivo, `npm run build` e `npm run lint` falham no Windows host. Rode-os direto pelo Node (`node node_modules/typescript/bin/tsc -b && node node_modules/vite/bin/vite.js build`, `node node_modules/oxlint/bin/oxlint`) ou dentro do container.

**Atenção (Docker no Windows):** as mudanças de arquivo feitas no Windows nem sempre chegam ao Vite dentro do container pelo bind mount, e aí o dev server continua servindo a versão antiga do módulo, mesmo depois de recarregar a página. Se uma alteração não aparecer no navegador, rode `docker compose restart client`. Observado em 2026-10-15.

## Banco de dados e migrations (Alembic)

O `docker-compose.yml` sobe um MySQL 8.0 de verdade (serviço `db`, com volume próprio `mysql_data` para persistir os dados entre reinícios) — não usamos SQLite nem em dev, para não ter diferenças de comportamento entre dev e produção (que também é MySQL, na Hostinger).

O container do `server` (via `server/entrypoint.sh`) já roda `alembic upgrade head` automaticamente antes de subir o Uvicorn, com retentativa automática (até 15 tentativas, 2s de intervalo) — necessário porque o MySQL reinicia internamente na primeiríssima vez que o volume é criado, e o `server` pode tentar conectar durante essa janela. Isso só acontece na primeira inicialização de um volume novo; se acontecer, o próprio container se recupera sozinho, sem precisar reiniciar nada manualmente.

Alembic não é um banco de dados — é a ferramenta que aplica essas migrations (como um histórico de versões do schema) em cima do banco configurado via `DATABASE_URL`.

Na maioria das vezes você não precisa rodar nada manualmente, mas os comandos abaixo ajudam quando estiver mexendo em `server/app/models/`:

```
# Gerar uma nova migration a partir de mudanças nos models
docker compose run --rm server alembic revision --autogenerate -m "descricao da mudanca"

# Aplicar migrations pendentes manualmente
docker compose run --rm server alembic upgrade head

# Reverter a ultima migration
docker compose run --rm server alembic downgrade -1
```

Sempre revise o arquivo gerado em `server/alembic/versions/` antes de aplicar — o autogenerate do Alembic normalmente acerta, mas não é infalível (ver comentário `# ### commands auto generated by Alembic - please adjust! ###` no próprio arquivo).

Para inspecionar os dados diretamente (cliente `mysql` já vem na imagem oficial do serviço `db`):

```
docker compose exec db mysql -udduser -pddpass dd_vtt -e "SELECT id, email, username FROM users;"
```

## Rodando sem Docker (avançado, opcional)

Só recomendado se você já tiver Python e Node instalados e alguma familiaridade com ambientes virtuais.

Backend:
```
cd server
python -m venv .venv
.venv\Scripts\activate      # Windows
# source .venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
uvicorn app.main:app --reload --port 3000
```

Sem o serviço `db` do Compose rodando, deixe `DATABASE_URL` vazia — o backend cai automaticamente para SQLite local (`server/dev.db`) nesse cenário específico. Não é o padrão do projeto (dev e produção usam MySQL), só um fallback para quem está rodando sem Docker e não quer instalar MySQL localmente.

Frontend (em outro terminal):
```
cd client
npm install
npm run dev
```

## Testando o build de produção localmente

O `Dockerfile` na raiz do projeto é o mesmo usado no deploy (Render/Koyeb). Para testar antes de subir:

```
docker build -t dd-vtt-app .
docker run -p 3000:3000 --env-file .env dd-vtt-app
```

Nesse modo, o FastAPI também serve o frontend já buildado (não há Vite dev server) — acesse tudo por http://localhost:3000.

## Diferenças entre dev e produção

| | Desenvolvimento (`docker-compose.yml`) | Produção (`Dockerfile`) |
|---|---|---|
| Frontend | Vite dev server, porta 5173, hot reload | Buildado como arquivos estáticos, servido pelo FastAPI |
| Backend | `uvicorn --reload`, código montado via volume | `uvicorn` sem reload, código copiado na imagem |
| Banco de dados | MySQL 8.0 em container local (`db`), efêmero por padrão | MySQL 8.0 remoto (Hostinger) |
| Containers | 3 (client + server + db) | 1 (server serve tudo) |

# Status da Sessão — Handoff

> **Isto não é um documento de arquitetura permanente** — é uma nota de continuidade entre sessões, escrita em 2026-10-15. Pode ficar desatualizada rápido; se o conteúdo abaixo não bater com o código/docs atuais, confie no código e nos docs de decisão (`architecture.md`, `design-system.md`, `auth-architecture.md`), não nesta nota. Dá pra apagar este arquivo quando ele parar de ser útil.

## Por que este arquivo existe

O usuário instalou um plugin/skill chamado "superpowers" que não apareceu disponível nesta sessão (pode precisar reiniciar a sessão do Claude Code pra carregar). Como o `CLAUDE.md` do projeto já instrui qualquer sessão nova a ler `docs/**/*.md` antes de agir, este arquivo serve pra uma sessão nova pegar o contexto rapidamente sem precisar que o usuário reexplique tudo.

## O que já está pronto e mergeado em `main`

- **Backend migrado de Node para Python** (FastAPI + SQLAlchemy 2.0 async + Alembic) — ver [architecture.md](./architecture.md).
- **Design system** (Tailwind v4 + shadcn/ui, paleta violeta/vermelho, tema único claro com valores de tema escuro já documentados) — ver [design-system.md](./design-system.md).
- **Autenticação própria** (cadastro/login com email/senha, JWT em cookie httpOnly, sem Google OAuth por decisão deliberada) — ver [auth-architecture.md](./auth-architecture.md).
- **Credenciais de IA por usuário** (CRUD completo, tela `/configuracoes`, multi-provedor sem OAuth — cada usuário cola o próprio token de Gemini/OpenAI/Anthropic/outro) — ver [auth-architecture.md](./auth-architecture.md).
- **Banco MySQL real em dev** (via Docker Compose, não SQLite) e MySQL real em produção (Hostinger — o usuário já criou e preencheu `DATABASE_URL` no `.env` local).
- **Deploy automatizado no Render** configurado via `render.yaml` na raiz (Blueprint, branch `main`, migrations automáticas no start via `server/entrypoint.sh`) — ver [deploy.md](./deploy.md). **Não confirmado se a conta do Render já foi criada/conectada** — perguntar ao usuário antes de assumir que já está no ar.
- Git: `refactor/migracao-stack-python` já estava squash-mergeada em `main` quando esta nota foi escrita. A feature de credenciais de IA foi implementada na branch `feature/credenciais-ia`, **ainda não mergeada** — confirmar com `git log main..feature/credenciais-ia` se já foi integrada. Repo remoto: `github.com/zzjunior/my-rpg-app`.
- Corrigido um bug de ambiente: `.gitattributes` adicionado pra forçar LF em `*.sh`/`Dockerfile*`/`*.yml` — sem isso, `git checkout` no Windows quebra o `server/entrypoint.sh` (shebang vira CRLF, container falha ao iniciar). Se algum script novo em shell começar a dar "no such file or directory" no container, é esse o primeiro lugar a checar.

## Próximos passos (ordem combinada com o usuário)

1. ~~Tela de credenciais de IA~~ **Feito** (branch `feature/credenciais-ia`, ver acima — confirmar se já foi mergeada).
2. Fichas de personagem (`context-plan-app.md` Fase 2).
3. Salas/VTT com python-socketio (Fase 3) — rolador de dados, sincronização em tempo real.
4. Google OAuth (deliberadamente por último).

## Sobre branches

Convenção já documentada em [CONTRIBUTING.md](../CONTRIBUTING.md): `feature/`, `fix/`, `refactor/`, `docs/`, `chore/`.

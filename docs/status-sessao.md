# Status da Sessão — Handoff

> **Isto não é um documento de arquitetura permanente** — é uma nota de continuidade entre sessões, escrita em 2026-10-15. Pode ficar desatualizada rápido; se o conteúdo abaixo não bater com o código/docs atuais, confie no código e nos docs de decisão (`architecture.md`, `design-system.md`, `auth-architecture.md`), não nesta nota. Dá pra apagar este arquivo quando ele parar de ser útil.

## Por que este arquivo existe

O plugin "superpowers" não estava de fato instalado no Claude Code local. Em 2026-10-15 foi instalado via `claude plugin install superpowers@anthropic-plugin-directory --scope user` (v6.4.2, 15 skills: brainstorming, writing-plans, executing-plans, test-driven-development, systematic-debugging etc.). Só carrega em sessões iniciadas depois da instalação. Como o `CLAUDE.md` do projeto já instrui qualquer sessão nova a ler `docs/**/*.md` antes de agir, este arquivo serve pra uma sessão nova pegar o contexto rapidamente sem precisar que o usuário reexplique tudo.

## O que já está pronto e mergeado em `main`

- **Backend migrado de Node para Python** (FastAPI + SQLAlchemy 2.0 async + Alembic) — ver [architecture.md](./architecture.md).
- **Design system** (Tailwind v4 + shadcn/ui, paleta violeta/vermelho, tema único claro com valores de tema escuro já documentados) — ver [design-system.md](./design-system.md).
- **Autenticação própria** (cadastro/login com email/senha, JWT em cookie httpOnly, sem Google OAuth por decisão deliberada) — ver [auth-architecture.md](./auth-architecture.md).
- **Credenciais de IA por usuário** (CRUD completo, tela `/configuracoes`, multi-provedor sem OAuth — cada usuário cola o próprio token de Gemini/OpenAI/Anthropic/outro) — ver [auth-architecture.md](./auth-architecture.md).
- **Banco MySQL real em dev** (via Docker Compose, não SQLite) e MySQL real em produção (Hostinger — o usuário já criou e preencheu `DATABASE_URL` no `.env` local).
- **Deploy automatizado no Render** configurado via `render.yaml` na raiz (Blueprint, branch `main`, migrations automáticas no start via `server/entrypoint.sh`) — ver [deploy.md](./deploy.md). Em produção (confirmado pelo usuário em 2026-10-15). A tela de cold start do Render não é personalizável — decisão em [deploy.md](./deploy.md).
- Git: `refactor/migracao-stack-python` e `feature/credenciais-ia` (PR #2) já mergeadas em `main` e em produção. Repo remoto: `github.com/zzjunior/my-rpg-app`.
- Corrigido um bug de ambiente: `.gitattributes` adicionado pra forçar LF em `*.sh`/`Dockerfile*`/`*.yml` — sem isso, `git checkout` no Windows quebra o `server/entrypoint.sh` (shebang vira CRLF, container falha ao iniciar). Se algum script novo em shell começar a dar "no such file or directory" no container, é esse o primeiro lugar a checar.

## Próximos passos (ordem combinada com o usuário)

1. ~~Tela de credenciais de IA~~ **Feito e em produção** (PR #2).
2. **Painel imersivo** — decomposto em 3 subprojetos sequenciais:
   - (a) **hub pós-login/casca do app: implementado na branch `feature/hub-shell`** (aguardando merge). Spec: [superpowers/specs/2026-10-15-hub-shell-design.md](./superpowers/specs/2026-10-15-hub-shell-design.md). Plano: [superpowers/plans/2026-10-15-hub-shell.md](./superpowers/plans/2026-10-15-hub-shell.md).
   - (b) painel do Mestre na sala — **próximo**.
   - (c) tela do jogador na sala.

   (b) e (c) dependem de dados das Fases 2/3; decidir na hora se usam mock ou intercalam com elas.
3. Fichas de personagem (`context-plan-app.md` Fase 2).
4. Salas/VTT com python-socketio (Fase 3) — rolador de dados, sincronização em tempo real.
5. Google OAuth (deliberadamente por último).

## Sobre branches

Convenção já documentada em [CONTRIBUTING.md](../CONTRIBUTING.md): `feature/`, `fix/`, `refactor/`, `docs/`, `chore/`.

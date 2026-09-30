# Contribuindo

Guia rápido para quem está desenvolvendo neste projeto em conjunto. Se você está começando com Python agora, não se preocupe: o ambiente inteiro roda via Docker, então não é preciso instalar Python na sua máquina para colaborar — veja [docs/development.md](docs/development.md).

## Fluxo de branches

- `main` é sempre estável. Ninguém commita direto nela.
- Toda mudança começa em uma branch nova, a partir de `main`, com prefixo pelo tipo de trabalho:
  - `feature/nome-curto` — nova funcionalidade (ex.: `feature/ficha-personagem`)
  - `fix/nome-curto` — correção de bug (ex.: `fix/cors-dev`)
  - `refactor/nome-curto` — reestruturação sem mudar comportamento externo (ex.: `refactor/migracao-stack-python`)
  - `docs/nome-curto` — só documentação
  - `chore/nome-curto` — manutenção, dependências, configuração
- Ao terminar, abra um Pull Request de volta para `main`. Não faça merge sem pelo menos revisar o próprio diff antes.
- Depois do merge, apague a branch (o GitHub oferece um botão para isso na tela do PR).
- Nunca use `git push --force` em `main`, e evite em qualquer branch compartilhada com outra pessoa.

## Commits

Mensagens curtas, no imperativo, com prefixo do tipo de mudança:

```
feat: adiciona endpoint de ficha de personagem
fix: corrige CORS no ambiente de dev
docs: documenta fluxo de branches
chore: atualiza dependencias do server
```

## Rodando o projeto

Veja o passo a passo completo em [docs/development.md](docs/development.md). Resumo:

```
cp .env.example .env
docker compose up --build
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000/api/health
- Docs automáticas da API: http://localhost:3000/docs

## Antes de abrir um Pull Request

- Confirme que `docker compose up --build` sobe sem erro.
- Se mexeu no frontend, rode `npm run lint --prefix client`.
- Descreva no PR o que mudou e por quê — não só o "o quê", mas o motivo da decisão.
- Se a mudança envolver arquitetura ou produto (não só implementação), registre a decisão em `docs/` (ver `CLAUDE.md` na raiz do projeto).

## Estrutura do repositório

- `client/` — frontend React (Vite + TypeScript).
- `server/` — backend Python (FastAPI).
- `docs/` — plano de produto, arquitetura e contextos de regras de D&D.
- `docker-compose.yml` — ambiente de desenvolvimento local.
- `Dockerfile` — build de produção (usado no deploy).

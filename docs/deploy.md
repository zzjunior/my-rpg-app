# Deploy (Render)

> Runbook operacional. Para o "porquê" das escolhas (Render vs Koyeb, Docker single-container, MySQL Hostinger), ver [architecture.md](./architecture.md) §12 e [context-plan-app.md](./context-plan-app.md) §3.

## Por que Render

Entre as duas opções documentadas (`context-plan-app.md` §3.3), **Render** é a recomendada para este projeto: o app usa WebSockets/conexões longas durante uma sessão de jogo, o que mantém o serviço acordado (sem cold start) enquanto alguém está jogando — o cold start só acontece se ninguém abrir o app por 15+ minutos, o que é aceitável para um app de mesa entre amigos. Koyeb fica de reserva (não hiberna nunca, mas só 0.1 vCPU — pode engargalar durante o jogo em si, que é pior do que esperar 1 min antes de começar).

Site: https://render.com

## O que o `render.yaml` já resolve

O arquivo `render.yaml` na raiz do repositório é um **Blueprint** do Render — o Render lê esse arquivo automaticamente ao conectar o repositório e já provisiona o serviço com a configuração certa, sem precisar preencher formulário manualmente:

- **Build:** usa o `Dockerfile` da raiz (o mesmo testado localmente com `docker build`) — build do frontend (Node) + backend (Python) na mesma imagem.
- **Migrations:** `server/entrypoint.sh` já roda `alembic upgrade head` automaticamente antes de subir o Uvicorn, a cada deploy — não precisa de um passo manual ou de "pre-deploy command" separado.
- **Porta:** o Render injeta a variável `PORT` dinamicamente (não é fixa); o `entrypoint.sh` já respeita isso (`--port "${PORT:-3000}"`), então funciona sem configuração extra.
- **Health check:** `healthCheckPath: /api/health` — o Render só direciona tráfego pra instância nova depois que esse endpoint responder OK (deploy sem downtime).
- **Branch:** `branch: main` — o Render só builda a partir de `main`, igual um workflow do GitHub Actions com `on: push: branches: [main]`. Trabalho em `feature/`, `fix/`, `refactor/` etc. não dispara deploy nenhum; só depois do merge (PR) em `main`.
- **Deploy automático:** `autoDeploy: true` — a cada push em `main` (leia-se: a cada merge de PR), dispara um novo deploy sozinho, sem precisar clicar em nada no dashboard.

## Passo a passo

1. Crie uma conta em https://render.com (pode entrar direto com a conta do GitHub).
2. **New +** → **Blueprint** → selecione o repositório deste projeto. O Render detecta o `render.yaml` automaticamente e mostra os serviços que vai criar.
3. Na tela de confirmação, o Render vai pedir para preencher as variáveis marcadas com `sync: false` no `render.yaml` (não tem como ele adivinhar essas — são segredos/config específica sua):
   - `DATABASE_URL` — a connection string do MySQL de produção (`mysql+asyncmy://usuario:senha@host:porta/banco`). Isso é o que você vai pegar depois de criar o banco na Hostinger e habilitar o acesso remoto (`context-plan-app.md` §3.4).
   - `ENCRYPTION_KEY` — gere com `python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"` (mesmo comando do `development.md`). **Não reaproveite a chave do seu `.env` local** — gere uma nova para produção.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` — pode deixar em branco por enquanto (Google OAuth ainda não está implementado, ver [auth-architecture.md](./auth-architecture.md) §8). Preencha quando essa feature for construída.
   - `SECRET_KEY` não precisa ser preenchida — `generateValue: true` já faz o Render gerar um valor aleatório forte sozinho.
4. Confirme. O primeiro deploy builda a imagem, roda as migrations contra o banco que você configurou, e sobe o serviço.
5. A partir daqui, **todo `git push` na branch conectada já dispara um deploy automático** — não precisa repetir esse processo.

## Depois do primeiro deploy

- **Testar:** acesse a URL que o Render deu ao serviço (algo como `https://dd-vtt-app.onrender.com`), confira `/api/health` e teste cadastro/login de verdade.
- **`GOOGLE_CALLBACK_URL`:** quando for implementar Google OAuth, essa variável precisa apontar para a URL real do Render (`https://dd-vtt-app.onrender.com/api/auth/google/callback`), não `localhost`.
- **Trocar de plano:** se o cold start do free tier incomodar durante o jogo, dá para migrar pro plano pago do Render sem mudar nada no `render.yaml` além do campo `plan`.

## Tela de cold start (decisão 2026-10-15)

A tela de "spinning up" que aparece quando a instância free acorda é servida pelo proxy do Render, antes do container subir — **não é personalizável**. Alternativas avaliadas e descartadas por ora: ping periódico pra manter acordado (contraria a premissa de custo zero/free tier) e página de entrada estática hospedada fora do container (o projeto hoje vive inteiro no Render, sem página separada). Mantemos o comportamento padrão do Render.

## Troubleshooting

- **Deploy fica "unhealthy":** geralmente é `DATABASE_URL` errada/inacessível (verifique se o acesso remoto está habilitado no hPanel da Hostinger) ou `ENCRYPTION_KEY` ausente/vazia (o app falha ao iniciar se as credenciais de IA não puderem ser criptografadas).
- **Logs:** a aba **Logs** do serviço no dashboard do Render mostra a saída do `entrypoint.sh` (incluindo tentativas de conexão com o banco) e do Uvicorn.

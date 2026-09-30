#!/bin/sh
set -e

attempt=0
max_attempts=15

until alembic upgrade head; do
  attempt=$((attempt + 1))
  if [ "$attempt" -ge "$max_attempts" ]; then
    echo "Nao foi possivel aplicar as migrations apos $max_attempts tentativas. Abortando."
    exit 1
  fi
  echo "Banco de dados indisponivel, tentando novamente ($attempt/$max_attempts)..."
  sleep 2
done

exec uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-3000}" "$@"

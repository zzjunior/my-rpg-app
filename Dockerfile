FROM node:22-alpine AS client-build
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ ./
RUN npm run build

FROM python:3.12-slim AS production
WORKDIR /app/server
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1
COPY server/requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY server/app ./app
COPY server/alembic ./alembic
COPY server/alembic.ini ./
COPY server/entrypoint.sh ./
RUN chmod +x entrypoint.sh
COPY --from=client-build /app/client/dist ./dist-client
EXPOSE 3000
CMD ["./entrypoint.sh"]

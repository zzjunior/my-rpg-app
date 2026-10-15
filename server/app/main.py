import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.routers import ai_credentials, auth

app = FastAPI(title="dd-vtt-server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(ai_credentials.router)


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "dd-vtt-server"}


# Em desenvolvimento o frontend roda separado (Vite em :5173); "dist-client"
# só existe depois do build do client, feito no Dockerfile de produção.
if os.path.isdir("dist-client"):
    app.mount("/", StaticFiles(directory="dist-client", html=True), name="client")

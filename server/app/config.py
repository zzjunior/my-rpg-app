from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    port: int = 3000
    cors_origin: str = "http://localhost:5173"

    # Vazio em dev cai para SQLite local (ver app/db.py); preenchido usa MySQL (asyncmy).
    database_url: str = ""

    # Assinatura do JWT de sessao. Gerar com:
    # python -c "import secrets; print(secrets.token_urlsafe(64))"
    secret_key: str = "dev-secret-key-troque-em-producao"
    jwt_expire_minutes: int = 60 * 24 * 7  # 7 dias
    # Cookie so deve ser enviado por HTTPS. False em dev local, True em producao (Render/Koyeb).
    cookie_secure: bool = False

    # Criptografia (Fernet) das credenciais de IA salvas por usuario. Gerar com:
    # python -c "from cryptography.fernet import Fernet; print(Fernet.generate_key().decode())"
    encryption_key: str = ""

    # Google OAuth (login social) — nao implementado ainda, ver docs/auth-architecture.md.
    google_client_id: str = ""
    google_client_secret: str = ""
    google_callback_url: str = ""


settings = Settings()

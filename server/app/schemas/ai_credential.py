from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, SecretStr


class AICredentialCreate(BaseModel):
    # O provider e identificado pela URL (PUT /api/ai-credentials/{provider}),
    # nao duplicado aqui, para nao abrir espaco pra divergencia entre os dois.
    api_key: SecretStr = Field(min_length=1, max_length=512)


class AICredentialPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    provider: str
    created_at: datetime
    updated_at: datetime

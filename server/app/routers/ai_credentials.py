from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.security import encrypt_api_key
from app.db import get_db
from app.models.ai_credential import AICredential
from app.models.user import User
from app.schemas.ai_credential import AICredentialCreate, AICredentialPublic

router = APIRouter(prefix="/api/ai-credentials", tags=["ai-credentials"])


def _normalize_provider(provider: str) -> str:
    return provider.strip().lower()


async def _get_owned_credential(
    db: AsyncSession, user_id: int, provider: str
) -> AICredential | None:
    result = await db.execute(
        select(AICredential).where(
            AICredential.user_id == user_id,
            AICredential.provider == provider,
        )
    )
    return result.scalar_one_or_none()


@router.get("", response_model=list[AICredentialPublic])
async def list_credentials(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[AICredential]:
    result = await db.execute(
        select(AICredential)
        .where(AICredential.user_id == current_user.id)
        .order_by(AICredential.provider)
    )
    return list(result.scalars().all())


@router.put("/{provider}", response_model=AICredentialPublic)
async def upsert_credential(
    provider: str,
    data: AICredentialCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> AICredential:
    provider = _normalize_provider(provider)
    credential = await _get_owned_credential(db, current_user.id, provider)
    encrypted = encrypt_api_key(data.api_key.get_secret_value())

    if credential is None:
        credential = AICredential(
            user_id=current_user.id, provider=provider, encrypted_api_key=encrypted
        )
        db.add(credential)
    else:
        credential.encrypted_api_key = encrypted

    await db.commit()
    await db.refresh(credential)
    return credential


@router.delete("/{provider}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_credential(
    provider: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    provider = _normalize_provider(provider)
    credential = await _get_owned_credential(db, current_user.id, provider)

    if credential is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Credencial nao encontrada")

    await db.delete(credential)
    await db.commit()

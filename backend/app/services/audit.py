import hashlib
import secrets
from datetime import datetime, timezone

from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.models.models import AuditLog


async def log_audit(
    db: AsyncSession,
    action: str,
    resource_type: str,
    resource_id: str | None = None,
    details: str | None = None,
    user_id: int | None = None,
    ip_address: str | None = None,
) -> AuditLog:
    entry = AuditLog(
        user_id=user_id,
        action=action,
        resource_type=resource_type,
        resource_id=resource_id,
        details=details,
        ip_address=ip_address,
    )
    db.add(entry)
    await db.flush()
    return entry


def compute_file_hash(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


async def anchor_document_hash(file_hash: str, document_id: int) -> str:
    """Anchor document hash - simulated blockchain tx for demo."""
    if not settings.blockchain_enabled:
        return f"local-{file_hash[:16]}"

    # Simulated Polygon Amoy testnet transaction hash for hackathon demo
    # In production, this would call web3.py to submit hash to smart contract
    timestamp = datetime.now(timezone.utc).isoformat()
    anchor_data = f"{file_hash}:{document_id}:{timestamp}"
    tx_hash = "0x" + hashlib.sha256(anchor_data.encode()).hexdigest()
    return tx_hash


def generate_audit_proof(action: str, resource_id: str, timestamp: str) -> str:
    data = f"{action}:{resource_id}:{timestamp}:{secrets.token_hex(8)}"
    return hashlib.sha256(data.encode()).hexdigest()

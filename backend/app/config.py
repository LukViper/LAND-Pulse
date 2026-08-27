from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = "postgresql+asyncpg://landpulse:landpulse_secret@localhost:5432/landpulse"
    redis_url: str = "redis://localhost:6379/0"
    jwt_secret: str = "landpulse-jwt-secret-change-in-production"
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 60 * 24
    upload_dir: str = "./uploads"
    embedding_model: str = "all-MiniLM-L6-v2"
    embedding_dim: int = 384
    minio_endpoint: str = "localhost:9000"
    minio_access_key: str = "minioadmin"
    minio_secret_key: str = "minioadmin123"
    minio_bucket: str = "landpulse-docs"
    blockchain_enabled: bool = True
    polygon_rpc_url: str = "https://rpc-amoy.polygon.technology"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"

    @field_validator("database_url", mode="before")
    @classmethod
    def fix_database_url(cls, v: str) -> str:
        if v.startswith("postgresql://"):
            return v.replace("postgresql://", "postgresql+asyncpg://", 1)
        return v

    class Config:
        env_file = ".env"


settings = Settings()

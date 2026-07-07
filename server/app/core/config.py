
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    APP_NAME: str = "OCI Management Platform"

    # --- Auth ---
    JWT_SECRET: str = "change-this-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7

    # --- Database ---
    DATABASE_URL: str = "mysql+pymysql://oci_user:oci_pass@db:3306/oci_platform"

    # --- OCI ---
    # When True, every "OCI" call is served from realistic in-memory/mock
    # data so the whole platform runs with zero cloud credentials.
    # Flip to False (and provide a ~/.oci/config file or env-based auth)
    # to hit the real OCI SDK.
    OCI_MOCK_MODE: bool = True
    OCI_CONFIG_PROFILE: str = "DEFAULT"
    OCI_COMPARTMENT_ID: str = ""

    class Config:
        env_file = ".env"


settings = Settings()

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.security import hash_password
from app.db.database import Base, engine, SessionLocal
from app.db.models import User

from app.auth.router import router as auth_router
from app.compute.router import router as compute_router
from app.monitoring.router import router as monitoring_router
from app.logs.router import router as logs_router


def seed_default_admin():
    """So the platform is usable the moment `docker compose up` finishes."""
    db = SessionLocal()
    try:
        if not db.query(User).first():
            db.add(User(username="admin", hashed_password=hash_password("admin123"), role="admin"))
            db.add(User(username="dev", hashed_password=hash_password("dev123"), role="developer"))
            db.add(User(username="viewer", hashed_password=hash_password("viewer123"), role="viewer"))
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_default_admin()
    yield


app = FastAPI(title=settings.APP_NAME, lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(compute_router)
app.include_router(monitoring_router)
app.include_router(logs_router)


@app.get("/health")
def health():
    return {"status": "ok", "mock_mode": settings.OCI_MOCK_MODE}
